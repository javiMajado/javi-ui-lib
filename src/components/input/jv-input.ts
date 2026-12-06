import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';

@customElement('jv-input')
export class JvInput extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  private readonly i18n = new I18nController(this);
  static formAssociated = true;

  private internals: ElementInternals | null = null;

  @property({ type: String }) label = '';
  @property({ type: String }) type: 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel' =
    'text';
  @property({ type: String }) value = '';
  @property({ type: String }) name = '';
  @property({ type: String }) placeholder = '';
  @property({ type: String }) hint = '';
  @property({ type: String }) error = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean }) clearable = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }

      label {
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--jv-ink, #0f172a);
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
      }

      .req {
        color: var(--jv-danger, #dc2626);
      }

      .control {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      .control.size-sm {
        min-height: 34px;
        padding: 0 0.625rem;
        font-size: 0.8125rem;
      }

      .control.size-md {
        min-height: 40px;
        padding: 0 0.75rem;
        font-size: 0.875rem;
      }

      .control.size-lg {
        min-height: 46px;
        padding: 0 0.875rem;
        font-size: 0.95rem;
      }

      .control:focus-within:not(.disabled) {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .control.has-error {
        border-color: var(--jv-danger, #dc2626);
      }

      .control.disabled {
        opacity: 0.6;
        background: var(--jv-surface-alt, #f1f5f9);
        cursor: not-allowed;
      }

      input {
        flex: 1;
        min-width: 0;
        border: none;
        background: transparent;
        color: var(--jv-ink, #0f172a);
        font-family: inherit;
        font-size: inherit;
        font-weight: 400;
        outline: none;
        padding: 0.4rem 0;
      }

      input::placeholder {
        color: var(--jv-ink-subtle, #64748b);
      }

      input:disabled {
        cursor: not-allowed;
      }

      .clear-btn {
        appearance: none;
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink-muted, #475569);
        border: 1px solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-sm, 6px);
        width: 20px;
        height: 20px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.68rem;
        font-weight: 600;
        cursor: pointer;
        padding: 0;
      }

      .hint {
        font-size: 0.75rem;
        color: var(--jv-ink-muted, #475569);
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
    if (changed.has('value')) {
      this.internals?.setFormValue(this.value);
    }
  }

  private handleInput(e: Event) {
    const target = e.target as HTMLInputElement;
    this.value = target.value;
    this.internals?.setFormValue(this.value);
    emitEvent(this, 'jv-input', { value: this.value });
  }

  private handleChange(e: Event) {
    const target = e.target as HTMLInputElement;
    this.value = target.value;
    this.internals?.setFormValue(this.value);
    emitEvent(this, 'jv-change', { value: this.value });
  }

  private handleClear() {
    this.value = '';
    this.internals?.setFormValue('');
    emitEvent(this, 'jv-input', { value: '' });
    emitEvent(this, 'jv-change', { value: '' });
  }

  render() {
    const hasError = Boolean(this.error);
    return html`
      <div class="field">
        ${this.label
          ? html`<label for="input"
              >${this.label}${this.required ? html`<span class="req">*</span>` : nothing}</label
            >`
          : nothing}
        <div
          class="control size-${this.size} ${hasError ? 'has-error' : ''} ${this.disabled
            ? 'disabled'
            : ''}"
        >
          <slot name="prefix"></slot>
          <input
            id="input"
            .type=${this.type}
            .value=${this.value}
            name=${this.name}
            placeholder=${this.placeholder}
            ?disabled=${this.disabled}
            ?readonly=${this.readonly}
            ?required=${this.required}
            aria-invalid=${hasError ? 'true' : 'false'}
            @input=${this.handleInput}
            @change=${this.handleChange}
          />
          ${this.clearable && this.value && !this.disabled && !this.readonly
            ? html`<button
                type="button"
                class="clear-btn"
                aria-label=${this.i18n.t.common.clear}
                @click=${this.handleClear}
              ><jv-icon name="x" size="sm"></jv-icon></button>`
            : nothing}
          <slot name="suffix"></slot>
        </div>
        ${hasError
          ? html`<span class="error-msg" role="alert">${this.error}</span>`
          : this.hint
            ? html`<span class="hint">${this.hint}</span>`
            : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-input': JvInput;
  }
}
