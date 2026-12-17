import { css, html, nothing } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import { booleanAttribute } from '../../utils/converters.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, type JvValidityResult } from '../../utils/form-control.js';

export interface JvSliderDetail {
  /** Con `range`, el valor menor. */
  value: number;
  /** Uno o, con `range`, dos valores: menor y mayor. */
  values: number[];
}

const toNumbers = (v: string | null) =>
  (v ?? '')
    .split(',')
    .filter((s) => s.trim())
    .map(Number)
    .filter(Number.isFinite);

/**
 * Control deslizante para un número o, con `range`, para un mínimo y un máximo.
 *
 * Con un solo tirador se usa `value`; con `range`, `values` (`[20, 80]`). `jv-input` avisa mientras se
 * mueve y `jv-change` al soltarlo. Con `format="percent"`, los valores son proporciones: de 0 a 1.
 *
 * Para escribir una cifra exacta, usa `jv-number-input`.
 */
@customElement('jv-slider')
export class JvSlider extends JvFormControl {
  @property({ type: Number }) value = 0;
  /** Menor y mayor, con `range`. Como atributo, separados por una coma. Por defecto, los extremos. */
  @property({ converter: { fromAttribute: toNumbers } }) values: number[] = [];
  @property({ type: Boolean, reflect: true }) range = false;
  @property({ type: Number }) min = 0;
  /** Por defecto 100 (o 1 en porcentajes). */
  @property({ type: Number }) max?: number;
  /** Por defecto 1 (o 0.01 en porcentajes). */
  @property({ type: Number }) step?: number;
  @property({ type: String }) format: 'number' | 'currency' | 'percent' = 'number';
  @property({ type: String }) currency = 'EUR';
  /** Muestra el valor junto a la etiqueta. */
  @property({ attribute: 'show-value', converter: booleanAttribute }) showValue = true;

