import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';

@customElement('jv-checkbox')
export class JvCheckbox extends LitElement {
  static formAssociated = true;

  private internals: ElementInternals | null = null;

  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) indeterminate = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: String }) label = '';
  @property({ type: String }) name = '';
  @property({ type: String }) value = 'on';
  @property({ type: String }) error = '';

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      .wrapper {
        display: inline-flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      label {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        cursor: pointer;
        user-select: none;
        font-weight: 500;
        font-size: 0.875rem;
      }

      label.disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      input {
        position: absolute;
        opacity: 0;
        width: 0;
        height: 0;
      }

      .box {
        width: 18px;
        height: 18px;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--jv-surface, #ffffff);
        border: 1.5px solid var(--jv-border-strong, #cbd5e1);
        border-radius: 5px;
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        transition:
          background-color var(--jv-transition-fast, 140ms ease),
          border-color var(--jv-transition-fast, 140ms ease);
        font-weight: 700;
        font-size: 0.72rem;
        color: var(--jv-on-primary, #ffffff);
      }

      input:checked + .box,
      input:indeterminate + .box {
        background: var(--jv-primary, #4338ca);
        border-color: var(--jv-primary, #4338ca);
      }

      input:focus-visible + .box {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .error-msg {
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

  updated(changed: Map<string, unknown>) {
    if (changed.has('checked') || changed.has('value')) {
      this.internals?.setFormValue(this.checked ? this.value : null);
    }
  }

  private handleChange(e: Event) {
    const target = e.target as HTMLInputElement;
    this.checked = target.checked;
    this.indeterminate = false;
    this.internals?.setFormValue(this.checked ? this.value : null);
    emitEvent(this, 'jv-change', { checked: this.checked, value: this.value });
  }

  render() {
    return html`
      <div class="wrapper">
        <label class=${this.disabled ? 'disabled' : ''}>
          <input
            type="checkbox"
            name=${this.name}
            .checked=${this.checked}
            .indeterminate=${this.indeterminate}
            ?disabled=${this.disabled}
            @change=${this.handleChange}
          />
          <span class="box" aria-hidden="true">
            ${this.indeterminate
              ? html`<jv-icon name="minus" size="14" stroke-width="3"></jv-icon>`
              : this.checked
                ? html`<jv-icon name="check" size="14" stroke-width="3"></jv-icon>`
                : nothing}
          </span>
          <span>${this.label}<slot></slot></span>
        </label>
        ${this.error ? html`<span class="error-msg" role="alert">${this.error}</span>` : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-checkbox': JvCheckbox;
  }
}
