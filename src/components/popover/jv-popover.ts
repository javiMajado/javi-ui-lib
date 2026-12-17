import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { menuStyles } from '../../styles/field.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { FloatingController } from '../../utils/floating.js';
import { tabbables } from '../../utils/overlay.js';

/**
 * Panel flotante con cualquier contenido, junto al elemento que lo abre:
 *
 *   <jv-popover label="Filtros">
 *     <jv-button slot="trigger">Filtrar</jv-button>
 *     <jv-select label="Estado"></jv-select>
 *   </jv-popover>
 *
 * Se cierra con Escape, al pulsar fuera o al salir con Tab; `hide()` lo cierra desde el código. No
 * bloquea la página: para eso, usa `jv-modal`. Para un texto corto, `jv-tooltip`; para acciones, `jv-dropdown`.
 */
@customElement('jv-popover')
export class JvPopover extends LitElement {
  @property({ type: Boolean, reflect: true }) open = false;
  /** Nombre del panel para lectores de pantalla. */
  @property({ type: String }) label = '';
  @property({ type: String, reflect: true }) placement: 'bottom-start' | 'bottom-end' = 'bottom-start';
  /** Ancho del panel (cualquier longitud CSS). Por defecto, el del contenido. */
  @property({ type: String }) width = '';
  /** Quita el relleno, por ejemplo para una lista que llega a los bordes. */
  @property({ type: Boolean, reflect: true }) flush = false;

  @query('.anchor') private anchor!: HTMLElement;
  @query('.menu') private panel!: HTMLElement | null;

  private readonly floating = new FloatingController(this);

  static styles = [
    baseStyles,
    menuStyles,
    css`
      :host {
        display: inline-block;
      }

      .menu {
        max-width: min(26rem, calc(100vw - 16px));
        border-radius: var(--jv-radius-lg, 12px);
        outline: none;
      }

      .content {
        min-height: 0;
        padding: 1rem;
        font-size: 0.875rem;
        line-height: 1.5;
        overflow: auto;
        overscroll-behavior: contain;
      }

      :host([flush]) .content {
        padding: 0;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this.handleOutsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this.handleOutsideClick);
    this.open = false;
  }

  public show(): void {
    this.setOpen(true);
  }

  public hide(): void {
    this.setOpen(false);
  }

  private setOpen(open: boolean, returnFocus = false) {
    if (open === this.open) return;
    this.open = open;
    if (returnFocus) this.trigger?.focus();
    emitEvent(this, 'jv-toggle', { open });
  }

  private get trigger(): HTMLElement | null {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot[name=trigger]');
    return (slot?.assignedElements({ flatten: true })[0] as HTMLElement | undefined) ?? null;
  }

  private syncTrigger = () => {
    this.trigger?.setAttribute('aria-haspopup', 'dialog');
    this.trigger?.setAttribute('aria-expanded', String(this.open));
  };

  protected updated(changed: PropertyValues<this>): void {
    this.syncTrigger();
    if (!this.open || !this.panel) {
      this.floating.hide();
      return;
    }
    this.floating.show(this.anchor, this.panel, {
      align: this.placement === 'bottom-end' ? 'end' : 'start',
      gap: 6,
      scroller: this.panel.querySelector<HTMLElement>('.content'),
      onDetach: () => this.hide(),
    });
    if (changed.has('open')) (tabbables(this.panel).find((el) => el !== this.panel) ?? this.panel).focus();
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.setOpen(false);
  };

  private handleKeyDown(e: KeyboardEvent) {
    // Si el contenido ya ha usado Escape (un desplegable abierto), no cierra también el panel.
    if (e.key !== 'Escape' || !this.open || e.defaultPrevented) return;
    e.preventDefault();
    e.stopPropagation();
    this.setOpen(false, true);
  }

  /** Al salir con Tab, se cierra. Un clic en una zona sin foco no cuenta como salir. */
  private handleFocusOut(e: FocusEvent) {
    const next = e.relatedTarget as Node | null;
    if (next && next !== this && !this.contains(next) && !this.renderRoot.contains(next)) this.setOpen(false);
  }

  render() {
    return html`
      <div @keydown=${this.handleKeyDown} @focusout=${this.handleFocusOut}>
        <div class="anchor" @click=${() => this.setOpen(!this.open)}>
          <slot name="trigger" @slotchange=${this.syncTrigger}></slot>
        </div>
        ${this.open
          ? html`<div
              class="menu"
              popover="manual"
              role="dialog"
              tabindex="-1"
              aria-label=${this.label || nothing}
              style=${this.width ? `width:${this.width}` : nothing}
            >
              <div class="content"><slot></slot></div>
            </div>`
          : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-popover': JvPopover;
  }
}
