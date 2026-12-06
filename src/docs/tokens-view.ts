import { LitElement, css, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { baseStyles } from '../styles/shared.js';
import { jvToast } from '../components/alert/jv-alert.js';

interface TokenSwatch {
  name: string;
  cssVar: string;
  desc: string;
}

const COLOR_TOKENS: TokenSwatch[] = [
  { name: 'Primary', cssVar: '--jv-primary', desc: 'Acciones principales y estados activos' },
  { name: 'Secondary', cssVar: '--jv-secondary', desc: 'Acciones secundarias (Teal)' },
  { name: 'Accent', cssVar: '--jv-accent', desc: 'Enlaces y énfasis' },
  { name: 'Background', cssVar: '--jv-bg', desc: 'Fondo general de aplicación' },
  { name: 'Surface', cssVar: '--jv-surface', desc: 'Tarjetas, modales e inputs' },
  { name: 'Surface Alt', cssVar: '--jv-surface-alt', desc: 'Cabeceras de tabla y fondos suaves' },
  { name: 'Success', cssVar: '--jv-success', desc: 'Confirmaciones y estados activos' },
  { name: 'Warning', cssVar: '--jv-warning', desc: 'Alertas de precaución' },
  { name: 'Danger', cssVar: '--jv-danger', desc: 'Errores y acciones destructivas' },
  { name: 'Info', cssVar: '--jv-info', desc: 'Mensajes informativos' },
];

@customElement('jv-docs-tokens')
export class JvDocsTokens extends LitElement {
  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .hero {
        padding: 1.5rem;
        background: var(--jv-surface);
        border: 1px solid var(--jv-border-color);
        border-radius: var(--jv-radius-lg);
        box-shadow: var(--jv-shadow-sm);
      }

      h2 {
        margin: 0 0 0.4rem;
        font-size: 1.35rem;
        font-weight: 700;
        letter-spacing: -0.02em;
      }

      .lead {
        margin: 0;
        color: var(--jv-ink-muted);
        font-size: 0.9375rem;
      }

      .swatch-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
        gap: 0.875rem;
      }

      .swatch {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem;
        background: var(--jv-surface);
        border: 1px solid var(--jv-border-color);
        border-radius: var(--jv-radius-md);
        cursor: pointer;
        text-align: left;
        font-family: inherit;
        color: inherit;
        transition: border-color var(--jv-transition-fast);
      }

      .swatch:hover {
        border-color: var(--jv-primary);
      }

      .color-box {
        width: 38px;
        height: 38px;
        border-radius: var(--jv-radius-sm);
        border: 1px solid var(--jv-border-strong);
        flex-shrink: 0;
      }

      .token-name {
        font-weight: 600;
        font-size: 0.875rem;
        display: block;
      }

      .token-var {
        font-family: var(--jv-font-mono);
        font-size: 0.74rem;
        color: var(--jv-ink-muted);
      }

      .elev-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 1rem;
      }

      .elev-card {
        padding: 1.25rem;
        background: var(--jv-surface);
        border: 1px solid var(--jv-border-color);
        border-radius: var(--jv-radius-md);
        text-align: center;
        font-size: 0.85rem;
        font-weight: 600;
      }
    `,
  ];

  private copyVar(cssVar: string) {
    const val = `var(${cssVar})`;
    navigator.clipboard?.writeText(val);
    jvToast({ title: 'Token copiado', message: val, variant: 'info', duration: 2000 });
  }

  render() {
    return html`
      <div class="hero">
        <h2>Design Tokens — Corporate B2B SaaS</h2>
        <p class="lead">
          Haz clic en cualquier token para copiar su variable CSS. Cambia entre Modo Claro y Oscuro en la barra superior para ver los valores adaptativos.
        </p>
      </div>

      <jv-card title="Paleta de Colores" subtitle="Variables CSS semánticas">
        <div class="swatch-grid">
          ${COLOR_TOKENS.map(
            (t) => html`
              <button type="button" class="swatch" @click=${() => this.copyVar(t.cssVar)} title=${t.desc}>
                <span class="color-box" style="background: var(${t.cssVar})"></span>
                <span>
                  <span class="token-name">${t.name}</span>
                  <span class="token-var">${t.cssVar}</span>
                </span>
              </button>
            `
          )}
        </div>
      </jv-card>

      <jv-card title="Elevación y Radios" subtitle="Sombras multicapa discretas y curvaturas">
        <div class="elev-grid">
          <div class="elev-card" style="box-shadow: var(--jv-shadow-sm); border-radius: var(--jv-radius-sm);">
            --jv-shadow-sm<br /><small style="color:var(--jv-ink-muted)">radius-sm (6px)</small>
          </div>
          <div class="elev-card" style="box-shadow: var(--jv-shadow-md); border-radius: var(--jv-radius-md);">
            --jv-shadow-md<br /><small style="color:var(--jv-ink-muted)">radius-md (8px)</small>
          </div>
          <div class="elev-card" style="box-shadow: var(--jv-shadow-lg); border-radius: var(--jv-radius-lg);">
            --jv-shadow-lg<br /><small style="color:var(--jv-ink-muted)">radius-lg (12px)</small>
          </div>
        </div>
      </jv-card>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-docs-tokens': JvDocsTokens;
  }
}
