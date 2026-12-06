import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';

@customElement('jv-tooltip')
export class JvTooltip extends LitElement {
  @property({ type: String }) text = '';
  @property({ type: String, reflect: true }) placement: 'top' | 'bottom' | 'left' | 'right' = 'top';

  static styles = [
    baseStyles,
    css`
      :host {
        position: relative;
        display: inline-block;
      }

      .tip {
        position: absolute;
        z-index: var(--jv-z-tooltip, 1400);
        pointer-events: none;
        opacity: 0;
        visibility: hidden;
        white-space: nowrap;
        padding: 0.375rem 0.65rem;
        font-size: 0.75rem;
        font-weight: 500;
        background: var(--jv-ink, #0f172a);
        color: var(--jv-bg, #f8fafc);
        border-radius: var(--jv-radius-sm, 6px);
        box-shadow: var(--jv-shadow-md, 0 4px 12px rgba(15, 23, 42, 0.14));
        transition: opacity var(--jv-transition-fast, 140ms ease);
      }

      :host(:hover) .tip,
      :host(:focus-within) .tip {
        opacity: 1;
        visibility: visible;
      }

      .place-top {
        bottom: calc(100% + 8px);
        left: 50%;
        transform: translateX(-50%);
      }

      .place-bottom {
        top: calc(100% + 8px);
        left: 50%;
        transform: translateX(-50%);
      }

      .place-left {
        right: calc(100% + 8px);
        top: 50%;
        transform: translateY(-50%);
      }

      .place-right {
        left: calc(100% + 8px);
        top: 50%;
        transform: translateY(-50%);
      }
    `,
  ];

  render() {
    return html`
      <slot></slot>
      <span class="tip place-${this.placement}" role="tooltip">${this.text}</span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-tooltip': JvTooltip;
  }
}
