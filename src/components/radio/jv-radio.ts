import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';

@customElement('jv-radio')
export class JvRadio extends LitElement {
  @property({ type: String }) value = '';
  @property({ type: String }) label = '';
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      button {
        appearance: none;
        background: transparent;
        border: none;
        padding: 0;
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        cursor: pointer;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--jv-ink, #0f172a);
      }

      button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .circle {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--jv-surface, #ffffff);
        border: 1.5px solid var(--jv-border-strong, #cbd5e1);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: border-color var(--jv-transition-fast, 140ms ease);
      }

      :host([checked]) .circle {
        border-color: var(--jv-primary, #4338ca);
      }

      .dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--jv-primary, #4338ca);
        transform: scale(0);
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      :host([checked]) .dot {
        transform: scale(1);
      }
    `,
  ];

  private handleSelect() {
    if (this.disabled) return;
    emitEvent(this, 'jv-radio-select', { value: this.value });
  }

  render() {
    return html`
      <button
        type="button"
        role="radio"
        class="jv-focus-ring"
        aria-checked=${this.checked ? 'true' : 'false'}
        ?disabled=${this.disabled}
        @click=${this.handleSelect}
      >
        <span class="circle" aria-hidden="true">
          <span class="dot"></span>
        </span>
        <span>${this.label}<slot></slot></span>
      </button>
    `;
  }
}

@customElement('jv-radio-group')
export class JvRadioGroup extends LitElement {
  static formAssociated = true;

  private internals: ElementInternals | null = null;

  @property({ type: String }) label = '';
  @property({ type: String }) value = '';
  @property({ type: String }) name = '';
  @property({ type: String, reflect: true }) orientation: 'vertical' | 'horizontal' = 'vertical';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: String }) error = '';

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .group-label {
        font-size: 0.8125rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
        display: block;
      }

      .items {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .items.horizontal {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 1.125rem;
      }

      .error-msg {
        display: block;
        margin-top: 0.375rem;
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--jv-danger, #dc2626);
      }
    `,
  ];

  constructor() {
    super();
    if ('attachInternals' in this) {
      this.internals = this.attachInternals();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('jv-radio-select', this.handleRadioSelect as EventListener);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('jv-radio-select', this.handleRadioSelect as EventListener);
  }

  updated() {
    this.syncRadios();
    this.internals?.setFormValue(this.value || null);
  }

  private handleRadioSelect = (e: CustomEvent<{ value: string }>) => {
    e.stopPropagation();
    if (this.disabled) return;
    this.value = e.detail.value;
    this.syncRadios();
    this.internals?.setFormValue(this.value);
    emitEvent(this, 'jv-change', { value: this.value });
  };

  private syncRadios() {
    const radios = this.querySelectorAll('jv-radio');
    radios.forEach((radio) => {
      radio.checked = radio.value === this.value;
      if (this.disabled) {
        radio.disabled = true;
      }
    });
  }

  render() {
    return html`
      <div role="radiogroup" aria-label=${this.label || 'Opciones'}>
        ${this.label ? html`<span class="group-label">${this.label}</span>` : nothing}
        <div class="items ${this.orientation}">
          <slot @slotchange=${this.syncRadios}></slot>
        </div>
        ${this.error ? html`<span class="error-msg" role="alert">${this.error}</span>` : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-radio': JvRadio;
    'jv-radio-group': JvRadioGroup;
  }
}
