import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import {
  Chart,
  registerables,
  type ChartData,
  type ChartOptions,
  type ChartType,
  type Plugin,
} from 'chart.js';
import { baseStyles } from '../styles/shared.js';
import { emitEvent } from '../utils/events.js';
import {
  buildDefaultOptions,
  colorizeData,
  deepMerge,
  makeFormatter,
  readChartTheme,
  resolveCssVarColors,
  type JvChartValueFormat,
} from './chart-theme.js';
import { I18nController } from '../i18n/config.js';

Chart.register(...registerables);

export interface JvChartClickDetail {
  datasetIndex: number;
  index: number;
  label: unknown;
  value: unknown;
}

/**
 * <jv-chart type="bar" .data=${…} height="320px" value-format="currency"></jv-chart>
 *
 * Envoltorio de Chart.js con el tema de jv-ui: colores de la paleta (--jv-chart-1…8),
 * tipografía, rejilla y tooltips con los tokens, y cambio automático claro/oscuro.
 * Las `options` que pases se mezclan por encima de las de jv-ui.
 */
@customElement('jv-chart')
export class JvChart extends LitElement {
  private readonly i18n = new I18nController(this, () => this.refresh());
  @property({ type: String, reflect: true }) type: ChartType = 'bar';
  @property({ attribute: false }) data: ChartData = { labels: [], datasets: [] };
  @property({ attribute: false }) options: ChartOptions = {};
  @property({ attribute: false }) plugins: Plugin[] = [];
  /** Alto del gráfico (cualquier longitud CSS). El ancho se adapta al contenedor. */
  @property({ type: String }) height = '300px';
  /** Descripción accesible del gráfico. */
  @property({ type: String }) label = '';
  /** Formato regional. Por defecto, el locale global (configureJvUi). */
  @property({ type: String }) locale = '';
  @property({ type: String, attribute: 'value-format' }) valueFormat: JvChartValueFormat = 'number';
  @property({ type: String }) currency = 'EUR';
  /** Formateador propio para ejes y tooltips (sustituye a value-format). */
  @property({ attribute: false }) formatter?: (value: number) => string;
  /** Barras o áreas apiladas. */
  @property({ type: Boolean }) stacked = false;
  /** Barras horizontales. */
  @property({ type: Boolean }) horizontal = false;
  /** Rellena el área bajo las líneas. */
  @property({ type: Boolean }) area = false;
  @property({ type: Boolean, attribute: 'hide-legend' }) hideLegend = false;

  @query('canvas') private canvas!: HTMLCanvasElement;
  private chartInstance?: Chart;
  private themeObserver?: MutationObserver;
  private media?: MediaQueryList;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        position: relative;
        min-width: 0;
      }
      .wrap {
        position: relative;
        width: 100%;
      }
      canvas {
        display: block;
      }
    `,
  ];

  /** Instancia de Chart.js (para casos avanzados). */
  get chart(): Chart | undefined {
    return this.chartInstance;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.themeObserver = new MutationObserver(() => this.refresh());
    this.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    this.media = window.matchMedia?.('(prefers-color-scheme: dark)');
    this.media?.addEventListener?.('change', this.refresh);
    if (this.hasUpdated && !this.chartInstance) this.create();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.themeObserver?.disconnect();
    this.media?.removeEventListener?.('change', this.refresh);
    this.chartInstance?.destroy();
    this.chartInstance = undefined;
  }

  protected firstUpdated(): void {
    this.create();
  }

  protected updated(changed: PropertyValues<this>): void {
    if (!this.hasUpdated || !this.chartInstance) return;
    if (changed.has('type') || changed.has('plugins')) {
      this.chartInstance.destroy();
      this.create();
    } else if (changed.size) {
      this.refresh();
    }
  }

  private config() {
    const theme = readChartTheme(this);
    const format = this.formatter ?? makeFormatter(this.locale || this.i18n.locale, this.valueFormat, this.currency);
    const cs = getComputedStyle(this);
    const resolved = resolveCssVarColors(this.data as never, (name) => cs.getPropertyValue(name).trim());
    const data = colorizeData(this.type, resolved, theme, { area: this.area }) as ChartData;
    const defaults = buildDefaultOptions({
      type: this.type,
      theme,
      format,
      stacked: this.stacked,
      horizontal: this.horizontal,
      hideLegend: this.hideLegend,
      datasetCount: this.data.datasets.length,
    });
    const options = deepMerge(defaults, {
      ...this.options,
      onClick: (evt: unknown, elements: Array<{ datasetIndex: number; index: number }>, chart: Chart) => {
        const first = elements[0];
        if (first) {
          emitEvent<JvChartClickDetail>(this, 'jv-chart-click', {
            datasetIndex: first.datasetIndex,
            index: first.index,
            label: this.data.labels?.[first.index],
            value: this.data.datasets[first.datasetIndex]?.data[first.index],
          });
        }
        (this.options.onClick as ((...a: unknown[]) => void) | undefined)?.(evt, elements, chart);
      },
    }) as ChartOptions;
    return { data, options };
  }

  private create() {
    if (!this.canvas) return;
    const { data, options } = this.config();
    this.chartInstance = new Chart(this.canvas, { type: this.type, data, options, plugins: this.plugins });
  }

  /** Vuelve a aplicar datos, opciones y tema (p. ej. tras mutar `data` en sitio). */
  refresh = (): void => {
    if (!this.chartInstance) return;
    const { data, options } = this.config();
    this.chartInstance.data = data;
    this.chartInstance.options = options;
    this.chartInstance.update();
  };

  /** Tabla oculta con los datos, para lectores de pantalla. */
  private renderDataTable() {
    const labels = this.data.labels ?? [];
    const sets = this.data.datasets;
    if (!labels.length || !sets.length) return nothing;
    return html`<table class="jv-sr-only">
      ${this.label ? html`<caption>${this.label}</caption>` : nothing}
      <thead>
        <tr>
          <th></th>
          ${sets.map((d, i) => html`<th scope="col">${d.label ?? this.i18n.t.chart.series(i + 1)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${labels.map(
          (l, r) => html`<tr>
            <th scope="row">${String(l)}</th>
            ${sets.map((d) => html`<td>${String(d.data[r] ?? '')}</td>`)}
          </tr>`
        )}
      </tbody>
    </table>`;
  }

  render() {
    return html`
      <div class="wrap" style="height:${this.height}">
        <canvas role="img" aria-label=${this.label || this.i18n.t.chart.label}></canvas>
      </div>
      ${this.renderDataTable()}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-chart': JvChart;
  }
}
