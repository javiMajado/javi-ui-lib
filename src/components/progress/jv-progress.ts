import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { I18nController } from '../../i18n/config.js';

/**
 * Barra de progreso. Sin `value`, muestra una animación de «en curso, sin saber cuánto queda».
 *
 *   <jv-progress label="Importando clientes" value="40" show-value></jv-progress>
 */
@customElement('jv-progress')
export class JvProgress extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ type: Number }) value?: number | null;
  @property({ type: Number }) max = 100;
  @property({ type: String }) label = '';
  /** Muestra el porcentaje. */
  @property({ type: Boolean, attribute: 'show-value' }) showValue = false;
  @property({ type: String, reflect: true }) size: 'sm' | 'md' = 'md';
  @property({ type: String, reflect: true }) tone: 'primary' | 'success' | 'warning' | 'danger' = 'primary';

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .text {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 0.375rem;
        font-size: 0.8125rem;
        font-weight: 500;
      }

      .percent {
        margin-left: auto;
        color: var(--jv-ink-muted, #475569);
        font-variant-numeric: tabular-nums;
      }

      .track {
        height: 8px;
        overflow: hidden;
        background: var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-pill, 9999px);
      }

      .size-sm {
        height: 4px;
      }

      .bar {
        height: 100%;
        background: var(--jv-primary, #4338ca);
        border-radius: inherit;
        transition: width var(--jv-transition-base, 200ms ease);
      }

      .tone-success {
        background: var(--jv-success, #15803d);
      }
      .tone-warning {
        background: var(--jv-warning, #b45309);
      }
      .tone-danger {
        background: var(--jv-danger, #dc2626);
      }

      .indeterminate {
        width: 40%;
        animation: jv-slide 1.3s ease-in-out infinite;
      }

      @keyframes jv-slide {
        from {
          transform: translateX(-100%);
        }
        to {
          transform: translateX(250%);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .indeterminate {
          width: 100%;
          opacity: 0.5;
          animation: none;
        }
      }
    `,
  ];

  render() {
    const known = typeof this.value === 'number' && Number.isFinite(this.value) && this.max > 0;
    const ratio = known ? Math.min(1, Math.max(0, this.value! / this.max)) : 0;
    const percent = ratio.toLocaleString(this.i18n.locale, { style: 'percent' });
    const showPercent = this.showValue && known;
    return html`
      ${this.label || showPercent
        ? html`<div class="text" aria-hidden="true">
            <span>${this.label}</span>${showPercent ? html`<span class="percent">${percent}</span>` : nothing}
          </div>`
        : nothing}
      <div
        class="track size-${this.size}"
        role="progressbar"
        aria-label=${this.label || this.getAttribute('aria-label') || this.i18n.t.progress.label}
        aria-valuemin=${known ? '0' : nothing}
        aria-valuemax=${known ? '100' : nothing}
        aria-valuenow=${known ? String(Math.round(ratio * 100)) : nothing}
        aria-valuetext=${known ? percent : nothing}
      >
        <div class="bar tone-${this.tone} ${known ? '' : 'indeterminate'}" style=${known ? `width:${ratio * 100}%` : ''}></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-progress': JvProgress;
  }
}
