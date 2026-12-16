import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';
import { OverlayController } from '../../utils/overlay.js';
import { booleanAttribute } from '../../utils/converters.js';

/**
 * Panel lateral o inferior. Atrapa el foco dentro, lo devuelve al cerrar y bloquea el scroll
 * de la página. Se cierra con la X, Escape o clic en el fondo (`close-on-backdrop="false"` lo evita).
 */
@customElement('jv-drawer')
export class JvDrawer extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) title = '';
  @property({ type: String, reflect: true }) placement: 'right' | 'left' | 'bottom' = 'right';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ attribute: 'close-on-backdrop', converter: booleanAttribute }) closeOnBackdrop = true;

  @state() private hasFooterSlot = false;

  private readonly overlay = new OverlayController(this, {
    panel: () => this.renderRoot.querySelector<HTMLElement>('.panel'),
    onEscape: () => this.close('escape'),
  });

  static styles = [
    baseStyles,
    css`
      :host {
        display: contents;
      }

      .backdrop {
        position: fixed;
        inset: 0;
        z-index: var(--jv-z-drawer, 1100);
        background: var(--jv-backdrop, rgba(15, 23, 42, 0.45));
        backdrop-filter: blur(4px);
        display: flex;
      }

      .backdrop.place-right {
        justify-content: flex-end;
      }
      .backdrop.place-left {
        justify-content: flex-start;
      }
      .backdrop.place-bottom {
        align-items: flex-end;
      }

      .panel {
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.16));
      }

      .panel:focus {
        outline: none;
      }

      .place-right .panel {
        height: 100%;
        border-left: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .place-left .panel {
        height: 100%;
        border-right: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .place-bottom .panel {
        width: 100%;
        max-height: 85vh;
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .place-right .size-sm,
      .place-left .size-sm {
        width: min(320px, 92vw);
      }
      .place-right .size-md,
      .place-left .size-md {
        width: min(440px, 92vw);
      }
      .place-right .size-lg,
      .place-left .size-lg {
        width: min(620px, 95vw);
      }

      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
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
        background: transparent;
        color: var(--jv-ink-muted, #475569);
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        font-weight: 600;
        cursor: pointer;
      }

      .close-btn:hover {
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink, #0f172a);
      }

      .body {
        flex: 1;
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
    `,
  ];

  protected updated(changed: PropertyValues<this>): void {
    if (!changed.has('open')) return;
    if (this.open) this.overlay.open();
    else this.overlay.close();
  }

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
      <div class="backdrop place-${this.placement}" title="" @click=${this.handleBackdropClick}>
        <aside class="panel size-${this.size}" role="dialog" aria-modal="true" tabindex="-1" aria-label=${this.title || this.i18n.t.drawer.label}>
          <header class="header">
            <h2 class="title">${this.title}<slot name="header"></slot></h2>
            <button
              type="button"
              class="close-btn jv-focus-ring"
              aria-label=${this.i18n.t.drawer.close}
              @click=${() => this.close('button')}
            ><jv-icon name="x" size="sm"></jv-icon></button>
          </header>
          <div class="body">
            <slot></slot>
          </div>
          <footer class="footer" ?hidden=${!this.hasFooterSlot}>
            <slot name="footer" @slotchange=${this.onFooterSlotChange}></slot>
          </footer>
        </aside>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-drawer': JvDrawer;
  }
}
