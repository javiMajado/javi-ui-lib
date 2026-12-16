import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';
import { booleanAttribute } from '../../utils/converters.js';

export type JvAlertVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

@customElement('jv-alert')
export class JvAlert extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: String, reflect: true }) variant: JvAlertVariant = 'info';
  @property({ type: String }) title = '';
  @property({ type: Boolean }) dismissible = false;
  @property({ reflect: true, converter: booleanAttribute }) open = true;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      :host(:not([open])),
      :host([open='false']) {
        display: none;
      }

      .alert {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.875rem;
        padding: 0.875rem 1rem;
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      .variant-info {
        background: var(--jv-info-soft, #f0f9ff);
        border-color: var(--jv-info-border, #bae6fd);
        color: var(--jv-ink, #0f172a);
      }
      .variant-success {
        background: var(--jv-success-soft, #f0fdf4);
        border-color: var(--jv-success-border, #bbf7d0);
        color: var(--jv-ink, #0f172a);
      }
      .variant-warning {
        background: var(--jv-warning-soft, #fffbeb);
        border-color: var(--jv-warning-border, #fde68a);
        color: var(--jv-ink, #0f172a);
      }
      .variant-danger {
        background: var(--jv-danger-soft, #fef2f2);
        border-color: var(--jv-danger-border, #fecaca);
        color: var(--jv-ink, #0f172a);
      }
      .variant-neutral {
        background: var(--jv-surface, #ffffff);
        border-color: var(--jv-border-color, #e2e8f0);
        color: var(--jv-ink, #0f172a);
      }

      .left {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
      }

      .badge-dot {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 0.75rem;
        flex-shrink: 0;
        margin-top: 1px;
      }

      .variant-info .badge-dot {
        color: var(--jv-info, #0369a1);
      }
      .variant-success .badge-dot {
        color: var(--jv-success, #15803d);
      }
      .variant-warning .badge-dot {
        color: var(--jv-warning, #b45309);
      }
      .variant-danger .badge-dot {
        color: var(--jv-danger, #dc2626);
      }
      .variant-neutral .badge-dot {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      .title {
        font-weight: 600;
        font-size: 0.875rem;
        margin: 0 0 0.15rem;
      }

      .desc {
        font-size: 0.85rem;
        line-height: 1.45;
        color: var(--jv-ink-muted, #475569);
      }

      .close-btn {
        appearance: none;
        width: 24px;
        height: 24px;
        flex-shrink: 0;
        background: transparent;
        color: var(--jv-ink-muted, #475569);
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        font-weight: 600;
        cursor: pointer;
      }

      .close-btn:hover {
        background: rgba(15, 23, 42, 0.06);
        color: var(--jv-ink, #0f172a);
      }
    `,
  ];

  private getIcon(): string {
    switch (this.variant) {
      case 'success':
        return 'circle-check';
      case 'warning':
        return 'triangle-alert';
      case 'danger':
        return 'circle-x';
      default:
        return 'info';
    }
  }

  private dismiss() {
    this.open = false;
    emitEvent(this, 'jv-close');
  }

  render() {
    return html`
      <div class="alert variant-${this.variant}" role="alert" title="">
        <div class="left">
          <jv-icon class="badge-dot" name=${this.getIcon()} size="md"></jv-icon>
          <div>
            ${this.title ? html`<div class="title">${this.title}</div>` : nothing}
            <div class="desc"><slot></slot></div>
          </div>
        </div>
        ${this.dismissible
          ? html`<button
              type="button"
              class="close-btn jv-focus-ring"
              aria-label=${this.i18n.t.alert.close}
              @click=${this.dismiss}
            ><jv-icon name="x" size="sm"></jv-icon></button>`
          : nothing}
      </div>
    `;
  }
}

export interface JvToastOptions {
  title?: string;
  message: string;
  variant?: JvAlertVariant;
  duration?: number;
  position?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';
}

const CONTAINER_ID = 'jv-toast-root';

export function jvToast(options: JvToastOptions): void {
  if (typeof document === 'undefined') return;
  const position = options.position ?? 'bottom-right';
  let container = document.getElementById(`${CONTAINER_ID}-${position}`);

  if (!container) {
    container = document.createElement('div');
    container.id = `${CONTAINER_ID}-${position}`;
    container.style.position = 'fixed';
    container.style.zIndex = 'var(--jv-z-toast, 1300)';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '0.75rem';
    container.style.width = 'min(360px, calc(100vw - 2rem))';
    container.style.pointerEvents = 'none';

    if (position.includes('top')) container.style.top = '1rem';
    else container.style.bottom = '1rem';

    if (position.includes('right')) container.style.right = '1rem';
    else container.style.left = '1rem';

    document.body.appendChild(container);
  }

  const alert = document.createElement('jv-alert');
  alert.variant = options.variant ?? 'info';
  alert.title = options.title ?? '';
  alert.dismissible = true;
  alert.textContent = options.message;
  alert.style.pointerEvents = 'auto';

  const remove = () => {
    alert.remove();
  };

  alert.addEventListener('jv-close', remove);
  container.appendChild(alert);

  const duration = options.duration ?? 3500;
  if (duration > 0) {
    window.setTimeout(remove, duration);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-alert': JvAlert;
  }
}
