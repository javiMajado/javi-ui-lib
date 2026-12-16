import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';
import { FloatingController } from '../../utils/floating.js';
import { Typeahead, nextEnabled } from '../../utils/list-navigation.js';
import { deepActiveElement, tabbables } from '../../utils/overlay.js';

export interface JvDropdownItem {
  label: string;
  value: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
}

/**
 * Menú de acciones, con el patrón «menu button» de WAI-ARIA.
 *
 * - Teclado: flecha abajo o Enter para abrir; flechas, Inicio, Fin y letras para moverse; Escape para cerrar.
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
  @state() private open = false;

  @query('.anchor') private anchor!: HTMLElement;
  @query('.menu') private menu!: HTMLElement | null;

  private readonly floating = new FloatingController(this);
  private readonly typeahead = new Typeahead();
  /** Qué enfocar cuando el menú termine de pintarse. */
  private focusOnOpen: 'menu' | 'first' | 'last' = 'menu';

  static styles = [
    baseStyles,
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

      .menu {
        position: fixed;
        inset: auto;
        margin: 0;
        overflow-y: auto;
        outline: none;
        z-index: var(--jv-z-dropdown, 1000);
        min-width: 190px;
        padding: 0.35rem;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
      }

      .item {
        width: 100%;
        text-align: left;
        border: none;
        background: transparent;
        color: var(--jv-ink, #0f172a);
        padding: 0.5rem 0.7rem;
        font-family: inherit;
        font-size: 0.85rem;
        font-weight: 500;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        display: block;
      }

      .item:focus {
        outline: none;
      }

      .item:hover:not(:disabled),
      .item:focus-visible {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .item.danger {
        color: var(--jv-danger, #dc2626);
      }

      .item.danger:hover:not(:disabled),
      .item.danger:focus-visible {
        background: var(--jv-danger-soft, #fef2f2);
      }

      .item:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .divider {
        height: 1px;
        background: var(--jv-border-color, #e2e8f0);
        margin: 0.3rem 0;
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

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) {
      this.open = false;
    }
  };

  protected updated(changed: PropertyValues): void {
    this.syncTrigger();
    if (this.open && this.menu) {
      this.floating.show(this.anchor, this.menu, {
        align: this.placement === 'bottom-end' ? 'end' : 'start',
        gap: 6,
        onDetach: () => (this.open = false),
      });
    } else {
      this.floating.hide();
    }
    if (!(changed as Map<string, unknown>).has('open') || !this.open) return;
    const entries = this.entries;
    const target =
      this.focusOnOpen === 'first' ? entries[0] : this.focusOnOpen === 'last' ? entries[entries.length - 1] : null;
    (target ?? this.menu)?.focus();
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

  /** Elementos del menú por los que se mueve el teclado (incluidos los del slot por defecto). */
  private get entries(): HTMLElement[] {
    return this.menu ? tabbables(this.menu).filter((el) => el !== this.menu) : [];
  }

  private openMenu(focus: 'menu' | 'first' | 'last') {
    this.focusOnOpen = focus;
    this.open = true;
  }

  private close(returnFocus: boolean) {
    this.open = false;
    if (returnFocus) this.trigger?.focus();
  }

  private toggle(e: MouseEvent) {
    if (this.open) this.close(false);
    // detail 0 = pulsado con el teclado: se entra directamente en la primera acción.
    else this.openMenu(e.detail === 0 ? 'first' : 'menu');
  }

  private handleTriggerKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && this.open) {
      e.preventDefault();
      e.stopPropagation();
      this.close(true);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const focus = e.key === 'ArrowDown' ? 'first' : 'last';
      const entries = this.entries;
      if (this.open) entries[focus === 'first' ? 0 : entries.length - 1]?.focus();
      else this.openMenu(focus);
    }
  }

  private handleMenuKeyDown(e: KeyboardEvent) {
    if (e.key === 'Tab') {
      this.close(true); // el navegador sigue desde el disparador
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation(); // que no cierre también el modal que lo contiene
      this.close(true);
      return;
    }
    const entries = this.entries;
    const none = entries.map(() => false);
    const current = entries.indexOf(deepActiveElement() as HTMLElement);
    let next = -1;
    if (e.key === 'ArrowDown') next = nextEnabled(none, current, 1);
    else if (e.key === 'ArrowUp') next = nextEnabled(none, current < 0 ? 0 : current, -1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = entries.length - 1;
    else if (Typeahead.accepts(e)) {
      next = this.typeahead.find(e.key, entries.map((el) => el.textContent ?? ''), none, current);
    } else return;
    e.preventDefault();
    entries[next]?.focus();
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
          <button type="button" class="default-trigger jv-focus-ring">
            <span>${this.label || this.i18n.t.common.menu}</span>
            <jv-icon name="chevron-down" size="sm"></jv-icon>
          </button>
        </slot>
      </div>

      ${this.open
        ? html`
            <div
              class="menu"
              role="menu"
              popover="manual"
              tabindex="-1"
              aria-label=${this.label || this.i18n.t.common.menu}
              @keydown=${this.handleMenuKeyDown}
            >
              ${this.items.map((item) =>
                item.divider
                  ? html`<div class="divider" role="separator"></div>`
                  : html`
                      <button
                        type="button"
                        role="menuitem"
                        class="item ${item.danger ? 'danger' : ''}"
                        ?disabled=${Boolean(item.disabled)}
                        @click=${() => this.selectItem(item)}
                      >
                        ${item.label}
                      </button>
                    `
              )}
              <slot></slot>
            </div>
          `
        : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-dropdown': JvDropdown;
  }
}
