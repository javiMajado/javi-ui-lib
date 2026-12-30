import { LitElement, css, html, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../styles/shared.js';
import { jvToast } from '../components/alert/jv-alert.js';
import { TEMPLATE_CODE, templatesDemo, type BrandState } from './page-templates.js';
import type { JvContextChangeDetail } from '../components/context-switcher/jv-context-switcher.js';

const CODE_TABS: Array<{ id: keyof typeof TEMPLATE_CODE; label: string; hint: string }> = [
  { id: 'shell', label: 'Estructura de app', hint: 'El menú lateral plegable y la barra superior, una sola vez en el componente raíz.' },
  { id: 'page', label: 'Página y rutas', hint: 'La estructura que comparten todas las páginas, con una ruta por sección.' },
  { id: 'list', label: 'Listado con filtros', hint: 'Barra de herramientas con búsqueda y filtros, y la tabla debajo.' },
  { id: 'settings', label: 'Formulario de ajustes', hint: 'Bloques con su explicación a la izquierda y la barra de guardar fija abajo.' },
  { id: 'summary', label: 'Panel de resumen', hint: 'KPIs en una fila y gráficos o tarjetas debajo.' },
];

const SECTION_CODE: Record<string, keyof typeof TEMPLATE_CODE> = { resumen: 'summary', listado: 'list', ajustes: 'settings' };

/** Plantillas de página: la forma común de todas las pantallas del equipo. */
@customElement('jv-docs-templates')
export class JvDocsTemplates extends LitElement {
  /** Pestaña de la demo; el código muestra la plantilla de esa pestaña. */
  @property() section = 'resumen';
  @state() private code: keyof typeof TEMPLATE_CODE = 'page';
  @state() private brand = 'iberia';
  @state() private recent: string[] = ['iberia', 'nova', 'olivo'];
  @state() private favorites: string[] = ['jara', 'zeta'];

  private get brandState(): BrandState {
    return {
      value: this.brand,
      recent: this.recent,
      favorites: this.favorites,
      onChange: (detail: JvContextChangeDetail) => {
        this.brand = detail.value;
        // Las dos instancias (barra abierta y contraída) comparten recientes: se llevan aquí.
        this.recent = [detail.value, ...this.recent.filter((id) => id !== detail.value)];
        jvToast({ title: 'Marca cambiada', message: `Ahora trabajas en ${detail.item.label}.`, variant: 'info', duration: 2000 });
      },
      onFavorites: (favorites: string[]) => (this.favorites = favorites),
    };
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has('section')) this.code = SECTION_CODE[this.section] ?? 'page';
  }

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
        letter-spacing: -0.02em;
      }

      .lead {
        margin: 0;
        color: var(--jv-ink-muted);
        line-height: 1.55;
      }

      .rules {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 1rem;
        margin: 0;
        padding: 0;
        list-style: none;
        counter-reset: rule;
      }

      .rules li {
        counter-increment: rule;
        padding: 1rem 1.1rem;
        background: var(--jv-surface);
        border: 1px solid var(--jv-border-color);
        border-radius: var(--jv-radius-md);
        font-size: 0.9rem;
        line-height: 1.5;
        color: var(--jv-ink-muted);
      }

      .rules li::before {
        content: counter(rule, decimal-leading-zero);
        display: block;
        margin-bottom: 0.35rem;
        font-family: var(--jv-font-mono);
        font-size: 0.72rem;
        letter-spacing: 0.14em;
        color: var(--jv-primary-text);
      }

      .rules strong {
        color: var(--jv-ink);
      }

      code {
        font-family: var(--jv-font-mono);
        font-size: 0.85em;
      }

      .demo {
        border: 1px solid var(--jv-border-color);
        border-radius: var(--jv-radius-md);
        overflow: hidden;
      }

      .code-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .hint {
        margin: 0.75rem 0 0;
        font-size: 0.875rem;
        color: var(--jv-ink-muted);
      }

      pre {
        background: #0f172a;
        color: #e2e8f0;
        padding: 1rem;
        border-radius: var(--jv-radius-md);
        font-family: var(--jv-font-mono);
        font-size: 0.8125rem;
        line-height: 1.55;
        overflow-x: auto;
        margin: 0.75rem 0 0;
      }
    `,
  ];

  private copy() {
    navigator.clipboard?.writeText(TEMPLATE_CODE[this.code]);
    jvToast({ title: 'Código copiado', message: 'Plantilla lista para pegar.', variant: 'success', duration: 2000 });
  }

  render() {
    const current = CODE_TABS.find((t) => t.id === this.code)!;
    return html`
      <div>
        <h2>Dashboards: el formato de todas las páginas</h2>
        <p class="lead">
          Todas las pantallas tienen la misma forma, las haga quien las haga. Cabecera, pestañas, separaciones y barra
          de guardar salen de los componentes: no hay que decidirlas en cada página.
        </p>
      </div>

      <ol class="rules">
        <li>
          <strong>Cada pantalla es una <code>jv-page</code></strong> dentro de <code>jv-app-shell</code>: migas de pan
          o «Volver», título y una línea que explica para qué sirve.
        </li>
        <li>
          <strong>Cada herramienta es una <code>jv-page-section</code></strong> y tiene su ruta
          (<code>/usuarios/ajustes</code>). Las pestañas salen solas y se quedan arriba al bajar.
        </li>
        <li>
          <strong>El contenido usa una de las tres plantillas</strong>, envuelto en <code>jv-stack</code>: listado con
          filtros, formulario de ajustes o panel de resumen.
        </li>
      </ol>

      <jv-card title="Así se ve" subtitle="Una página de ejemplo con las tres plantillas, una en cada pestaña. Es interactiva." padding="none">
        <div class="demo">${templatesDemo(this.section, (name) => (this.section = name), this.brandState)}</div>
      </jv-card>

      <jv-card title="Código" subtitle="Angular, listo para copiar">
        <div class="code-head">
          <jv-segmented
            size="sm"
            value=${this.code}
            .options=${CODE_TABS.map((t) => ({ label: t.label, value: t.id }))}
            @jv-change=${(e: CustomEvent<{ value: keyof typeof TEMPLATE_CODE }>) => (this.code = e.detail.value)}
          ></jv-segmented>
          <jv-button size="sm" variant="outline" @jv-click=${this.copy}>Copiar</jv-button>
        </div>
        <p class="hint">${current.hint}</p>
        <pre><code>${TEMPLATE_CODE[this.code]}</code></pre>
      </jv-card>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-docs-templates': JvDocsTemplates;
  }
}
