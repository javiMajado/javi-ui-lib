import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * Rejilla que reparte sus hijos en tantas columnas como quepan, cada una de `min` como mínimo:
 * KPIs, tarjetas, gráficos. Un hijo con `data-span="2"` o `"3"` ocupa más columnas cuando hay sitio
 * (desde unos 520 y 780 px de ancho); con `data-span="full"`, toda la fila.
 */
@customElement('jv-grid')
export class JvGrid extends LitElement {
  /** Ancho mínimo de cada columna. */
  @property({ type: String }) min = '240px';
  @property({ type: String, reflect: true }) gap: 'sm' | 'md' | 'lg' = 'md';

  static styles = css`
    :host {
      display: block;
      container-type: inline-size;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--min, 240px)), 1fr));
      gap: 1rem;
    }

    :host([gap='sm']) .grid {
      gap: 0.5rem;
    }

    :host([gap='lg']) .grid {
      gap: 1.5rem;
    }

    ::slotted([data-span='full']) {
      grid-column: 1 / -1;
    }

    @container (min-width: 520px) {
      ::slotted([data-span='2']) {
        grid-column: span 2;
      }
    }

    @container (min-width: 780px) {
      ::slotted([data-span='3']) {
        grid-column: span 3;
      }
    }
  `;

  render() {
    return html`<div class="grid" style="--min:${this.min}"><slot></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-grid': JvGrid;
  }
}
