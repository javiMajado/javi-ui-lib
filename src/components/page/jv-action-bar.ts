import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';

/**
 * Barra de acciones fija abajo mientras se ve su bloque: Guardar, Cancelar… Funciona dentro de
 * cualquier componente (por ejemplo, el de una sección), sin depender de dónde esté.
 * Los botones van a la derecha; el slot `start`, a la izquierda (un «Cambios sin guardar»).
 */
@customElement('jv-action-bar')
export class JvActionBar extends LitElement {
  /** Se queda pegada abajo al hacer scroll. Sin él, es una fila normal al final del bloque. */
  @property({ type: Boolean, reflect: true }) sticky = true;

  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem 1rem;
        padding: 0.875rem 0;
        background: var(--jv-bg, #f8fafc);
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      :host([sticky]) {
        position: sticky;
        bottom: calc(-1 * var(--jv-page-bottom-gap, 0px));
        z-index: 4;
      }

      .start {
        flex: 1 1 auto;
        min-width: 0;
        font-size: 0.85rem;
        color: var(--jv-ink-muted, #475569);
      }

      .end {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-left: auto;
      }
    `,
  ];

  render() {
    return html`<div class="start"><slot name="start"></slot></div>
      <div class="end"><slot></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-action-bar': JvActionBar;
  }
}
