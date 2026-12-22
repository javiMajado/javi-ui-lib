import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';

/**
 * Bloque de un formulario de ajustes: título y explicación a la izquierda, campos a la derecha.
 * Si no hay sitio (menos de ~640 px), la explicación pasa arriba. Varios seguidos dentro de una
 * `jv-page-section` mantienen la misma columna, así todos los formularios se ven igual.
 * Los botones Guardar / Cancelar van en el slot `footer` de la sección o de la página.
 */
@customElement('jv-form-section')
export class JvFormSection extends LitElement {
  @property({ type: String }) title = '';
  @property({ type: String }) description = '';
  /** `card`: los campos van en una tarjeta. `plain`: sin ella. */
  @property({ type: String, reflect: true }) variant: 'card' | 'plain' = 'card';

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }

      section {
        display: grid;
        grid-template-columns: var(--jv-form-section-intro, 16rem) minmax(0, 1fr);
        gap: 1rem 2rem;
        align-items: start;
      }

      h2 {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        letter-spacing: -0.01em;
        color: var(--jv-ink, #0f172a);
      }

      p {
        margin: 0.35rem 0 0;
        font-size: 0.85rem;
        line-height: 1.5;
        color: var(--jv-ink-muted, #475569);
      }

      .fields {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        min-width: 0;
      }

      :host([variant='card']) .fields {
        padding: 1.25rem;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      @container (max-width: 640px) {
        section {
          grid-template-columns: minmax(0, 1fr);
          gap: 0.75rem;
        }
      }
    `,
  ];

  render() {
    return html`<section aria-labelledby=${this.title ? 'title' : nothing}>
      <div class="intro">
        ${this.title ? html`<h2 id="title">${this.title}</h2>` : nothing}
        ${this.description ? html`<p>${this.description}</p>` : nothing}
        <slot name="intro"></slot>
      </div>
      <div class="fields"><slot></slot></div>
    </section>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-form-section': JvFormSection;
  }
}
