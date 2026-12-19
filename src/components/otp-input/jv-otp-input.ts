import { css, html, nothing } from 'lit';
import { customElement, property, queryAll } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, type JvValidityResult } from '../../utils/form-control.js';

/** Deja solo los caracteres que admite el código. */
export function cleanCode(text: string, mode: 'numeric' | 'text', length: number): string {
  const kept = mode === 'numeric' ? text.replace(/\D/g, '') : text.replace(/\s/g, '');
  return kept.slice(0, length);
}

/**
 * Código de un solo uso (verificación en dos pasos, confirmación por SMS o correo): una casilla por
 * carácter. Pasa sola a la siguiente, Retroceso vuelve a la anterior y pegar el código entero lo
 * reparte. En móvil, el teclado numérico y el autorrelleno del SMS funcionan solos.
 *
 * `jv-complete` avisa cuando están todas las casillas, para comprobar el código sin botón.
 */
@customElement('jv-otp-input')
export class JvOtpInput extends JvFormControl {
  @property({ type: String }) value = '';
  /** Número de casillas. */
  @property({ type: Number }) length = 6;
  /** `numeric`: solo cifras. `text`: letras y cifras. */
  @property({ type: String }) mode: 'numeric' | 'text' = 'numeric';
  /** Oculta lo escrito con puntos, como una contraseña. */
  @property({ type: Boolean }) mask = false;
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';

  @queryAll('input') private inputs!: NodeListOf<HTMLInputElement>;

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: inline-block;
        --cell: 44px;
      }

      :host([size='sm']) {
        --cell: 36px;
      }

      :host([size='lg']) {
        --cell: 54px;
      }

      .cells {
        display: flex;
        gap: 0.5rem;
      }

      input {
        width: var(--cell);
        height: calc(var(--cell) * 1.15);
        padding: 0;
        text-align: center;
        font-family: inherit;
        font-size: calc(var(--cell) * 0.45);
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        outline: none;
        caret-color: var(--jv-primary, #4338ca);
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      input:focus {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .has-error input {
        border-color: var(--jv-danger, #dc2626);
      }

      input:disabled {
        opacity: 0.6;
        background: var(--jv-surface-alt, #f1f5f9);
        cursor: not-allowed;
      }
    `,
  ];

  // ---------- Formulario ----------

  protected formValue(): string {
    return this.value ?? '';
  }

  protected getState(): unknown {
    return this.value;
  }

  protected setState(value: unknown): void {
    this.value = cleanCode(String(value ?? ''), this.mode, this.length);
  }

  protected get controlElement(): HTMLElement | null {
    return this.inputs?.[Math.min(this.value.length, this.length - 1)] ?? null;
  }

  protected computeValidity(): JvValidityResult {
    const n = (this.value ?? '').length;
    if (this.required && n === 0) return { flags: { valueMissing: true }, message: this.i18n.t.form.required };
    if (n > 0 && n < this.length) return { flags: { tooShort: true }, message: this.i18n.t.otp.incomplete(this.length) };
    return { flags: {}, message: '' };
  }

  // ---------- Escritura ----------

  private chars(): string[] {
    return Array.from({ length: this.length }, (_, i) => this.value[i] ?? '');
  }

  private setValue(next: string, focusAt: number) {
    const value = cleanCode(next, this.mode, this.length);
    const changed = value !== this.value;
    this.value = value;
    if (changed) {
      this.userChanged();
      emitEvent(this, 'jv-input', { value });
      if (value.length === this.length) emitEvent(this, 'jv-complete', { value });
    }
    this.updateComplete.then(() => {
      const target = this.inputs[Math.max(0, Math.min(focusAt, this.length - 1))];
      target?.focus();
      // Al completar el código, el foco se queda en la última casilla sin seleccionarla.
      if (focusAt < this.length) target?.select();
    });
  }

  private handleInput(e: InputEvent, index: number) {
    const input = e.target as HTMLInputElement;
    const typed = cleanCode(input.value, this.mode, this.length);
    const chars = this.chars();
    if (!typed) {
      input.value = chars[index]; // carácter no admitido: se descarta
      return;
    }
    // Lo escrito (o pegado, o autorrellenado) se reparte desde esta casilla.
    // Si la casilla ya tenía algo, el navegador junta lo viejo y lo nuevo: se queda lo nuevo.
    const fresh = typed.length > 1 && chars[index] && typed.startsWith(chars[index]) ? typed.slice(1) : typed;
    const value = this.value.slice(0, index) + fresh + this.value.slice(index + fresh.length);
    this.setValue(value, index + fresh.length);
  }

  private handleKeyDown(e: KeyboardEvent, index: number) {
    const chars = this.chars();
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (chars[index]) {
        this.setValue(this.value.slice(0, index) + this.value.slice(index + 1), index);
      } else if (index > 0) {
        this.setValue(this.value.slice(0, index - 1) + this.value.slice(index), index - 1);
      }
    } else if (e.key === 'Delete') {
      e.preventDefault();
      this.setValue(this.value.slice(0, index) + this.value.slice(index + 1), index);
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      this.inputs[index - 1].focus();
    } else if (e.key === 'ArrowRight' && index < this.length - 1) {
      e.preventDefault();
      this.inputs[Math.min(index + 1, this.value.length)].focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      this.inputs[e.key === 'Home' ? 0 : Math.min(this.value.length, this.length - 1)].focus();
    }
  }

  private handleFocus(index: number) {
    // No se dejan huecos: si la casilla va detrás de la primera vacía, el foco pasa a esa.
    const first = Math.min(this.value.length, this.length - 1);
    if (index > first) this.inputs[first].focus();
    else this.inputs[index].select();
  }

  private handleChange() {
    emitEvent(this, 'jv-change', { value: this.value });
  }

  render() {
    const hasError = Boolean(this.shownError);
    const t = this.i18n.t.otp;
    return html`
      <div class="field">
        ${this.label ? html`<span id="label" class="field-label">${this.label}${this.renderRequiredMark()}</span>` : nothing}
        <div
          class="cells ${hasError ? 'has-error' : ''}"
          role="group"
          aria-labelledby=${this.label ? 'label' : nothing}
          aria-label=${this.hostAriaLabel === nothing ? (this.label ? nothing : t.label) : this.hostAriaLabel}
          aria-describedby=${this.describedBy}
        >
          ${this.chars().map(
            (char, i) => html`<input
              type=${this.mask ? 'password' : 'text'}
              inputmode=${this.mode === 'numeric' ? 'numeric' : 'text'}
              autocomplete=${i === 0 ? 'one-time-code' : 'off'}
              autocapitalize="off"
              spellcheck="false"
              .value=${char}
              ?disabled=${this.isDisabled}
              aria-label=${t.char(i + 1, this.length)}
              aria-invalid=${hasError ? 'true' : 'false'}
              @input=${(e: InputEvent) => this.handleInput(e, i)}
              @keydown=${(e: KeyboardEvent) => this.handleKeyDown(e, i)}
              @focus=${() => this.handleFocus(i)}
              @change=${this.handleChange}
            />`
          )}
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-otp-input': JvOtpInput;
  }
}
