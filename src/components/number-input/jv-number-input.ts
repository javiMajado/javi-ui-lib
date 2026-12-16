import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { controlStyles } from '../../styles/field.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, type JvValidityResult } from '../../utils/form-control.js';
import { implicitSubmit } from '../../utils/form-submit.js';
import { cleanFloat, parseNumber, roundTo, stepValue } from '../../utils/numbers.js';
import '../icon/jv-icon.js';

export type JvNumberFormat = 'number' | 'currency' | 'percent';

const toNumber = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * Campo numérico con el formato del idioma: se escribe «1234,5» y al salir se lee «1234,50 €».
 *
 * `value` es siempre un número (o `null` si está vacío). Con `format="percent"` es una proporción:
 * escribir 12 da 0.12, igual que en `jv-stat` y `jv-chart`. En el formulario se envía con punto decimal.
 *
 * Teclado: flechas para sumar o restar `step`; con Mayús o Re Pág / Av Pág, diez veces más.
 */
@customElement('jv-number-input')
export class JvNumberInput extends JvFormControl {
  @property({ converter: { fromAttribute: toNumber } }) value: number | null = null;
  @property({ type: Number }) min?: number;
  @property({ type: Number }) max?: number;
  /** Cuánto suman o restan los botones y las flechas. Por defecto 1 (o 0.01 en porcentajes). */
  @property({ type: Number }) step?: number;
  /** Decimales como máximo. Por defecto, los de la moneda o los que se escriban. */
  @property({ type: Number }) decimals?: number;
  @property({ type: String }) format: JvNumberFormat = 'number';
  @property({ type: String }) currency = 'EUR';
  @property({ type: String }) placeholder = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, reflect: true }) readonly = false;
  /** Oculta los botones de subir y bajar. */
  @property({ type: Boolean, attribute: 'hide-stepper' }) hideStepper = false;

  /** Lo que se está escribiendo; null cuando se muestra `value`. */
  @state() private draft: string | null = null;
  @state() private focused = false;
  private committed: number | null = null;

  @query('input') private inputEl!: HTMLInputElement | null;

  static styles = [
    baseStyles,
    fieldStyles,
    controlStyles,
    css`
      :host {
        display: block;
      }

      input {
        font-variant-numeric: tabular-nums;
      }

      .stepper {
        display: flex;
        flex-direction: column;
        margin-right: -0.375rem;
      }

      .stepper button {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 14px;
        padding: 0;
        color: var(--jv-ink-muted, #475569);
        background: none;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      }

      .stepper button:hover:not(:disabled) {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .stepper button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
    `,
  ];

  protected formValue(): string | null {
    return String(this.value ?? '');
  }

  protected getState(): unknown {
    return this.value;
  }

  protected setState(value: unknown): void {
    this.value = toNumber(value);
    this.draft = null;
  }

  protected get controlElement(): HTMLElement | null {
    return this.inputEl;
  }

  protected computeValidity(): JvValidityResult {
    const t = this.i18n.t.form;
    if (this.draft?.trim() && this.parse(this.draft) === null) {
      return { flags: { badInput: true }, message: t.invalidNumber };
    }
    if (this.value == null) {
      return this.required ? { flags: { valueMissing: true }, message: t.required } : { flags: {}, message: '' };
    }
    if (this.min !== undefined && this.value < this.min) {
      return { flags: { rangeUnderflow: true }, message: t.min(this.display(this.min)) };
    }
    if (this.max !== undefined && this.value > this.max) {
      return { flags: { rangeOverflow: true }, message: t.max(this.display(this.max)) };
    }
    return { flags: {}, message: '' };
  }

  protected willUpdate(changed: PropertyValues): void {
    // Los frameworks pueden asignar texto, undefined o NaN.
    if (changed.has('value')) {
      this.value = toNumber(this.value);
      // Valor nuevo desde fuera: manda sobre lo que se estuviera escribiendo.
      if (this.draft !== null && this.parse(this.draft) !== this.value) this.draft = null;
    }
    super.willUpdate(changed);
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    // Al enfocar cambia el texto («10,00 €» → «10») y se perdería la selección que hace Tab.
    if (changed.has('focused' as never) && this.focused && !this.readonly) this.inputEl?.select();
  }

  // ---------- Formato ----------

  private get maxDecimals(): number | undefined {
    if (this.decimals !== undefined) return this.decimals;
    if (this.format !== 'currency') return undefined;
    return new Intl.NumberFormat('en', { style: 'currency', currency: this.currency }).resolvedOptions()
      .maximumFractionDigits;
  }

  /** Como se lee cuando el campo no tiene el foco. */
  private display(value: number): string {
    const digits = this.maxDecimals;
    return value.toLocaleString(this.i18n.locale, {
      style: this.format === 'number' ? 'decimal' : this.format,
      currency: this.format === 'currency' ? this.currency : undefined,
      minimumFractionDigits: this.format === 'currency' ? digits : 0,
      maximumFractionDigits: digits ?? 10,
    });
  }

  /** Como se edita: sin símbolos ni separador de millares. */
  private editable(value: number): string {
    return this.scale(value).toLocaleString(this.i18n.locale, { useGrouping: false, maximumFractionDigits: 10 });
  }

  private scale(value: number): number {
    return this.format === 'percent' ? cleanFloat(value * 100) : value;
  }

  private parse(text: string): number | null {
    const n = parseNumber(text, this.i18n.locale);
    if (n === null) return null;
    const digits = this.maxDecimals;
    const rounded = digits === undefined ? n : roundTo(n, digits);
    return this.format === 'percent' ? cleanFloat(rounded / 100) : rounded;
  }

  // ---------- Interacción ----------

  private handleInput(e: Event) {
    this.draft = (e.target as HTMLInputElement).value;
    this.value = this.parse(this.draft);
    this.userChanged();
    emitEvent(this, 'jv-input', { value: this.value });
  }

  private handleFocus() {
    this.committed = this.value;
    this.focused = true;
  }

  private handleBlur() {
    this.focused = false;
    this.commit();
  }

  private commit() {
    // Lo que no es un número se deja a la vista, con su error, para poder corregirlo.
    if (this.draft !== null && (!this.draft.trim() || this.parse(this.draft) !== null)) this.draft = null;
    if (this.value === this.committed) return;
    this.committed = this.value;
    emitEvent(this, 'jv-change', { value: this.value });
  }

  private stepBy(times: number) {
    if (this.isDisabled || this.readonly) return;
    const step = this.step || (this.format === 'percent' ? 0.01 : 1);
    const next = stepValue(this.value, step, times, this.min, this.max);
    if (next === this.value) return;
    this.value = next;
    this.draft = null;
    this.committed = next;
    this.userChanged();
    emitEvent(this, 'jv-input', { value: next });
    emitEvent(this, 'jv-change', { value: next });
  }

  private handleKeyDown(e: KeyboardEvent) {
    const times = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (times) {
      e.preventDefault();
      this.stepBy(e.shiftKey && Math.abs(times) === 1 ? times * 10 : times);
    } else if (e.key === 'Enter' && !e.isComposing && !this.readonly) {
      this.commit();
      if (this.form) implicitSubmit(this.form);
    }
  }

  private handleStepper(times: number) {
    this.inputEl?.focus();
    this.stepBy(times);
  }

  render() {
    const hasError = Boolean(this.shownError);
    const { value, min, max } = this;
    const text = this.draft ?? (value === null ? '' : this.focused && !this.readonly ? this.editable(value) : this.display(value));
    const locked = this.isDisabled || this.readonly;
    const t = this.i18n.t.number;
    return html`
      <div class="field">
        ${this.renderLabel('input')}
        <div class="control size-${this.size} ${hasError ? 'has-error' : ''} ${this.isDisabled ? 'disabled' : ''}">
          <slot name="prefix"></slot>
          <input
            id="input"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            role="spinbutton"
            placeholder=${this.placeholder}
            .value=${live(text)}
            ?disabled=${this.isDisabled}
            ?readonly=${this.readonly}
            aria-valuenow=${value ?? nothing}
            aria-valuetext=${value === null ? nothing : this.display(value)}
            aria-valuemin=${min ?? nothing}
            aria-valuemax=${max ?? nothing}
            aria-required=${this.required ? 'true' : 'false'}
            aria-label=${this.hostAriaLabel}
            aria-describedby=${this.describedBy}
            aria-invalid=${hasError ? 'true' : 'false'}
            @input=${this.handleInput}
            @focus=${this.handleFocus}
            @blur=${this.handleBlur}
            @keydown=${this.handleKeyDown}
          />
          <slot name="suffix"></slot>
          ${this.hideStepper || this.readonly
            ? nothing
            : html`<span class="stepper" @mousedown=${(e: Event) => e.preventDefault()}>
                <button
                  type="button"
                  tabindex="-1"
                  aria-label=${t.increase}
                  ?disabled=${locked || (value !== null && max !== undefined && value >= max)}
                  @click=${() => this.handleStepper(1)}
                ><jv-icon name="chevron-up" size="12"></jv-icon></button>
                <button
                  type="button"
                  tabindex="-1"
                  aria-label=${t.decrease}
                  ?disabled=${locked || (value !== null && min !== undefined && value <= min)}
                  @click=${() => this.handleStepper(-1)}
                ><jv-icon name="chevron-down" size="12"></jv-icon></button>
              </span>`}
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-number-input': JvNumberInput;
  }
}
