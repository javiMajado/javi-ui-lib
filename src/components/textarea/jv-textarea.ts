import { css, html } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, nativeValidity } from '../../utils/form-control.js';

@customElement('jv-textarea')
export class JvTextarea extends JvFormControl {
  @property({ type: String }) value = '';
  @property({ type: String }) placeholder = '';
  @property({ type: Number }) rows = 4;
  @property({ type: String }) resize: 'vertical' | 'none' | 'both' = 'vertical';
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Number }) minlength?: number;
  @property({ type: Number }) maxlength?: number;

  @query('textarea') private textareaEl!: HTMLTextAreaElement | null;

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: block;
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

    `,
  ];

  protected formValue(): string {
    return this.value ?? '';
  }

  protected getState(): unknown {
    return this.value;
  }

  protected setState(value: unknown): void {
    this.value = String(value ?? '');
  }

  protected get controlElement(): HTMLElement | null {
    return this.textareaEl;
  }

  protected computeValidity() {
    return nativeValidity(this.textareaEl, this.i18n.t.form.required);
  }

  private handleInput(e: Event) {
    const target = e.target as HTMLTextAreaElement;
    this.value = target.value;
    this.userChanged();
    emitEvent(this, 'jv-input', { value: this.value });
  }

  private handleChange(e: Event) {
    const target = e.target as HTMLTextAreaElement;
    this.value = target.value;
    this.userChanged();
    emitEvent(this, 'jv-change', { value: this.value });
  }

  render() {
    const hasError = Boolean(this.shownError);
    return html`
      <div class="field">
        ${this.renderLabel('textarea')}
        <textarea
          id="textarea"
          class=${hasError ? 'has-error' : ''}
          style="resize: ${this.resize}"
          .value=${live(this.value)}
          rows=${this.rows}
          placeholder=${this.placeholder}
          ?disabled=${this.isDisabled}
          ?readonly=${this.readonly}
          ?required=${this.required}
          minlength=${ifDefined(this.minlength)}
          maxlength=${ifDefined(this.maxlength)}
          aria-label=${this.hostAriaLabel}
          aria-describedby=${this.describedBy}
          aria-invalid=${hasError ? 'true' : 'false'}
          @input=${this.handleInput}
          @change=${this.handleChange}
        ></textarea>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-textarea': JvTextarea;
  }
}
