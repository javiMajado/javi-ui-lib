import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';

@customElement('jv-modal')
export class JvModal extends LitElement {
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) title = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, attribute: 'close-on-backdrop' }) closeOnBackdrop = true;
  @property({ type: Boolean, attribute: 'close-on-escape' }) closeOnEscape = true;

  @state() private hasFooterSlot = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: contents;
      }

      .backdrop {
        position: fixed;
        inset: 0;
        z-index: var(--jv-z-modal, 1200);
        background: var(--jv-backdrop, rgba(15, 23, 42, 0.45));
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
      }

      .dialog {
        width: 100%;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
        overflow: hidden;
        animation: jv-pop 160ms ease-out;
      }

      .size-sm {
        max-width: 400px;
      }
      .size-md {
        max-width: 540px;
      }
      .size-lg {
        max-width: 760px;
      }

      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 1rem 1.25rem;
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .title {
        margin: 0;
        font-size: 1.0625rem;
        font-weight: 600;
        letter-spacing: -0.01em;
      }

      .close-btn {
        appearance: none;
        width: 30px;
        height: 30px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        color: var(--jv-ink-muted, #475569);
        border: var(--jv-border-width, 1px) solid transparent;
        border-radius: var(--jv-radius-sm, 6px);
        font-weight: 600;
        cursor: pointer;
        transition: background-color var(--jv-transition-fast, 140ms ease);
      }

      .close-btn:hover {
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink, #0f172a);
      }

      .body {
        padding: 1.25rem;
        overflow-y: auto;
        font-size: 0.9375rem;
        line-height: 1.55;
      }

      .footer {
        padding: 0.875rem 1.25rem;
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        background: var(--jv-surface-alt, #f1f5f9);
        display: flex;
        justify-content: flex-end;
        gap: 0.625rem;
      }

      @keyframes jv-pop {
        from {
          opacity: 0;
          transform: translateY(8px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this.handleKeyDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (this.open && this.closeOnEscape && e.key === 'Escape') {
      this.close('escape');
    }
  };

  public close(reason: 'button' | 'backdrop' | 'escape' = 'button') {
    if (!this.open) return;
    this.open = false;
    emitEvent(this, 'jv-close', { reason });
  }

  private handleBackdropClick(e: MouseEvent) {
    if (this.closeOnBackdrop && e.target === e.currentTarget) {
      this.close('backdrop');
    }
  }

  private onFooterSlotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    this.hasFooterSlot = slot.assignedNodes({ flatten: true }).length > 0;
  }

  render() {
    if (!this.open) return nothing;

    return html`
      <div class="backdrop" @click=${this.handleBackdropClick}>
        <div class="dialog size-${this.size}" role="dialog" aria-modal="true" aria-label=${this.title || 'Diálogo'}>
          <header class="header">
            <h2 class="title">${this.title}<slot name="header"></slot></h2>
            <button
              type="button"
              class="close-btn jv-focus-ring"
              aria-label="Cerrar modal"
              @click=${() => this.close('button')}
            ><jv-icon name="x" size="sm"></jv-icon></button>
          </header>
          <div class="body">
            <slot></slot>
          </div>
          <footer class="footer" ?hidden=${!this.hasFooterSlot}>
            <slot name="footer" @slotchange=${this.onFooterSlotChange}></slot>
          </footer>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-modal': JvModal;
  }
}
