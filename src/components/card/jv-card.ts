import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';

@customElement('jv-card')
export class JvCard extends LitElement {
  @property({ type: String }) title = '';
  @property({ type: String }) subtitle = '';
  @property({ type: String, reflect: true }) variant: 'surface' | 'alt' | 'accent' | 'primary' =
    'surface';
  @property({ type: Boolean, reflect: true }) interactive = false;
  @property({ type: String, reflect: true }) padding: 'none' | 'sm' | 'md' | 'lg' = 'md';

  @state() private hasHeaderSlot = false;
  @state() private hasHeaderActionsSlot = false;
  @state() private hasFooterSlot = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .card {
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
        box-shadow: var(--jv-shadow-md, 0 1px 3px rgba(15, 23, 42, 0.06), 0 4px 12px -2px rgba(15, 23, 42, 0.06));
        overflow: hidden;
        transition:
          transform var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease),
          border-color var(--jv-transition-fast, 140ms ease);
      }

      .variant-surface {
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
      }

      .variant-alt {
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink, #0f172a);
      }

      .variant-accent {
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-ink, #0f172a);
        border-color: var(--jv-border-strong, #cbd5e1);
      }

      .variant-primary {
        background: var(--jv-primary, #4338ca);
        color: var(--jv-on-primary, #ffffff);
        border-color: transparent;
      }

      :host([interactive]) .card:hover {
        transform: translateY(-2px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
        border-color: var(--jv-border-strong, #cbd5e1);
      }

      .card-header {
        padding: 1rem 1.25rem;
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
      }

      .card-header > div {
        flex: 1 1 auto;
        min-width: 0;
      }

      ::slotted([slot='header-actions']) {
        flex-shrink: 0;
      }

      .card-title {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        letter-spacing: -0.01em;
        line-height: 1.35;
      }

      .card-subtitle {
        margin: 0.2rem 0 0;
        font-size: 0.8125rem;
        color: var(--jv-ink-muted, #475569);
      }

      .variant-primary .card-subtitle {
        color: rgba(255, 255, 255, 0.82);
      }

      .pad-none {
        padding: 0;
      }
      .pad-sm {
        padding: 0.875rem;
      }
      .pad-md {
        padding: 1.25rem;
      }
      .pad-lg {
        padding: 1.75rem;
      }

      .card-footer:empty {
        display: none;
      }

      ::slotted([slot='footer']) {
        display: block;
      }

      .footer-wrap {
        padding: 0.875rem 1.25rem;
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink, #0f172a);
      }
    `,
  ];

  private checkSlot(e: Event): boolean {
    const slot = e.target as HTMLSlotElement;
    return slot.assignedNodes({ flatten: true }).length > 0;
  }

  render() {
    const showHeader = Boolean(
      this.title || this.subtitle || this.hasHeaderSlot || this.hasHeaderActionsSlot
    );

    return html`
      <article class="card variant-${this.variant}" title="">
        <header class="card-header" ?hidden=${!showHeader}>
          <div>
            ${this.title ? html`<h3 class="card-title">${this.title}</h3>` : nothing}
            ${this.subtitle ? html`<p class="card-subtitle">${this.subtitle}</p>` : nothing}
            <slot
              name="header"
              @slotchange=${(e: Event) => (this.hasHeaderSlot = this.checkSlot(e))}
            ></slot>
          </div>
          <slot
            name="header-actions"
            @slotchange=${(e: Event) => (this.hasHeaderActionsSlot = this.checkSlot(e))}
          ></slot>
        </header>
        <div class="card-body pad-${this.padding}">
          <slot></slot>
        </div>
        <footer class="footer-wrap" ?hidden=${!this.hasFooterSlot}>
          <slot
            name="footer"
            @slotchange=${(e: Event) => (this.hasFooterSlot = this.checkSlot(e))}
          ></slot>
        </footer>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-card': JvCard;
  }
}
