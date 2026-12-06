import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { I18nController } from '../../i18n/config.js';

@customElement('jv-spinner')
export class JvSpinner extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: String, reflect: true }) variant: 'primary' | 'secondary' | 'ink' | 'accent' =
    'primary';
  /** Texto accesible. Por defecto, el del idioma configurado. */
  @property({ type: String }) label = '';

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .spinner {
        border-radius: 50%;
        border-style: solid;
        border-right-color: transparent !important;
        animation: jv-spin 0.7s linear infinite;
      }

      .size-sm {
        width: 16px;
        height: 16px;
        border-width: 2px;
      }

      .size-md {
        width: 24px;
        height: 24px;
        border-width: 2.5px;
      }

      .size-lg {
        width: 38px;
        height: 38px;
        border-width: 3px;
      }

      .variant-primary {
        border-color: var(--jv-primary, #4338ca);
      }

      .variant-secondary {
        border-color: var(--jv-secondary, #0f766e);
      }

      .variant-ink {
        border-color: var(--jv-ink-muted, #475569);
      }

      .variant-accent {
        border-color: var(--jv-accent, #2563eb);
      }

      @keyframes jv-spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ];

  render() {
    return html`
      <span
        class="spinner size-${this.size} variant-${this.variant}"
        role="status"
        aria-label=${this.label || this.i18n.t.common.loading}
      ></span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-spinner': JvSpinner;
  }
}
