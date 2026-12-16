import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import '../icon/jv-icon.js';

/**
 * Barra superior: contenido a la izquierda (slot por defecto), en el centro (`center`) y a la
 * derecha (`end`). `menu` muestra el botón de menú, que emite `jv-menu-click`; dentro de
 * `jv-app-shell` aparece solo en pantallas pequeñas y abre la barra lateral.
 */
@customElement('jv-topbar')
export class JvTopbar extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ type: Boolean, reflect: true }) menu = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      header {
        display: flex;
        align-items: center;
        gap: 1rem;
        min-height: var(--jv-topbar-height, 56px);
        padding: 0.375rem 1.25rem;
        background: var(--jv-surface, #ffffff);
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .start,
      .center,
      .end {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-width: 0;
      }

      .start {
        flex: 1 1 0;
      }

      .end {
        flex-shrink: 0;
        justify-content: flex-end;
      }

      .menu {
        appearance: none;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        margin-left: -0.5rem;
        padding: 0;
        color: var(--jv-ink, #0f172a);
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .menu:hover {
        background: var(--jv-surface-alt, #f1f5f9);
      }
    `,
  ];

  render() {
    return html`<header>
      ${this.menu
        ? html`<button
            type="button"
            class="menu jv-focus-ring"
            aria-label=${this.i18n.t.nav.menu}
            aria-haspopup="dialog"
            @click=${() => emitEvent(this, 'jv-menu-click')}
          ><jv-icon name="menu" size="20"></jv-icon></button>`
        : nothing}
      <div class="start"><slot></slot></div>
      <div class="center"><slot name="center"></slot></div>
      <div class="end"><slot name="end"></slot></div>
    </header>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-topbar': JvTopbar;
  }
}
