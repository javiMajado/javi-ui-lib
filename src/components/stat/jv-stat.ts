import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { I18nController } from '../../i18n/config.js';
import '../icon/jv-icon.js';
import '../skeleton/jv-skeleton.js';
import '../sparkline/jv-sparkline.js';

export type JvStatFormat = '' | 'number' | 'currency' | 'percent';
export type JvStatTone = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/**
 * Formatea la cifra de un indicador. Sin formato, o si no es un número, se muestra tal cual.
 * `percent` espera una proporción (0,12 → 12 %), igual que en `jv-chart`.
 */
export function formatStat(value: string | number, format: JvStatFormat, locale: string, currency = 'EUR'): string {
  const n = typeof value === 'number' ? value : value.trim() === '' ? NaN : Number(value);
  if (!Number.isFinite(n) || (typeof value === 'string' && !format)) return String(value);
  if (format === 'currency') {
    const digits = Number.isInteger(n) ? 0 : 2;
    return n.toLocaleString(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  }
  if (format === 'percent') return n.toLocaleString(locale, { style: 'percent', maximumFractionDigits: 1 });
  return n.toLocaleString(locale);
}

/**
 * Indicador (KPI): cifra grande con etiqueta, variación y tendencia.
 *
 *   <jv-stat label="Ingresos" value="48250" value-format="currency" trend="12.4"
 *            trend-label="vs. mes anterior" icon="wallet" series="12,18,15,22,27,31"></jv-stat>
 */
@customElement('jv-stat')
export class JvStat extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ type: String }) label = '';
  @property() value: string | number = '';
  @property({ type: String, attribute: 'value-format' }) valueFormat: JvStatFormat = '';
  @property({ type: String }) currency = 'EUR';
  /** Variación en puntos porcentuales: 12.4 → «+12,4 %». */
  @property({ type: Number }) trend?: number;
  /** Con qué se compara («vs. mes anterior»). */
  @property({ type: String, attribute: 'trend-label' }) trendLabel = '';
  /** Bajar es bueno (costes, incidencias, bajas): invierte los colores. */
  @property({ type: Boolean, attribute: 'invert-trend' }) invertTrend = false;
  @property({ type: String }) icon = '';
  /** Color del icono. */
  @property({ type: String, reflect: true }) tone: JvStatTone = 'primary';
  /** Evolución para el mini gráfico: array o texto separado por comas. */
  @property({
    converter: { fromAttribute: (v: string | null) => (v ?? '').split(/[\s,;]+/).filter(Boolean).map(Number) },
  })
  series: number[] = [];
  /** `plain`: sin borde ni fondo, para colocarlo dentro de una tarjeta. */
  @property({ type: String, reflect: true }) variant: 'surface' | 'plain' = 'surface';
  @property({ type: Boolean, reflect: true }) loading = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .stat {
        height: 100%;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        color: var(--jv-ink, #0f172a);
      }

      .variant-surface {
        padding: 1.125rem 1.25rem;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      .top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .label {
        font-size: 0.8125rem;
        font-weight: 500;
        color: var(--jv-ink-muted, #475569);
      }

      .value {
        margin-top: 0.25rem;
        font-size: 1.625rem;
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
      }

      .icon {
        flex-shrink: 0;
        width: 36px;
        height: 36px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--jv-radius-md, 8px);
      }

      .tone-primary {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-primary-soft, #eef2ff);
      }
      .tone-secondary {
        color: var(--jv-secondary-text, var(--jv-secondary, #0f766e));
        background: var(--jv-secondary-soft, #f0fdfa);
      }
      .tone-success {
        color: var(--jv-success, #15803d);
        background: var(--jv-success-soft, #f0fdf4);
      }
      .tone-warning {
        color: var(--jv-warning, #b45309);
        background: var(--jv-warning-soft, #fffbeb);
      }
      .tone-danger {
        color: var(--jv-danger, #dc2626);
        background: var(--jv-danger-soft, #fef2f2);
      }
      .tone-info {
        color: var(--jv-info, #0369a1);
        background: var(--jv-info-soft, #f0f9ff);
      }
      .tone-neutral {
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .trend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.2rem 0.4rem;
        font-size: 0.8125rem;
        color: var(--jv-ink-muted, #475569);
      }

      .delta {
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }

      .good {
        color: var(--jv-success, #15803d);
      }
      .bad {
        color: var(--jv-danger, #dc2626);
      }

      jv-sparkline {
        margin-top: auto;
        padding-top: 0.25rem;
      }
    `,
  ];

  private renderTrend() {
    const { trend } = this;
    const hasTrend = typeof trend === 'number' && Number.isFinite(trend);
    if (!hasTrend && !this.trendLabel) return nothing;
    if (!hasTrend) return html`<div class="trend">${this.trendLabel}</div>`;

    const percent = (n: number, sign: 'exceptZero' | 'never') =>
      (n / 100).toLocaleString(this.i18n.locale, { style: 'percent', maximumFractionDigits: 1, signDisplay: sign });
    const t = this.i18n.t.stat;
    const tone = trend === 0 ? '' : trend > 0 !== this.invertTrend ? 'good' : 'bad';
    const spoken = trend === 0 ? t.same : (trend > 0 ? t.up : t.down)(percent(Math.abs(trend), 'never'));
    return html`<div class="trend">
      <span class="delta ${tone}">
        <jv-icon name=${trend === 0 ? 'minus' : trend > 0 ? 'arrow-up' : 'arrow-down'} size="14"></jv-icon>
        <span aria-hidden="true">${percent(trend, 'exceptZero')}</span>
        <span class="jv-sr-only">${spoken}</span>
      </span>
      ${this.trendLabel ? html`<span>${this.trendLabel}</span>` : nothing}
    </div>`;
  }

  render() {
    return html`
      <div class="stat variant-${this.variant}" aria-busy=${this.loading ? 'true' : 'false'}>
        <div class="top">
          <div>
            <div class="label">${this.label}</div>
            <div class="value">
              ${this.loading
                ? html`<jv-skeleton width="7rem" height="1.75rem"></jv-skeleton>`
                : html`${formatStat(this.value ?? '', this.valueFormat, this.i18n.locale, this.currency)}`}
            </div>
          </div>
          ${this.icon
            ? html`<span class="icon tone-${this.tone}"><jv-icon name=${this.icon} size="md"></jv-icon></span>`
            : nothing}
        </div>
        ${this.loading ? html`<jv-skeleton width="9rem"></jv-skeleton>` : this.renderTrend()}
        ${!this.loading && this.series.length > 1
          ? html`<jv-sparkline .values=${this.series} height="36"></jv-sparkline>`
          : nothing}
        <slot></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-stat': JvStat;
  }
}
