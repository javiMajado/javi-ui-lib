import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';

export type JvTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

const GAP = 8;
const VIEWPORT_MARGIN = 8;
const OPPOSITE: Record<JvTooltipPlacement, JvTooltipPlacement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * Calcula la posición del tooltip respecto al disparador. Si no cabe en el lado pedido,
 * prueba el opuesto, y en todo caso lo mantiene dentro del viewport.
 * Función pura: se testea sin DOM.
 */
export function computeTooltipPosition(
  anchor: Rect,
  tip: { width: number; height: number },
  viewport: { width: number; height: number },
  preferred: JvTooltipPlacement
): { top: number; left: number; placement: JvTooltipPlacement } {
  const place = (p: JvTooltipPlacement) => {
    switch (p) {
      case 'top':
        return { top: anchor.top - tip.height - GAP, left: anchor.left + (anchor.width - tip.width) / 2 };
      case 'bottom':
        return { top: anchor.top + anchor.height + GAP, left: anchor.left + (anchor.width - tip.width) / 2 };
      case 'left':
        return { top: anchor.top + (anchor.height - tip.height) / 2, left: anchor.left - tip.width - GAP };
      case 'right':
        return { top: anchor.top + (anchor.height - tip.height) / 2, left: anchor.left + anchor.width + GAP };
    }
  };
  const fits = (pos: { top: number; left: number }, p: JvTooltipPlacement) =>
    p === 'top'
      ? pos.top >= VIEWPORT_MARGIN
      : p === 'bottom'
        ? pos.top + tip.height <= viewport.height - VIEWPORT_MARGIN
        : p === 'left'
          ? pos.left >= VIEWPORT_MARGIN
          : pos.left + tip.width <= viewport.width - VIEWPORT_MARGIN;

  let placement = preferred;
  let pos = place(preferred);
  if (!fits(pos, preferred)) {
    const alt = place(OPPOSITE[preferred]);
    if (fits(alt, OPPOSITE[preferred])) {
      placement = OPPOSITE[preferred];
      pos = alt;
    }
  }
  const clamp = (v: number, max: number) => Math.min(Math.max(v, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, max));
  return {
    placement,
    top: clamp(pos.top, viewport.height - tip.height - VIEWPORT_MARGIN),
    left: clamp(pos.left, viewport.width - tip.width - VIEWPORT_MARGIN),
  };
}

/**
 * <jv-tooltip text="Guardar cambios"><jv-button>…</jv-button></jv-tooltip>
 *
 * - Se abre al pasar el ratón o al enfocar con teclado, tras `delay` ms; se cierra con Escape.
 * - Se pinta en la capa superior del navegador (Popover API): no lo recortan contenedores con overflow.
 * - Cambia de lado si no cabe y se mantiene dentro de la pantalla.
 * - Se puede pasar el ratón por encima del tooltip sin que se cierre (WCAG 1.4.13).
 * - Contenido rico con `<div slot="content">…</div>`; `text` también se anuncia a lectores de pantalla.
 */
@customElement('jv-tooltip')
export class JvTooltip extends LitElement {
  @property({ type: String }) text = '';
  @property({ type: String, reflect: true }) placement: JvTooltipPlacement = 'top';
  /** Retardo en ms antes de mostrarse. */
  @property({ type: Number }) delay = 150;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Estado abierto. Se puede forzar desde fuera. */
  @property({ type: Boolean, reflect: true }) open = false;

  @query('.tip') private tip!: HTMLElement;

