import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { I18nController } from '../../i18n/config.js';

export type JvAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type JvAvatarShape = 'square' | 'rounded' | 'circle';
export type JvAvatarStatus = '' | 'online' | 'offline' | 'busy' | 'away';

@customElement('jv-avatar')
export class JvAvatar extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: String }) src = '';
  @property({ type: String }) alt = '';
  @property({ type: String }) name = '';
  @property({ type: String, reflect: true }) size: JvAvatarSize = 'md';
  @property({ type: String, reflect: true }) shape: JvAvatarShape = 'rounded';
  @property({ type: String, reflect: true }) status: JvAvatarStatus = '';

  @state() private imgError = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      .wrapper {
        position: relative;
        display: inline-flex;
      }

      .avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        font-weight: 600;
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        user-select: none;
      }

      .size-xs {
        width: 24px;
        height: 24px;
        font-size: 0.65rem;
      }
      .size-sm {
        width: 32px;
        height: 32px;
        font-size: 0.75rem;
      }
      .size-md {
        width: 40px;
        height: 40px;
        font-size: 0.875rem;
      }
      .size-lg {
        width: 52px;
        height: 52px;
        font-size: 1.0625rem;
      }
      .size-xl {
        width: 68px;
        height: 68px;
        font-size: 1.375rem;
      }

      .shape-square {
        border-radius: var(--jv-radius-sm, 6px);
      }
      .shape-rounded {
        border-radius: var(--jv-radius-md, 8px);
      }
      .shape-circle {
        border-radius: 9999px;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .status-indicator {
        position: absolute;
        bottom: -1px;
        right: -1px;
        width: 11px;
        height: 11px;
        border-radius: 50%;
        border: 2px solid var(--jv-surface, #ffffff);
      }

      .status-online {
        background: var(--jv-success, #22c55e);
      }
      .status-offline {
        background: var(--jv-ink-subtle, #6b7280);
      }
      .status-busy {
        background: var(--jv-danger, #ef4444);
      }
      .status-away {
        background: var(--jv-warning, #f59e0b);
      }
    `,
  ];

  private getInitials(): string {
    const trimmed = this.name.trim();
    if (!trimmed) return '?';
    const parts = trimmed.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has('src')) {
      this.imgError = false;
    }
  }

  render() {
    const showImg = Boolean(this.src) && !this.imgError;
    return html`
      <div class="wrapper">
        <div
          class="avatar size-${this.size} shape-${this.shape}"
          role="img"
          aria-label=${this.alt || this.name || this.i18n.t.common.avatar}
        >
          ${showImg
            ? html`<img
                src=${this.src}
                alt=${this.alt || this.name}
                @error=${() => (this.imgError = true)}
              />`
            : html`<span>${this.getInitials()}</span>`}
        </div>
        ${this.status
          ? html`<span class="status-indicator status-${this.status}" title=${this.status}></span>`
          : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-avatar': JvAvatar;
  }
}
