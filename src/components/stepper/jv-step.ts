import { LitElement, css, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

const OBSERVED = ['value', 'label', 'description', 'icon', 'disabled', 'error', 'optional'] as const;

/**
 * Un paso de <jv-stepper>. Su contenido (slot por defecto) solo se muestra cuando es el paso activo.
 */
@customElement('jv-step')
export class JvStep extends LitElement {
  /** Identificador del paso. Si se omite, el stepper usa su posición (1, 2, 3…). */
  @property({ type: String, reflect: true }) value = '';
  @property({ type: String }) label = '';
  @property({ type: String }) description = '';
  /** Icono del marcador (nombre de jv-icon). Si se omite, se muestra el número. */
  @property({ type: String }) icon = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: Boolean, reflect: true }) optional = false;
  /** Lo gestiona el stepper. */
  @property({ type: Boolean, reflect: true }) active = false;

  static styles = css`
    :host {
      display: block;
    }
    :host(:not([active])) {
      display: none;
    }
  `;

  protected updated(changed: PropertyValues<this>): void {
    if (OBSERVED.some((k) => changed.has(k))) {
      this.dispatchEvent(new CustomEvent('jv-step-update', { bubbles: true }));
    }
  }

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-step': JvStep;
  }
}