  private showTimer?: ReturnType<typeof setTimeout>;
  private hideTimer?: ReturnType<typeof setTimeout>;
  private describedEl: Element | null = null;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      .tip {
        position: fixed;
        inset: auto;
        margin: 0;
        z-index: var(--jv-z-tooltip, 1400);
        max-width: min(280px, calc(100vw - 16px));
        width: max-content;
        padding: 0.4rem 0.65rem;
        font-size: 0.78rem;
        line-height: 1.4;
        font-weight: 500;
        background: var(--jv-ink, #0f172a);
        color: var(--jv-bg, #f8fafc);
        border: 0;
        border-radius: var(--jv-radius-sm, 6px);
        box-shadow: var(--jv-shadow-md, 0 4px 12px rgba(15, 23, 42, 0.14));
        overflow: visible;
        opacity: 0;
        visibility: hidden;
        transition:
          opacity var(--jv-transition-fast, 140ms ease),
          visibility 0s linear 140ms;
      }

      .tip.visible {
        opacity: 1;
        visibility: visible;
        transition: opacity var(--jv-transition-fast, 140ms ease);
      }

      /* Puente invisible sobre el hueco, para poder llevar el ratón al tooltip. */
      .tip::before {
        content: '';
        position: absolute;
        inset: -8px;
        z-index: -1;
      }

      .tip::after {
        content: '';
        position: absolute;
        width: 8px;
        height: 8px;
        background: inherit;
        transform: rotate(45deg);
      }
      .tip.p-top::after {
        bottom: -4px;
        left: calc(50% - 4px);
      }
      .tip.p-bottom::after {
        top: -4px;
        left: calc(50% - 4px);
      }
      .tip.p-left::after {
        right: -4px;
        top: calc(50% - 4px);
      }
      .tip.p-right::after {
        left: -4px;
        top: calc(50% - 4px);
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerenter', this.scheduleShow);
    this.addEventListener('pointerleave', this.scheduleHide);
    this.addEventListener('focusin', this.scheduleShow);
    this.addEventListener('focusout', this.scheduleHide);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('pointerenter', this.scheduleShow);
    this.removeEventListener('pointerleave', this.scheduleHide);
    this.removeEventListener('focusin', this.scheduleShow);
    this.removeEventListener('focusout', this.scheduleHide);
    document.removeEventListener('keydown', this.onKeydown);
    window.removeEventListener('scroll', this.reposition, true);
    window.removeEventListener('resize', this.reposition);
    this.clearTimers();
  }

  show(): void {
    if (!this.disabled) this.open = true;
  }

  hide(): void {
    this.open = false;
  }

  private clearTimers() {
    clearTimeout(this.showTimer);
    clearTimeout(this.hideTimer);
  }

  private scheduleShow = () => {
    if (this.disabled) return;
    this.clearTimers();
    this.showTimer = setTimeout(() => this.show(), Math.max(0, this.delay));
  };

  private scheduleHide = () => {
    this.clearTimers();
    this.hideTimer = setTimeout(() => this.hide(), 80);
  };

  private onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.open) this.hide();
  };

  private reposition = () => {
    if (!this.open || !this.tip) return;
    const anchor = this.getBoundingClientRect();
    const tipRect = this.tip.getBoundingClientRect();
    const { top, left, placement } = computeTooltipPosition(
      anchor,
      { width: tipRect.width, height: tipRect.height },
      { width: window.innerWidth, height: window.innerHeight },
      this.placement
    );
    this.tip.style.top = `${top}px`;
    this.tip.style.left = `${left}px`;
    this.tip.classList.remove('p-top', 'p-bottom', 'p-left', 'p-right');
    this.tip.classList.add(`p-${placement}`);
  };

  private syncDescription() {
    const target = this.querySelector(':scope > :not([slot])');
    if (this.describedEl && this.describedEl !== target) this.describedEl.removeAttribute('aria-description');
    this.describedEl = target;
    if (target && this.text && !target.hasAttribute('aria-describedby')) {
      target.setAttribute('aria-description', this.text);
    }
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has('text')) this.syncDescription();
    if (changed.has('disabled') && this.disabled) this.hide();
    if (!changed.has('open')) return;

    const tip = this.tip;
    const supportsPopover = typeof tip.showPopover === 'function';
    if (this.open) {
      if (supportsPopover && !tip.matches(':popover-open')) tip.showPopover();
      this.reposition();
      tip.classList.add('visible');
      window.addEventListener('scroll', this.reposition, true);
      window.addEventListener('resize', this.reposition);
      document.addEventListener('keydown', this.onKeydown);
      this.dispatchEvent(new CustomEvent('jv-show', { bubbles: true, composed: true }));
    } else if (changed.get('open') === true) {
      tip.classList.remove('visible');
      if (supportsPopover && tip.matches(':popover-open')) tip.hidePopover();
      window.removeEventListener('scroll', this.reposition, true);
      window.removeEventListener('resize', this.reposition);
      document.removeEventListener('keydown', this.onKeydown);
      this.dispatchEvent(new CustomEvent('jv-hide', { bubbles: true, composed: true }));
    }
  }

  render() {
    return html`
      <slot @slotchange=${this.syncDescription}></slot>
      <div class="tip p-top" role="tooltip" popover="manual" part="tooltip">
        <slot name="content">${this.text || nothing}</slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-tooltip': JvTooltip;
  }
}
