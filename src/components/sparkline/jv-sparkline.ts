import { LitElement, css, svg, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { sparkGeometry } from './sparkline-path.js';
import { I18nController } from '../../i18n/config.js';

const W = 100;

/**
 * <jv-sparkline values="3,6,9,5,2,4" type="area"></jv-sparkline>
 *
 * Mini gráfico SVG sin dependencias para tarjetas y tablas. Se adapta al ancho del contenedor
 * y usa `color` (o el color del texto) para el trazo.
 */
@customElement('jv-sparkline')
export class JvSparkline extends LitElement {
  private readonly i18n = new I18nController(this);
  /** Valores: array o texto separado por comas. */
  @property({
    converter: {
      fromAttribute: (v: string | null) =>
        (v ?? '')
          .split(/[\s,;]+/)
          .filter(Boolean)
          .map(Number),
    },
  })
  values: number[] = [];
  @property({ type: String, reflect: true }) type: 'line' | 'area' | 'bar' = 'area';
  /** Color CSS. Por defecto, el primario. */
  @property({ type: String }) color = 'var(--jv-primary, #4338ca)';
  /** Alto en px. */
  @property({ type: Number }) height = 32;
  @property({ type: Number }) min?: number;
  @property({ type: Number }) max?: number;
  /** Marca el último valor con un punto. */
  @property({ type: Boolean, attribute: 'show-last' }) showLast = false;
  /** Descripción accesible. Si falta, se genera ("de 3 a 9"). */
  @property({ type: String }) label = '';

  static styles = css`
    :host {
      display: inline-block;
      width: 100%;
      min-width: 48px;
      line-height: 0;
      vertical-align: middle;
    }
    svg {
      width: 100%;
      overflow: visible;
    }
  `;

  render() {
    const vals = this.values.filter((v) => Number.isFinite(v));
    if (!vals.length) return nothing;
    const min = this.min ?? (this.type === 'bar' ? Math.min(0, ...vals) : undefined);
    const g = sparkGeometry(vals, W, this.height, { min, max: this.max, pad: 2 });
    const loc = this.i18n.locale;
    const label =
      this.label || this.i18n.t.sparkline.trend(vals[0].toLocaleString(loc), vals[vals.length - 1].toLocaleString(loc));
    const last = g.points[g.points.length - 1];
    const gid = `g${Math.random().toString(36).slice(2, 8)}`;
    return html`<svg
      viewBox="0 0 ${W} ${this.height}"
      height=${this.height}
      preserveAspectRatio="none"
      role="img"
      aria-label=${label}
      style="color:${this.color}"
    >
      ${this.type === 'bar'
        ? g.bars.map((b) => svg`<rect x=${b.x} y=${b.y} width=${b.w} height=${b.h} rx="1" fill="currentColor" opacity="0.85"></rect>`)
        : svg`
          ${this.type === 'area'
            ? svg`<defs><linearGradient id=${gid} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="currentColor" stop-opacity="0.28"></stop>
                <stop offset="1" stop-color="currentColor" stop-opacity="0"></stop>
              </linearGradient></defs>
              <path d=${g.area} fill="url(#${gid})" stroke="none"></path>`
            : nothing}
          <path d=${g.line} fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>
          ${this.showLast && last
            ? svg`<circle cx=${last.x} cy=${last.y} r="2.5" fill="currentColor" vector-effect="non-scaling-stroke"></circle>`
            : nothing}`}
    </svg>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-sparkline': JvSparkline;
  }
}