  @query('input') private inputEl!: HTMLInputElement | null;

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: block;
      }

      .top {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 1rem;
      }

      output {
        margin-left: auto;
        font-size: 0.8125rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--jv-ink-muted, #475569);
      }

      .slider {
        position: relative;
        height: 24px;
      }

      .track,
      .fill {
        position: absolute;
        top: 9px;
        height: 6px;
        border-radius: var(--jv-radius-pill, 9999px);
        pointer-events: none;
      }

      .track {
        left: 0;
        right: 0;
        background: var(--jv-border-color, #e2e8f0);
      }

      .fill {
        background: var(--jv-primary, #4338ca);
      }

      input {
        appearance: none;
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        background: none;
        cursor: pointer;
        outline: none;
      }

      /* Con dos tiradores, cada uno recibe el ratón solo en su círculo. */
      .double input {
        pointer-events: none;
      }
      .double:not(.disabled) {
        cursor: pointer;
      }

      input::-webkit-slider-thumb {
        appearance: none;
        pointer-events: auto;
        width: 20px;
        height: 20px;
        background: var(--jv-surface, #ffffff);
        border: 2px solid var(--jv-primary, #4338ca);
        border-radius: 50%;
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        cursor: grab;
      }

      input::-moz-range-thumb {
        pointer-events: auto;
        box-sizing: border-box;
        width: 20px;
        height: 20px;
        background: var(--jv-surface, #ffffff);
        border: 2px solid var(--jv-primary, #4338ca);
        border-radius: 50%;
        cursor: grab;
      }

      input:active::-webkit-slider-thumb {
        cursor: grabbing;
      }

      input:focus-visible::-webkit-slider-thumb {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }
      input:focus-visible::-moz-range-thumb {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .disabled {
        opacity: 0.5;
      }
      .disabled input,
      .disabled input::-webkit-slider-thumb {
        cursor: not-allowed;
      }
    `,
  ];

  // ---------- Valores ----------

  private get top(): number {
    return this.max ?? (this.format === 'percent' ? 1 : 100);
  }

  private clamp(n: unknown, fallback: number): number {
    const value = n === null || n === undefined || n === '' ? NaN : Number(n);
    return Number.isFinite(value) ? Math.min(this.top, Math.max(this.min, value)) : fallback;
  }

  /** Valores que se pintan, dentro de los límites y en orden. */
  private get current(): number[] {
    if (!this.range) return [this.clamp(this.value, this.min)];
    const [a, b] = this.values ?? [];
    return [this.clamp(a, this.min), this.clamp(b, this.top)].sort((x, y) => x - y);
  }

  private text(value: number): string {
    return value.toLocaleString(this.i18n.locale, {
      style: this.format === 'number' ? 'decimal' : this.format,
      currency: this.format === 'currency' ? this.currency : undefined,
      minimumFractionDigits: 0,
      maximumFractionDigits: this.format === 'percent' ? 1 : 4,
    });
  }

  // ---------- Formulario ----------

  protected formValue(): string | FormData {
    const [first, second] = this.current;
    if (!this.range) return String(first);
    const data = new FormData();
    for (const v of [first, second]) data.append(this.name, String(v));
    return data;
  }

  protected getState(): unknown {
    return this.range ? this.values : this.value;
  }

  protected setState(value: unknown): void {
    if (Array.isArray(value)) this.values = value;
    else this.value = Number(value ?? 0);
  }

  protected parseRestored(state: string | FormData): unknown {
    return state instanceof FormData ? state.getAll(this.name).map(Number) : state;
  }

  protected get controlElement(): HTMLElement | null {
    return this.inputEl;
  }

  /** Siempre tiene un valor dentro de los límites. */
  protected computeValidity(): JvValidityResult {
    return { flags: {}, message: '' };
  }

  // ---------- Interacción ----------

  private get detail(): JvSliderDetail {
    const values = this.current;
    return { value: values[0], values };
  }

  private handleInput(e: Event, index: number) {
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    let value = Number(input.value);
    if (this.range) {
      const next = this.current;
      // Los tiradores no se cruzan: el que se mueve se para en el otro.
      value = index === 0 ? Math.min(value, next[1]) : Math.max(value, next[0]);
      input.value = String(value);
      next[index] = value;
      this.values = next;
    } else {
      this.value = value;
    }
    this.userChanged();
    emitEvent<JvSliderDetail>(this, 'jv-input', this.detail);
  }

  private handleChange(e: Event) {
    e.stopPropagation();
    emitEvent<JvSliderDetail>(this, 'jv-change', this.detail);
  }

  /** Con dos tiradores, pulsar la barra lleva hasta ahí el más cercano (con uno ya lo hace el navegador). */
  private handleTrack(e: MouseEvent) {
    if (!this.range || this.isDisabled || (e.target as HTMLElement).tagName === 'INPUT') return;
    const inputs = this.shadowRoot!.querySelectorAll('input');
    const box = inputs[0].getBoundingClientRect();
    const part = (e.clientX - box.left - 10) / (box.width - 20);
    const target = this.min + (this.top - this.min) * Math.min(1, Math.max(0, part));
    const [a, b] = this.current;
    const input = inputs[Math.abs(target - a) < Math.abs(target - b) || target < a ? 0 : 1];
    input.value = String(target); // el propio input lo ajusta a `step`
    input.focus();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  private renderInput(value: number, index: number) {
    const t = this.i18n.t.slider;
    const { top, min } = this;
    const name = this.label || this.getAttribute('aria-label') || '';
    const label = this.range ? [name, index === 0 ? t.from : t.to].filter(Boolean).join(': ') : name;
    // Si los dos están al final, hay que poder coger el de menor valor.
    const above = this.range && index === 0 && value > (min + top) / 2;
    return html`<input
      id=${index === 0 ? 'input' : 'input-2'}
      type="range"
      style=${above ? 'z-index:1' : nothing}
      min=${min}
      max=${top}
      step=${this.step ?? (this.format === 'percent' ? 0.01 : 1)}
      .value=${live(String(value))}
      ?disabled=${this.isDisabled}
      aria-label=${label || nothing}
      aria-valuetext=${this.text(value)}
      aria-describedby=${this.describedBy}
      @input=${(e: Event) => this.handleInput(e, index)}
      @change=${this.handleChange}
    />`;
  }

  render() {
    const values = this.current;
    const size = this.top - this.min || 1;
    const part = (v: number) => (v - this.min) / size;
    // El centro del tirador (20px) no llega a los bordes: el relleno se ajusta igual.
    const at = (v: number) => `calc(10px + (100% - 20px) * ${part(v)})`;
    const from = this.range ? at(values[0]) : '0px';
    const to = at(values[values.length - 1]);
    return html`
      <div class="field">
        ${this.label || this.showValue
          ? html`<div class="top">
              ${this.renderLabel('input')}
              ${this.showValue
                ? html`<output aria-hidden="true">${values.map((v) => this.text(v)).join(' – ')}</output>`
                : nothing}
            </div>`
          : nothing}
        <div class="slider ${this.range ? 'double' : ''} ${this.isDisabled ? 'disabled' : ''}" @click=${this.handleTrack}>
          <div class="track"></div>
          <div class="fill" style="left:${from};width:calc(${to} - ${from})"></div>
          ${values.map((v, i) => this.renderInput(v, i))}
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-slider': JvSlider;
  }
}
