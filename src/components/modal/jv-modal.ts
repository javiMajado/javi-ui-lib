import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import '../button/jv-button.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';
import { OverlayController } from '../../utils/overlay.js';
import { booleanAttribute } from '../../utils/converters.js';

export type JvModalCloseReason = 'button' | 'backdrop' | 'escape' | 'confirm' | 'cancel';
export type JvModalTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/**
 * Diálogo modal.
 *
 * - Con `confirm-text` pinta los botones Confirmar / Cancelar; emite `jv-confirm` (cancelable)
 *   y `jv-cancel`. `before-confirm` (propiedad) admite una función asíncrona: mientras se
 *   resuelve, el botón muestra carga; si devuelve false, el modal no se cierra.
 * - Atrapa el foco dentro, lo devuelve al cerrar y bloquea el scroll de la página.
 * - Cierre con la X, Escape o clic en el fondo (configurables); `jv-close` indica el motivo.
 */
@customElement('jv-modal')
export class JvModal extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) title = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ attribute: 'close-on-backdrop', converter: booleanAttribute }) closeOnBackdrop = true;
  @property({ attribute: 'close-on-escape', converter: booleanAttribute }) closeOnEscape = true;
  /** Oculta la X de cierre. */
  @property({ type: Boolean, attribute: 'hide-close' }) hideClose = false;

  /** Texto del botón de confirmación. Si se indica, se pintan los botones integrados. */
  @property({ type: String, attribute: 'confirm-text' }) confirmText = '';
  /** Texto de Cancelar. Por defecto, el del idioma configurado. */
  @property({ type: String, attribute: 'cancel-text' }) cancelText = '';
  @property({ type: String, attribute: 'confirm-variant' }) confirmVariant: 'primary' | 'secondary' | 'danger' = 'primary';
  @property({ type: Boolean, attribute: 'confirm-disabled' }) confirmDisabled = false;
  /** Oculta el botón Cancelar (diálogos de solo aceptar). */
  @property({ type: Boolean, attribute: 'hide-cancel' }) hideCancel = false;
  /** Icono destacado junto al contenido (p. ej. 'triangle-alert'). */
  @property({ type: String }) icon = '';
  /** Color del icono destacado. */
  @property({ type: String, reflect: true }) tone: JvModalTone = 'neutral';
  /** Se ejecuta al confirmar; si devuelve false (o rechaza), el modal sigue abierto. */
  @property({ attribute: false }) beforeConfirm?: () => boolean | void | Promise<boolean | void>;

  @state() private hasFooterSlot = false;
  @state() private busy = false;

  private readonly overlay = new OverlayController(this, {
    panel: () => this.renderRoot.querySelector<HTMLElement>('.dialog'),
    onEscape: () => {
      if (this.closeOnEscape) this.dismiss('escape');
    },
    // En acciones peligrosas el foco inicial va a Cancelar, para no confirmar por accidente.
    initialFocus: () =>
      this.confirmText
        ? this.renderRoot.querySelector<HTMLElement>(this.confirmVariant === 'danger' ? '.btn-cancel' : '.btn-confirm')
        : null,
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

      .confirm-body {
        display: flex;
        gap: 1rem;
        align-items: flex-start;
      }

      .tone-icon {
        flex: none;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      .tone-info .tone-icon {
        background: var(--jv-info-soft, #f0f9ff);
        color: var(--jv-info, #0369a1);
      }
      .tone-success .tone-icon {
        background: var(--jv-success-soft, #f0fdf4);
        color: var(--jv-success, #15803d);
      }
      .tone-warning .tone-icon {
        background: var(--jv-warning-soft, #fffbeb);
        color: var(--jv-warning, #b45309);
      }
      .tone-danger .tone-icon {
        background: var(--jv-danger-soft, #fef2f2);
        color: var(--jv-danger, #dc2626);
      }

      .confirm-text {
        flex: 1;
        min-width: 0;
        padding-top: 0.5rem;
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

  protected updated(changed: PropertyValues<this>): void {
    if (!changed.has('open')) return;
    if (this.open) this.overlay.open();
    else this.overlay.close();
  }

  public close(reason: JvModalCloseReason = 'button') {
    if (!this.open) return;
    this.open = false;
    emitEvent(this, 'jv-close', { reason });
  }

  /** Cierre por X, Escape o fondo: cuenta como cancelar. */
  private dismiss(reason: 'button' | 'backdrop' | 'escape') {
    if (this.busy) return;
    emitEvent(this, 'jv-cancel', { reason });
    this.close(reason);
  }

  private cancel() {
    if (this.busy) return;
    emitEvent(this, 'jv-cancel', { reason: 'cancel' });
    this.close('cancel');
  }

  /** Confirma desde código (equivale a pulsar el botón de confirmar). */
  public async confirm(): Promise<boolean> {
    if (this.busy || this.confirmDisabled) return false;
    const event = emitEvent(this, 'jv-confirm', undefined, { cancelable: true });
    if (event.defaultPrevented) return false;
    if (this.beforeConfirm) {
      this.busy = true;
      try {
        const ok = await this.beforeConfirm();
        if (ok === false) return false;
      } catch {
        return false;
      } finally {
        this.busy = false;
      }
    }
    this.close('confirm');
    return true;
  }

  private handleBackdropClick(e: MouseEvent) {
    if (this.closeOnBackdrop && e.target === e.currentTarget) {
      this.dismiss('backdrop');
    }
  }

  private onFooterSlotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    this.hasFooterSlot = slot.assignedNodes({ flatten: true }).some(
      (n) => n.nodeType === Node.ELEMENT_NODE || n.textContent?.trim()
    );
  }

  render() {
    if (!this.open) return nothing;
    const builtIn = Boolean(this.confirmText);

    return html`
      <div class="backdrop" title="" @click=${this.handleBackdropClick}>
        <div
          class="dialog size-${this.size} tone-${this.tone}"
          role=${this.confirmVariant === 'danger' && builtIn ? 'alertdialog' : 'dialog'}
          aria-modal="true"
          aria-labelledby="title"
          aria-describedby="body"
          tabindex="-1"
        >
          <header class="header">
            <h2 class="title" id="title">${this.title}<slot name="header"></slot></h2>
            ${this.hideClose
              ? nothing
              : html`<button
                  type="button"
                  class="close-btn jv-focus-ring"
                  aria-label=${this.i18n.t.modal.close}
                  ?disabled=${this.busy}
                  @click=${() => this.dismiss('button')}
                ><jv-icon name="x" size="sm"></jv-icon></button>`}
          </header>
          <div class="body" id="body">
            ${this.icon
              ? html`<div class="confirm-body">
                  <span class="tone-icon" aria-hidden="true"><jv-icon name=${this.icon} size="md"></jv-icon></span>
                  <div class="confirm-text"><slot></slot></div>
                </div>`
              : html`<slot></slot>`}
          </div>
          <footer class="footer" ?hidden=${!this.hasFooterSlot && !builtIn}>
            <slot name="footer" @slotchange=${this.onFooterSlotChange}></slot>
            ${builtIn
              ? html`${this.hideCancel
                    ? nothing
                    : html`<jv-button class="btn-cancel" variant="neutral" ?disabled=${this.busy} @jv-click=${this.cancel}
                        >${this.cancelText || this.i18n.t.common.cancel}</jv-button
                      >`}
                  <jv-button
                    class="btn-confirm"
                    variant=${this.confirmVariant}
                    ?loading=${this.busy}
                    ?disabled=${this.confirmDisabled}
                    @jv-click=${() => this.confirm()}
                    >${this.confirmText}</jv-button
                  >`
              : nothing}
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
