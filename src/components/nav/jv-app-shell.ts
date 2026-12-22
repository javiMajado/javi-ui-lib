import { LitElement, css, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import './jv-sidebar.js';
import './jv-topbar.js';

/**
 * Esqueleto de aplicación: barra lateral, barra superior y contenido con su propio scroll.
 * Conecta las dos barras: en pantallas pequeñas, el botón de menú abre la lateral.
 *
 *   <jv-app-shell>
 *     <jv-sidebar slot="sidebar">…</jv-sidebar>
 *     <jv-topbar slot="topbar">…</jv-topbar>
 *     Contenido de la página
 *   </jv-app-shell>
 *
 * Ocupa toda la ventana; `--jv-shell-height` cambia su altura y `--jv-shell-padding`, el margen interior.
 */
@customElement('jv-app-shell')
export class JvAppShell extends LitElement {
  private readonly i18n = new I18nController(this);

  static styles = [
    baseStyles,
    css`
      :host {
        position: relative;
        display: flex;
        height: var(--jv-shell-height, 100dvh);
        overflow: hidden;
        background: var(--jv-bg, #f8fafc);
      }

      .sidebar {
        flex-shrink: 0;
        height: 100%;
      }

      .column {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }

      main {
        flex: 1;
        min-height: 0;
        padding: var(--jv-shell-padding, 1.5rem);
        overflow: auto;
        /* Las pestañas y la barra fija de jv-page se pegan al borde, por encima del margen. */
        --jv-page-top-gap: var(--jv-shell-padding, 1.5rem);
        --jv-page-bottom-gap: var(--jv-shell-padding, 1.5rem);
      }

      main:focus {
        outline: none;
      }

      .skip {
        position: absolute;
        top: 0.5rem;
        left: 0.5rem;
        z-index: var(--jv-z-tooltip, 1400);
        padding: 0.5rem 0.875rem;
        font: inherit;
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--jv-on-primary, #ffffff);
        background: var(--jv-primary, #4338ca);
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        transform: translateY(-200%);
      }

      .skip:focus {
        transform: none;
      }
    `,
  ];

  constructor() {
    super();
    this.addEventListener('jv-menu-click', () => this.sidebar?.setOpen(true));
    this.addEventListener('jv-sidebar-toggle', this.sync);
  }

  private get sidebar() {
    return this.querySelector('jv-sidebar');
  }

  private sync = () => {
    const topbar = this.querySelector('jv-topbar');
    if (topbar) topbar.menu = Boolean(this.sidebar?.mobile);
  };

  render() {
    return html`
      <button type="button" class="skip" @click=${() => this.renderRoot.querySelector('main')!.focus()}>
        ${this.i18n.t.nav.skip}
      </button>
      <div class="sidebar"><slot name="sidebar" @slotchange=${this.sync}></slot></div>
      <div class="column">
        <slot name="topbar" @slotchange=${this.sync}></slot>
        <main tabindex="-1"><slot></slot></main>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-app-shell': JvAppShell;
  }
}
