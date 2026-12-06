import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';

@customElement('jv-divider')
export class JvDivider extends LitElement {
  @property({ type: String, reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';
  @property({ type: String, reflect: true }) variant: 'solid' | 'dashed' = 'solid';
  @property({ type: String }) label = '';

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      :host([orientation='vertical']) {
        display: inline-block;
        align-self: stretch;
      }

      .horizontal {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        width: 100%;
        margin: 0.75rem 0;
      }

      .line {
        flex: 1;
        height: 0;
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .line.dashed {
        border-top-style: dashed;
      }

      .label {
        font-size: 0.72rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--jv-ink-muted, #475569);
        padding: 0.15rem 0.5rem;
      }

      .vertical {
        width: 0;
        height: 100%;
        min-height: 20px;
        margin: 0 0.5rem;
        border-left: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .vertical.dashed {
        border-left-style: dashed;
      }
    `,
  ];

  render() {
    if (this.orientation === 'vertical') {
      return html`<div class="vertical ${this.variant}" role="separator" aria-orientation="vertical"></div>`;
    }

    return html`
      <div class="horizontal" role="separator" aria-orientation="horizontal">
        <span class="line ${this.variant}"></span>
        ${this.label ? html`<span class="label">${this.label}</span><span class="line ${this.variant}"></span>` : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-divider': JvDivider;
  }
}
