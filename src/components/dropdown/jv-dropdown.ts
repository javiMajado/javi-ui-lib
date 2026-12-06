import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';

export interface JvDropdownItem {
  label: string;
  value: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
}

@customElement('jv-dropdown')
export class JvDropdown extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: Array }) items: JvDropdownItem[] = [];
  /** Texto del botón por defecto. Por defecto, el del idioma configurado. */
  @property({ type: String }) label = '';
  @property({ type: String, reflect: true }) placement: 'bottom-start' | 'bottom-end' =
    'bottom-start';
  @state() private open = false;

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
        position: absolute;
        top: calc(100% + 6px);
        z-index: var(--jv-z-dropdown, 1000);
        min-width: 190px;
        padding: 0.35rem;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
      }

      .place-bottom-start {
        left: 0;
      }
      .place-bottom-end {
        right: 0;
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

      .item:hover:not(:disabled) {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .item.danger {
        color: var(--jv-danger, #dc2626);
      }

      .item.danger:hover:not(:disabled) {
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
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) {
      this.open = false;
    }
  };

  private toggle() {
    this.open = !this.open;
  }

  private selectItem(item: JvDropdownItem) {
    if (item.disabled) return;
    this.open = false;
    emitEvent(this, 'jv-select', { value: item.value, item });
  }

  render() {
    return html`
      <div @click=${this.toggle}>
        <slot name="trigger">
          <button type="button" class="default-trigger jv-focus-ring">
            <span>${this.label || this.i18n.t.common.menu}</span>
            <jv-icon name="chevron-down" size="sm"></jv-icon>
          </button>
        </slot>
      </div>

      ${this.open
        ? html`
            <div class="menu place-${this.placement}" role="menu">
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
