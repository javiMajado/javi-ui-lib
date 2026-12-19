import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';

/**
 * Barra de herramientas: acciones y filtros encima de una tabla, un formulario o un editor.
 *
 * Tres zonas: el contenido normal va a la izquierda, `center` al centro y `end` a la derecha.
 * En pantallas estrechas las zonas pasan a la línea siguiente en vez de apretarse.
 */
@customElement('jv-toolbar')
export class JvToolbar extends LitElement {
  /** `surface`: con fondo y borde. `plain`: sin ellos, para ir dentro de una tarjeta o panel. */
  @property({ type: String, reflect: true }) variant: 'surface' | 'plain' = 'surface';
  /** Se queda pegada arriba al hacer scroll. */
  @property({ type: Boolean, reflect: true }) sticky = false;
  /** Nombre del grupo para lectores de pantalla, como «Acciones de pedidos». */
  @property({ type: String }) label = '';

  @state() private hasCenter = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      :host([sticky]) {
        position: sticky;
        top: 0;
        z-index: 2;
      }

      .bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem 0.75rem;
        min-height: 52px;
        padding: 0.5rem 0.75rem;
      }

      :host([variant='surface']) .bar {
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      :host([variant='plain']) .bar {
        padding-inline: 0;
      }

      .zone {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
      }

      .start {
        flex: 1 1 auto;
      }

      .center {
        flex: 1 1 auto;
        justify-content: center;
      }

      .end {
        flex: 0 0 auto;
        max-width: 100%;
        margin-left: auto;
        justify-content: flex-end;
      }

      .center[hidden] {
        display: none;
      }
    `,
  ];

  private handleCenterChange(e: Event) {
    this.hasCenter = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  }

  render() {
    return html`
      <div class="bar" role=${this.label ? 'group' : nothing} aria-label=${this.label || nothing}>
        <div class="zone start"><slot></slot></div>
        <div class="zone center" ?hidden=${!this.hasCenter}><slot name="center" @slotchange=${this.handleCenterChange}></slot></div>
        <div class="zone end"><slot name="end"></slot></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-toolbar': JvToolbar;
  }
}
