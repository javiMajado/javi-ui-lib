import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';

@customElement('jv-accordion-item')
export class JvAccordionItem extends LitElement {
  @property({ type: String }) title = '';
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .item {
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        overflow: hidden;
      }

      .trigger {
        width: 100%;
        appearance: none;
        border: none;
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        padding: 0.9rem 1.125rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        font-family: inherit;
        font-size: 0.9375rem;
        font-weight: 600;
        text-align: left;
        cursor: pointer;
        transition: background-color var(--jv-transition-fast, 140ms ease);
      }

      .trigger:hover:not(:disabled) {
        background: var(--jv-surface-hover, #f8fafc);
      }

      :host([open]) .trigger {
        background: var(--jv-surface-alt, #f1f5f9);
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border-radius: var(--jv-radius-sm, 6px);
        color: var(--jv-ink-muted, #475569);
        font-weight: 600;
        font-size: 0.85rem;
        flex-shrink: 0;
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      :host([open]) .icon {
        transform: rotate(180deg);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      .content {
        display: none;
        padding: 1rem 1.125rem;
        font-size: 0.9rem;
        line-height: 1.6;
        color: var(--jv-ink-muted, #475569);
      }

      :host([open]) .content {
        display: block;
      }
    `,
  ];

  private toggle() {
    if (this.disabled) return;
    this.open = !this.open;
    emitEvent(this, 'jv-toggle', { open: this.open, item: this });
  }

  render() {
    return html`
      <div class="item" title="">
        <button
          type="button"
          class="trigger jv-focus-ring"
          aria-expanded=${this.open ? 'true' : 'false'}
          ?disabled=${this.disabled}
          @click=${this.toggle}
        >
          <span>${this.title}<slot name="title"></slot></span>
          <jv-icon class="icon" name="chevron-down" size="sm"></jv-icon>
        </button>
        <div class="content">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

@customElement('jv-accordion')
export class JvAccordion extends LitElement {
  @property({ type: Boolean }) multiple = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('jv-toggle', this.handleItemToggle as EventListener);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('jv-toggle', this.handleItemToggle as EventListener);
  }

  private handleItemToggle = (e: CustomEvent<{ open: boolean; item: JvAccordionItem }>) => {
    // Solo las secciones propias: un <jv-panel> u otro acordeón interior también emiten jv-toggle.
    if (this.multiple || !e.detail.open || e.detail.item?.closest('jv-accordion') !== this) return;
    const items = this.querySelectorAll('jv-accordion-item');
    items.forEach((item) => {
      if (item !== e.detail.item) {
        item.open = false;
      }
    });
  };

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-accordion': JvAccordion;
    'jv-accordion-item': JvAccordionItem;
  }
}
