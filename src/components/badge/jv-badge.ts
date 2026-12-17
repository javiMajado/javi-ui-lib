import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';

export type JvBadgeVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

@customElement('jv-badge')
export class JvBadge extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: String, reflect: true }) variant: JvBadgeVariant = 'accent';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' = 'md';
  @property({ type: Boolean, reflect: true }) pill = false;
  @property({ type: Boolean, reflect: true }) dot = false;
  @property({ type: Boolean, reflect: true }) removable = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      .badge {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        font-weight: 600;
        line-height: 1.1;
        border: var(--jv-border-width, 1px) solid transparent;
        border-radius: var(--jv-radius-sm, 6px);
        white-space: nowrap;
      }

      .size-sm {
        font-size: 0.72rem;
        padding: 0.2rem 0.5rem;
      }

      .size-md {
        font-size: 0.78rem;
        padding: 0.28rem 0.65rem;
      }

      .pill {
        border-radius: var(--jv-radius-pill, 9999px);
      }

      .variant-primary {
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        border-color: var(--jv-border-color, #e2e8f0);
      }
      .variant-secondary {
        background: var(--jv-secondary-soft, #f0fdfa);
        color: var(--jv-secondary-text, var(--jv-secondary, #0f766e));
        border-color: var(--jv-border-color, #e2e8f0);
      }
      .variant-accent {
        background: var(--jv-accent-soft, #eff6ff);
        color: var(--jv-accent, #2563eb);
        border-color: var(--jv-border-color, #e2e8f0);
      }
      .variant-neutral {
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink-muted, #475569);
        border-color: var(--jv-border-color, #e2e8f0);
      }
      .variant-success {
        background: var(--jv-success-soft, #f0fdf4);
        color: var(--jv-success, #15803d);
        border-color: var(--jv-success-border, #bbf7d0);
      }
      .variant-warning {
        background: var(--jv-warning-soft, #fffbeb);
        color: var(--jv-warning, #b45309);
        border-color: var(--jv-warning-border, #fde68a);
      }
      .variant-danger {
        background: var(--jv-danger-soft, #fef2f2);
        color: var(--jv-danger, #dc2626);
        border-color: var(--jv-danger-border, #fecaca);
      }
      .variant-info {
        background: var(--jv-info-soft, #f0f9ff);
        color: var(--jv-info, #0369a1);
        border-color: var(--jv-info-border, #bae6fd);
      }

      .status-dot {
        width: 0.42rem;
        height: 0.42rem;
        border-radius: 50%;
        background: currentColor;
      }

      .remove-btn {
        appearance: none;
        background: transparent;
        border: none;
        color: inherit;
        cursor: pointer;
        padding: 0;
        margin-left: 0.125rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 0.85em;
        line-height: 1;
        border-radius: 3px;
        opacity: 0.75;
      }

      .remove-btn:hover {
        opacity: 1;
      }
    `,
  ];

  private onRemove(e: Event) {
    e.stopPropagation();
    emitEvent(this, 'jv-remove');
  }

  render() {
    const classes = `badge variant-${this.variant} size-${this.size} ${this.pill ? 'pill' : ''}`;
    return html`
      <span class=${classes}>
        ${this.dot ? html`<span class="status-dot" aria-hidden="true"></span>` : nothing}
        <slot></slot>
        ${this.removable
          ? html`<button
              type="button"
              class="remove-btn jv-focus-ring"
              aria-label=${this.i18n.t.badge.remove}
              @click=${this.onRemove}
            ><jv-icon name="x" size="sm"></jv-icon></button>`
          : nothing}
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-badge': JvBadge;
  }
}
