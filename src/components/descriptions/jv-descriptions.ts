import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { hasContent } from '../../utils/slots.js';
import '../icon/jv-icon.js';

/** Un dato de `jv-descriptions`: la etiqueta y, como contenido, el valor. Vacío se muestra «—». */
@customElement('jv-description')
export class JvDescription extends LitElement {
  @property({ type: String }) label = '';
  @property({ type: String }) icon = '';
  /** Ocupa toda la fila, para textos largos. */
  @property({ type: Boolean, reflect: true }) full = false;

  @state() private filled = true;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }

      :host([full]) {
        grid-column: 1 / -1;
      }

      dl {
        display: var(--jv-description-display, block);
        grid-template-columns: minmax(6rem, 10rem) minmax(0, 1fr);
        gap: 0.25rem 1rem;
        margin: 0;
      }

      dt {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        font-size: 0.8125rem;
        line-height: 1.5;
        color: var(--jv-ink-muted, #475569);
      }

      dd {
        margin: 0;
        font-size: 0.9375rem;
        font-weight: 500;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .none {
        color: var(--jv-ink-subtle, #64748b);
      }
    `,
  ];

  render() {
    return html`<dl>
      <dt>${this.icon ? html`<jv-icon name=${this.icon} size="14"></jv-icon>` : nothing}${this.label}</dt>
      <dd>
        <slot @slotchange=${(e: Event) => (this.filled = hasContent(e))}></slot>${this.filled
          ? nothing
          : html`<span class="none">—</span>`}
      </dd>
    </dl>`;
  }

  protected firstUpdated(): void {
    // Sin ningún contenido, el slot no llega a avisar.
    this.filled = Boolean(this.textContent?.trim() || this.childElementCount);
  }
}

/**
 * Ficha de datos: pares de etiqueta y valor para las pantallas de detalle.
 *
 *   <jv-descriptions columns="3">
 *     <jv-description label="Cliente">Iberia Tech</jv-description>
 *     <jv-description label="Estado"><jv-badge variant="success">Activo</jv-badge></jv-description>
 *     <jv-description label="Notas" full>Prefiere que le llamen por la mañana.</jv-description>
 *   </jv-descriptions>
 *
 * Reduce las columnas si no caben. No pinta fondo: ponla dentro de un `jv-card` o un `jv-panel`.
 */
@customElement('jv-descriptions')
export class JvDescriptions extends LitElement {
  /** Columnas como máximo. */
  @property({ type: Number }) columns = 2;
  /** `horizontal` pone la etiqueta a la izquierda del valor. */
  @property({ type: String, reflect: true }) layout: 'vertical' | 'horizontal' = 'vertical';
  /** Línea de separación entre los datos. */
  @property({ type: Boolean, reflect: true }) divided = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }

      .grid {
        display: grid;
        gap: 1rem 1.5rem;
      }

      :host([layout='horizontal']) .grid {
        row-gap: 0.625rem;
      }

      :host([divided]) .grid {
        row-gap: 0;
      }

      :host([divided]) ::slotted(jv-description) {
        padding: 0.625rem 0;
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      @container (min-width: 420px) {
        :host([layout='horizontal']) ::slotted(jv-description) {
          --jv-description-display: grid;
        }
      }
    `,
  ];

  render() {
    const columns = Math.max(1, Math.floor(this.columns) || 1);
    const least = this.layout === 'horizontal' ? '18rem' : '10rem';
    // Tantas columnas como se piden, o menos si alguna bajaría del ancho mínimo.
    const width = `min(100%, max(${least}, (100% - ${columns - 1} * 1.5rem) / ${columns}))`;
    return html`<div class="grid" style="grid-template-columns:repeat(auto-fill, minmax(${width}, 1fr))">
      <slot></slot>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-descriptions': JvDescriptions;
    'jv-description': JvDescription;
  }
}
