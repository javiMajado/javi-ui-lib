import { LitElement, css, html, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { baseStyles } from '../styles/shared.js';
import { jvToast } from '../components/alert/jv-alert.js';
import { DEFAULT_THEME, darkTone, docsTheme, parseHex, setDocsTheme, themeCss, type DocsTheme } from './docs-theme.js';

const PRESETS = [
  { name: 'Índigo', primary: DEFAULT_THEME.primary, secondary: DEFAULT_THEME.secondary },
  { name: 'Teal', primary: '#0f766e', secondary: '#4338ca' },
  { name: 'Azul', primary: '#1d4ed8', secondary: '#0f766e' },
  { name: 'Verde', primary: '#15803d', secondary: '#1d4ed8' },
  { name: 'Rosa', primary: '#be185d', secondary: '#6d28d9' },
  { name: 'Naranja', primary: '#c2410c', secondary: '#0f766e' },
  { name: 'Grafito', primary: '#18181b', secondary: '#047857' },
];

const RADII = [
  { value: '0', label: 'Rectos' },
  { value: '4', label: 'Suaves' },
  { value: '8', label: 'Normales' },
  { value: '12', label: 'Redondos' },
  { value: '16', label: 'Muy redondos' },
];

const CHART = {
  labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May'],
  datasets: [
    { label: 'Ingresos', data: [12, 18, 15, 22, 27] },
    { label: 'Objetivo', data: [14, 16, 18, 20, 22] },
  ],
};

/** Página «Tema»: se eligen colores y bordes, se ven aplicados y se copia el CSS. */
@customElement('jv-docs-theme')
export class JvDocsTheme extends LitElement {
  @state() private theme = docsTheme();

  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }
      h2 {
        margin: 0 0 0.35rem;
        font-size: 1.5rem;
        font-weight: 700;
        letter-spacing: -0.02em;
      }
      p {
        margin: 0;
        color: var(--jv-ink-muted);
        font-size: 0.9375rem;
      }
      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1.25rem;
      }
      .presets .on {
        border-radius: var(--jv-radius-md);
        box-shadow: 0 0 0 2px var(--jv-primary);
      }
      .swatch {
        display: inline-block;
        width: 12px;
        height: 12px;
        border-radius: 50%;
      }
      .fields {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(230px, 100%), 1fr));
        gap: 1rem;
        align-items: end;
      }
      .color {
        display: flex;
        align-items: flex-end;
        gap: 0.5rem;
      }
      .color jv-input {
        flex: 1;
        min-width: 0;
      }
      input[type='color'] {
        flex: none;
        width: 42px;
        height: 40px;
        padding: 3px;
        background: var(--jv-surface);
        border: 1px solid var(--jv-border-strong);
        border-radius: var(--jv-radius-md);
        cursor: pointer;
      }
      input[type='color']:focus-visible {
        outline: none;
        border-color: var(--jv-primary);
        box-shadow: var(--jv-shadow-focus);
      }
      .preview {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
        gap: 1.5rem;
      }
      .col {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        min-width: 0;
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
      }
      pre {
        margin: 0;
        padding: 1rem;
        overflow-x: auto;
        background: #0f172a;
        color: #e2e8f0;
        border-radius: var(--jv-radius-md);
        font-family: var(--jv-font-mono);
        font-size: 0.8125rem;
        line-height: 1.55;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('docs-theme', this.refresh);
    this.refresh();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('docs-theme', this.refresh);
  }

  private refresh = () => {
    this.theme = docsTheme();
  };

  private change(part: Partial<DocsTheme>) {
    setDocsTheme({ ...this.theme, ...part });
  }

  private copy(code: string) {
    navigator.clipboard?.writeText(code);
    jvToast({ title: 'CSS copiado', message: 'Pégalo después de importar tokens.css.', variant: 'success', duration: 2500 });
  }

  private renderColor(key: 'primary' | 'secondary' | 'primaryDark', label: string, shown: string) {
    const typed = (e: CustomEvent<{ value: string }>) => {
      const text = e.detail.value.trim();
      const color = parseHex(text);
      if (color || (key === 'primaryDark' && !text)) {
        this.change({ [key]: color });
        return;
      }
      (e.target as HTMLElement & { value: string }).value = this.theme[key];
      jvToast({ title: 'Ese color no vale', message: 'Escríbelo así: #0f766e', variant: 'warning', duration: 2500 });
    };
    return html`<div class="color">
      <input
        type="color"
        aria-label=${`Elegir: ${label}`}
        .value=${shown}
        @input=${(e: Event) => this.change({ [key]: (e.target as HTMLInputElement).value })}
      />
      <jv-input label=${label} placeholder="Automático" .value=${this.theme[key]} @jv-change=${typed}></jv-input>
    </div>`;
  }

  render() {
    const t = this.theme;
    const code = themeCss(t);
    const night = t.primaryDark || (t.primary === DEFAULT_THEME.primary ? '#4f46e5' : darkTone(t.primary));
    return html`
      <div>
        <h2>Tema</h2>
        <p>Elige los colores de tu marca: se aplican a toda esta web. Cuando te guste, copia el CSS.</p>
      </div>

      <jv-card title="Colores y bordes">
        <jv-button slot="header-actions" size="sm" variant="ghost" ?disabled=${!code} @jv-click=${() => setDocsTheme({ ...DEFAULT_THEME })}
          >Restablecer</jv-button
        >
        <div class="presets">
          ${PRESETS.map(
            ({ name, primary, secondary }) => html`<jv-button
              size="sm"
              variant="neutral"
              class=${primary === t.primary && secondary === t.secondary ? 'on' : ''}
              @jv-click=${() => this.change({ primary, secondary, primaryDark: '' })}
              ><span slot="prefix" class="swatch" style="background:${primary}"></span>${name}</jv-button
            >`
          )}
        </div>
        <div class="fields">
          ${this.renderColor('primary', 'Principal', t.primary)} ${this.renderColor('secondary', 'Secundario', t.secondary)}
          ${this.renderColor('primaryDark', 'Principal en modo oscuro', night)}
          <jv-select
            label="Bordes"
            .options=${RADII}
            .value=${String(t.radius)}
            @jv-change=${(e: CustomEvent<{ value: string }>) => this.change({ radius: Number(e.detail.value) })}
          ></jv-select>
          <jv-switch
            label="Principal también en los gráficos"
            .checked=${t.charts}
            @jv-change=${(e: CustomEvent<{ checked: boolean }>) => this.change({ charts: e.detail.checked })}
          ></jv-switch>
        </div>
      </jv-card>

      <jv-card title="Así queda" subtitle="Cambia entre claro y oscuro con el botón de arriba">
        <div class="preview">
          <div class="col">
            <div class="row">
              <jv-button variant="primary">Guardar</jv-button>
              <jv-button variant="secondary">Duplicar</jv-button>
              <jv-button variant="outline">Cancelar</jv-button>
            </div>
            <div class="row">
              <jv-badge variant="primary">Nuevo</jv-badge>
              <jv-badge variant="secondary">Equipo</jv-badge>
              <jv-badge variant="success">Activo</jv-badge>
              <jv-badge variant="danger">Vencido</jv-badge>
            </div>
            <jv-input label="Cliente" value="Nortia"></jv-input>
            <jv-slider label="Presupuesto" .value=${60}></jv-slider>
            <div class="row" style="gap:1.25rem">
              <jv-switch label="Avisos" checked></jv-switch>
              <jv-checkbox label="Urgente" checked></jv-checkbox>
            </div>
            <jv-tabs value="a">
              <jv-tab slot="tab" name="a">Resumen</jv-tab>
              <jv-tab slot="tab" name="b">Actividad</jv-tab>
              <jv-tab-panel name="a"><p>La pestaña activa usa el color principal.</p></jv-tab-panel>
              <jv-tab-panel name="b"><p>Sin actividad.</p></jv-tab-panel>
            </jv-tabs>
          </div>
          <div class="col">
            <jv-card title="Plan Equipo" subtitle="Elegido" icon="users" selectable selected>Una tarjeta seleccionada.</jv-card>
            <jv-chart type="bar" height="220px" label="Ingresos y objetivo" .data=${CHART}></jv-chart>
          </div>
        </div>
      </jv-card>

      <jv-card title="CSS para tu proyecto" subtitle="Va después de importar tokens.css">
        ${code
          ? html`<jv-button slot="header-actions" size="sm" variant="outline" @jv-click=${() => this.copy(code)}>Copiar</jv-button>
              <pre><code>${code}</code></pre>`
          : html`<p>Es el tema por defecto: no hace falta nada. Elige un color y aquí saldrá el código.</p>`}
      </jv-card>

      ${code
        ? html`<p>
            Los tonos al pasar el ratón, los fondos suaves y el borde de enfoque salen solos de estos colores. Para cambiar también fondos,
            textos o estados, mira las variables en «Design Tokens».
          </p>`
        : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-docs-theme': JvDocsTheme;
  }
}
