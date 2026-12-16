import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { hasContent } from '../../utils/slots.js';
import '../icon/jv-icon.js';

/**
 * Estado vacío: qué falta y qué se puede hacer.
 *
 *   <jv-empty icon="users" title="Aún no hay clientes" description="Crea el primero para empezar.">
 *     <jv-button slot="actions">Nuevo cliente</jv-button>
 *   </jv-empty>
 */
@customElement('jv-empty')
export class JvEmpty extends LitElement {
  @property({ type: String }) title = '';
  @property({ type: String }) description = '';
  @property({ type: String }) icon = 'inbox';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' = 'md';
  /** Marco discontinuo, para zonas vacías dentro de una página. */
  @property({ type: Boolean, reflect: true }) bordered = false;

  @state() private hasActions = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.375rem;
        padding: 2.5rem 1.5rem;
        text-align: center;
      }

      .size-sm {
        padding: 1.25rem 1rem;
      }

      :host([bordered]) .empty {
        border: 1px dashed var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-lg, 12px);
      }

      .icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 52px;
        height: 52px;
        margin-bottom: 0.5rem;
        border-radius: 50%;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .size-sm .icon {
        width: 40px;
        height: 40px;
        margin-bottom: 0.25rem;
      }

      .title {
        margin: 0;
        font-size: 0.9375rem;
        font-weight: 600;
        color: var(--jv-ink, #0f172a);
      }

      .description {
        max-width: 26rem;
        font-size: 0.875rem;
        line-height: 1.5;
        color: var(--jv-ink-muted, #475569);
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.5rem;
        margin-top: 0.875rem;
      }
    `,
  ];

  render() {
    return html`
      <div class="empty size-${this.size}" title="">
        ${this.icon
          ? html`<span class="icon"><jv-icon name=${this.icon} size=${this.size === 'sm' ? 'md' : 'lg'}></jv-icon></span>`
          : nothing}
        ${this.title ? html`<p class="title">${this.title}</p>` : nothing}
        <div class="description">${this.description}<slot></slot></div>
        <div class="actions" ?hidden=${!this.hasActions}>
          <slot name="actions" @slotchange=${(e: Event) => (this.hasActions = hasContent(e))}></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-empty': JvEmpty;
  }
}
