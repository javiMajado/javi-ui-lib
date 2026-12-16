import { css, html, nothing } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, nativeValidity } from '../../utils/form-control.js';
import { implicitSubmit } from '../../utils/form-submit.js';

@customElement('jv-input')
export class JvInput extends JvFormControl {
  @property({ type: String }) type: 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel' =
    'text';
  @property({ type: String }) value = '';
  @property({ type: String }) placeholder = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean }) clearable = false;
  /** Reglas nativas de validación. */
  @property({ type: Number }) minlength?: number;
  @property({ type: Number }) maxlength?: number;
  /** Expresión regular que debe cumplir todo el valor. */
  @property({ type: String }) pattern?: string;
  @property({ type: String }) min?: string;
  @property({ type: String }) max?: string;
  @property({ type: String }) step?: string;
  @property({ type: String }) autocomplete?: string;

  @query('input') private inputEl!: HTMLInputElement | null;

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: block;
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
    // Un número a medio escribir («1e») no está en `value`: hay que vaciar el campo a mano.
    if (this.inputEl) this.inputEl.value = this.value;
  }

  protected get controlElement(): HTMLElement | null {
    return this.inputEl;
  }

  protected computeValidity() {
    return nativeValidity(this.inputEl, this.i18n.t.form.required);
  }

  private handleInput(e: Event) {
    const target = e.target as HTMLInputElement;
    this.value = target.value;
    this.userChanged();
    emitEvent(this, 'jv-input', { value: this.value });
  }

  private handleChange(e: Event) {
    const target = e.target as HTMLInputElement;
    this.value = target.value;
    this.userChanged();
    emitEvent(this, 'jv-change', { value: this.value });
  }

  private handleClear() {
    this.setState('');
    this.userChanged();
    this.inputEl?.focus();
    emitEvent(this, 'jv-input', { value: '' });
    emitEvent(this, 'jv-change', { value: '' });
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.isComposing && !this.readonly && this.form) implicitSubmit(this.form);
  }

  render() {
    const hasError = Boolean(this.shownError);
    return html`
      <div class="field">
        ${this.renderLabel('input')}
        <div
          class="control size-${this.size} ${hasError ? 'has-error' : ''} ${this.isDisabled
            ? 'disabled'
            : ''}"
        >
          <slot name="prefix"></slot>
          <input
            id="input"
            .type=${this.type}
            .value=${live(this.value)}
            placeholder=${this.placeholder}
            ?disabled=${this.isDisabled}
            ?readonly=${this.readonly}
            ?required=${this.required}
            minlength=${ifDefined(this.minlength)}
            maxlength=${ifDefined(this.maxlength)}
            pattern=${ifDefined(this.pattern)}
            min=${ifDefined(this.min)}
            max=${ifDefined(this.max)}
            step=${ifDefined(this.step)}
            autocomplete=${ifDefined(this.autocomplete as AutoFill | undefined)}
            aria-label=${this.hostAriaLabel}
            aria-describedby=${this.describedBy}
            aria-invalid=${hasError ? 'true' : 'false'}
            @keydown=${this.handleKeyDown}
            @input=${this.handleInput}
            @change=${this.handleChange}
          />
          ${this.clearable && this.value && !this.isDisabled && !this.readonly
            ? html`<button
                type="button"
                class="clear-btn"
                aria-label=${this.i18n.t.common.clear}
                @click=${this.handleClear}
              ><jv-icon name="x" size="sm"></jv-icon></button>`
            : nothing}
          <slot name="suffix"></slot>
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-input': JvInput;
  }
}
