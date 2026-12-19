import { css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import { controlStyles } from '../../styles/field.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, nativeValidity } from '../../utils/form-control.js';
import { implicitSubmit } from '../../utils/form-submit.js';

/**
 * Seguridad orientativa de una contraseña, de 0 (vacía) a 4 (fuerte). Cuenta la longitud y la
 * variedad (minúsculas, mayúsculas, cifras y símbolos). Es una ayuda visual, no una regla:
 * las reglas de verdad van en `minlength`, `pattern` o en el servidor.
 */
export function passwordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (!password) return 0;
  if (password.length < 8) return 1;
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/].filter((re) => re.test(password)).length;
  const long = password.length >= 12;
  if (variety <= 2) return long ? 3 : 2;
  if (variety === 3) return long ? 4 : 3;
  return password.length >= 10 ? 4 : 3;
}

/**
 * Campo de texto. Con `type="password"`, `revealable` añade el botón para ver lo escrito y
 * `strength` una barra que indica lo segura que es la contraseña mientras se escribe.
 */
@customElement('jv-input')
export class JvInput extends JvFormControl {
  @property({ type: String }) type: 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel' =
    'text';
  @property({ type: String }) value = '';
  @property({ type: String }) placeholder = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean }) clearable = false;
  /** Con `type="password"`: botón para mostrar y ocultar lo escrito. */
  @property({ type: Boolean }) revealable = false;
  /** Con `type="password"`: barra de seguridad bajo el campo (ver `passwordStrength`). */
  @property({ type: Boolean }) strength = false;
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
  @state() private passwordShown = false;

  static styles = [
    baseStyles,
    fieldStyles,
    controlStyles,
    css`
      :host {
        display: block;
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

      .meter {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--jv-ink-muted, #475569);
      }

      .bars {
        flex: 1;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 4px;
      }

      .bars span {
        height: 4px;
        border-radius: 2px;
        background: var(--jv-border-color, #e2e8f0);
        transition: background-color var(--jv-transition-fast, 140ms ease);
      }

      .level-1 .bars span.on {
        background: var(--jv-danger, #dc2626);
      }
      .level-2 .bars span.on {
        background: var(--jv-warning, #d97706);
      }
      .level-3 .bars span.on {
        background: var(--jv-info, #0284c7);
      }
      .level-4 .bars span.on {
        background: var(--jv-success, #16a34a);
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

  private togglePassword() {
    this.passwordShown = !this.passwordShown;
    this.inputEl?.focus();
  }

  private renderStrength() {
    const level = passwordStrength(this.value ?? '');
    const t = this.i18n.t.password;
    return html`<div class="meter level-${level}">
      <div class="bars" aria-hidden="true">${[1, 2, 3, 4].map((n) => html`<span class=${n <= level ? 'on' : ''}></span>`)}</div>
      <span aria-live="polite">${level ? `${t.strength}: ${t.levels[level - 1]}` : ''}</span>
    </div>`;
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.isComposing && !this.readonly && this.form) implicitSubmit(this.form);
  }

  render() {
    const hasError = Boolean(this.shownError);
    const password = this.type === 'password';
    const type = password && this.passwordShown ? 'text' : this.type;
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
            .type=${type}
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
          ${password && this.revealable && !this.isDisabled
            ? html`<button
                type="button"
                class="icon-btn"
                aria-label=${this.passwordShown ? this.i18n.t.password.hide : this.i18n.t.password.show}
                aria-pressed=${this.passwordShown ? 'true' : 'false'}
                @click=${this.togglePassword}
              ><jv-icon name=${this.passwordShown ? 'eye-off' : 'eye'} size="sm"></jv-icon></button>`
            : nothing}
          <slot name="suffix"></slot>
        </div>
        ${password && this.strength ? this.renderStrength() : nothing}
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
