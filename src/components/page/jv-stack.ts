import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * Apila sus hijos en vertical con la separación de la página (`--jv-page-gap`). Úsalo como raíz del
 * contenido de cada sección cuando ese contenido sea un componente tuyo: así todas las secciones
 * respiran igual, las monte quien las monte.
 */
@customElement('jv-stack')
export class JvStack extends LitElement {
  /** Separación: `page` (la de la página), o más pequeña o más grande. */
  @property({ type: String, reflect: true }) gap: 'sm' | 'md' | 'page' | 'lg' = 'page';

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--jv-page-gap, 1.25rem);
      min-width: 0;
    }

    :host([gap='sm']) {
      gap: 0.5rem;
    }

    :host([gap='md']) {
      gap: 1rem;
    }

    :host([gap='lg']) {
      gap: 2rem;
    }
  `;

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-stack': JvStack;
  }
}
