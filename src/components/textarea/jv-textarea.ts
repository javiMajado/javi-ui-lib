import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';

@customElement('jv-textarea')
export class JvTextarea extends LitElement {
  static formAssociated = true;

  private internals: ElementInternals | null = null;

  @property({ type: String }) label = '';
  @property({ type: String }) value = '';
  @property({ type: String }) name = '';
  @property({ type: String }) placeholder = '';
  @property({ type: Number }) rows = 4;
  @property({ type: String }) hint = '';
  @property({ type: String }) error = '';
  @property({ type: String }) resize: 'vertical' | 'none' | 'both' = 'vertical';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean, reflect: true }) required = false;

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
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
      }

      .req {
        color: var(--jv-danger, #dc2626);
      }

      textarea {
        width: 100%;
        padding: 0.625rem 0.75rem;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 400;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        outline: none;
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      textarea::placeholder {
        color: var(--jv-ink-subtle, #64748b);
      }

      textarea:focus:not(:disabled) {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      textarea.has-error {
        border-color: var(--jv-danger, #dc2626);
      }

      textarea:disabled {
        opacity: 0.6;
        background: var(--jv-surface-alt, #f1f5f9);
        cursor: not-allowed;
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
    const target = e.target as HTMLTextAreaElement;
    this.value = target.value;
    this.internals?.setFormValue(this.value);
    emitEvent(this, 'jv-input', { value: this.value });
  }

  private handleChange(e: Event) {
    const target = e.target as HTMLTextAreaElement;
    this.value = target.value;
    this.internals?.setFormValue(this.value);
    emitEvent(this, 'jv-change', { value: this.value });
  }

  render() {
    const hasError = Boolean(this.error);
    return html`
      <div class="field">
        ${this.label
          ? html`<label for="textarea"
              >${this.label}${this.required ? html`<span class="req">*</span>` : nothing}</label
            >`
          : nothing}
        <textarea
          id="textarea"
          class=${hasError ? 'has-error' : ''}
          style="resize: ${this.resize}"
          .value=${this.value}
          rows=${this.rows}
          name=${this.name}
          placeholder=${this.placeholder}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          ?required=${this.required}
          aria-invalid=${hasError ? 'true' : 'false'}
          @input=${this.handleInput}
          @change=${this.handleChange}
        ></textarea>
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
    'jv-textarea': JvTextarea;
  }
}
