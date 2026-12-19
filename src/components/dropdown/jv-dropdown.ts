import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';
import { MenuSurface, menuSurfaceStyles, type JvDropdownItem } from './menu-surface.js';

export type { JvDropdownItem } from './menu-surface.js';

/**
 * Menú de acciones, con el patrón «menu button» de WAI-ARIA.
 *
 * - Las opciones pueden llevar icono, atajo y submenús (`children`), a cualquier profundidad.
 * - Teclado: flecha abajo o Enter para abrir; flechas, Inicio, Fin y letras para moverse; flecha
 *   derecha para entrar en un submenú y flecha izquierda para salir; Escape para cerrar.
 * - El menú se pinta en la capa superior del navegador: no lo recortan contenedores con overflow.
 */
@customElement('jv-dropdown')
export class JvDropdown extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: Array }) items: JvDropdownItem[] = [];
  /** Texto del botón por defecto. Por defecto, el del idioma configurado. */
  @property({ type: String }) label = '';
  @property({ type: String, reflect: true }) placement: 'bottom-start' | 'bottom-end' =
    'bottom-start';
  /** No se abre. Deshabilita también el botón por defecto. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  @state() private open = false;

  @query('.anchor') private anchor!: HTMLElement;

  private readonly surface = new MenuSurface(this, {
    items: () => this.items,
    label: () => this.label || this.i18n.t.common.menu,
    onSelect: (item) => this.selectItem(item),
    onClose: (returnFocus) => this.close(returnFocus),
  });

  static styles = [
    baseStyles,
    menuSurfaceStyles,
    css`
      :host {
        position: relative;
        display: inline-block;
      }

      .default-trigger {
        appearance: none;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 600;
        padding: 0.5rem 0.875rem;
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        cursor: pointer;
      }

      .default-trigger:disabled {
        opacity: 0.5;
        cursor: not-allowed;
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
    this.surface.reset();
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.close(false);
  };

  protected updated(): void {
    this.syncTrigger();
    if (this.open) {
      this.surface.place(this.anchor, {
        align: this.placement === 'bottom-end' ? 'end' : 'start',
        gap: 6,
        onDetach: () => this.close(false),
      });
    } else {
      this.surface.hide();
    }
  }

  /** Disparador real: el del slot `trigger` o el botón por defecto. */
  private get trigger(): HTMLElement | null {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot[name=trigger]');
    const slotted = slot?.assignedElements({ flatten: true })[0] as HTMLElement | undefined;
    return slotted ?? this.renderRoot.querySelector<HTMLElement>('.default-trigger');
  }

  private syncTrigger = () => {
    const trigger = this.trigger;
    trigger?.setAttribute('aria-haspopup', 'menu');
    trigger?.setAttribute('aria-expanded', String(this.open));
  };

  private openMenu(focus: 'panel' | 'first' | 'last') {
    if (this.disabled) return;
    this.surface.reset();
    this.surface.focusOnRender(focus);
    this.open = true;
  }

  private close(returnFocus: boolean) {
    this.open = false;
    this.surface.reset();
    if (returnFocus) this.trigger?.focus();
  }

  private toggle(e: MouseEvent) {
    if (this.surface.contains(e.composedPath()[0])) return;
    if (this.open) this.close(false);
    // detail 0 = pulsado con el teclado: se entra directamente en la primera acción.
    else this.openMenu(e.detail === 0 ? 'first' : 'panel');
  }

  private handleTriggerKeyDown(e: KeyboardEvent) {
    if (this.surface.contains(e.composedPath()[0])) return;
    if (e.key === 'Escape' && this.open) {
      e.preventDefault();
      e.stopPropagation();
      this.close(true);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const focus = e.key === 'ArrowDown' ? 'first' : 'last';
      if (this.open) this.surface.focusEntry(focus);
      else this.openMenu(focus);
    }
  }

  private selectItem(item: JvDropdownItem) {
    if (item.disabled) return;
    this.close(true);
    emitEvent(this, 'jv-select', { value: item.value, item });
  }

  render() {
    return html`
      <div class="anchor" @click=${this.toggle} @keydown=${this.handleTriggerKeyDown}>
        <slot name="trigger" @slotchange=${this.syncTrigger}>
          <button type="button" class="default-trigger jv-focus-ring" ?disabled=${this.disabled}>
            <span>${this.label || this.i18n.t.common.menu}</span>
            <jv-icon name="chevron-down" size="sm"></jv-icon>
          </button>
        </slot>
      </div>

      ${this.open ? this.surface.render(true) : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-dropdown': JvDropdown;
  }
}
