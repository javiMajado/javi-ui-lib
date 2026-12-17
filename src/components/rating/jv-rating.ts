import { css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, requiredValidity, type JvValidityResult } from '../../utils/form-control.js';

const toNumber = (v: unknown): number | null => {
  const n = v === null || v === undefined || v === '' ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

const STAR =
  'M12 2.2l3.03 6.14 6.77.98-4.9 4.78 1.16 6.75L12 17.66l-6.06 3.19 1.16-6.75-4.9-4.78 6.77-.98z';

/**
 * Valoración con estrellas. Con `readonly` solo se muestra y admite decimales (`4.3`).
 *
 * `value` es un número, o `null` si no se ha valorado. Pulsar la estrella elegida quita la valoración,
 * salvo con `required`. Teclado: flechas para cambiarla, Inicio y Fin para el mínimo y el máximo.
 */
@customElement('jv-rating')
export class JvRating extends JvFormControl {
  @property({ converter: { fromAttribute: toNumber } }) value: number | null = null;
  @property({ type: Number }) max = 5;
  /** Permite medias estrellas. */
  @property({ type: Boolean }) half = false;
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  /** Escribe la cifra junto a las estrellas. */
  @property({ type: Boolean, attribute: 'show-value' }) showValue = false;

  @state() private hover: number | null = null;
  @query('.stars') private starsEl!: HTMLElement | null;

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: inline-block;
        --star: 24px;
      }
      :host([size='sm']) {
        --star: 16px;
      }
      :host([size='lg']) {
        --star: 32px;
      }

      .row {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
      }

      .stars {
        display: inline-flex;
        border-radius: var(--jv-radius-sm, 6px);
        outline: none;
        touch-action: manipulation;
      }

      .interactive {
        cursor: pointer;
      }

      .interactive .star {
        padding: 2px;
      }

      .disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .star {
        position: relative;
        display: block;
        line-height: 0;
      }

      svg {
        width: var(--star);
        height: var(--star);
        display: block;
      }

      .empty {
        fill: var(--jv-border-strong, #cbd5e1);
      }

      .full {
        position: absolute;
        inset: 0 auto 0 0;
        overflow: hidden;
      }

      .interactive .full {
        inset: 2px auto 2px 2px;
      }

      .full svg {
        fill: var(--jv-rating-color, #f59e0b);
      }

      .number {
        font-size: 0.875rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
    `,
  ];

  // ---------- Formulario ----------

  protected formValue(): string | null {
    return this.value === null ? '' : String(this.value);
  }

  protected getState(): unknown {
    return this.value;
  }

  protected setState(value: unknown): void {
    this.value = toNumber(value);
  }

  protected get controlElement(): HTMLElement | null {
    return this.starsEl;
  }

  protected computeValidity(): JvValidityResult {
    return requiredValidity(this.required && !this.readonly && !this.value, this.i18n.t.form.requiredOption);
  }

  // ---------- Interacción ----------

  private get locked(): boolean {
    return this.isDisabled || this.readonly;
  }

  private set(value: number | null) {
    const next = value === null ? null : Math.min(this.max, Math.max(0, value)) || null;
    if (next === (this.value ?? null)) return;
    this.value = next;
    this.userChanged();
    emitEvent(this, 'jv-change', { value: next });
  }

  private valueAt(e: MouseEvent): number {
    const rect = this.starsEl!.getBoundingClientRect();
    const step = this.half ? 0.5 : 1;
    const raw = ((e.clientX - rect.left) / (rect.width || 1)) * this.max;
    return Math.min(this.max, Math.max(step, Math.ceil(raw / step) * step));
  }

  private handleClick(e: MouseEvent) {
    if (this.locked) return;
    const value = this.valueAt(e);
    this.hover = null;
    this.set(value === this.value && !this.required ? null : value);
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.locked) return;
    const step = this.half ? 0.5 : 1;
    const current = this.value ?? 0;
    const floor = this.required ? step : 0;
    const next = {
      ArrowRight: current + step,
      ArrowUp: current + step,
      ArrowLeft: Math.max(floor, current - step),
      ArrowDown: Math.max(floor, current - step),
      Home: step,
      End: this.max,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    this.set(next);
  }

  render() {
    const t = this.i18n.t.rating;
    const value = toNumber(this.value) ?? 0;
    const shown = this.hover ?? value;
    const number = value.toLocaleString(this.i18n.locale, { maximumFractionDigits: 1 });
    const description = value ? t.value(number, this.max) : t.none;
    const name = this.label || this.getAttribute('aria-label') || t.label;
    const interactive = !this.readonly;
    return html`
      <div class="field">
        ${this.label
          ? html`<span class="field-label">${this.label}${interactive ? this.renderRequiredMark() : nothing}</span>`
          : nothing}
        <div class="row">
          <div
            class="stars ${interactive ? 'interactive jv-focus-ring' : ''} ${this.isDisabled ? 'disabled' : ''}"
            role=${interactive ? 'slider' : 'img'}
            tabindex=${interactive && !this.isDisabled ? '0' : nothing}
            aria-label=${interactive ? name : `${name}: ${description}`}
            aria-valuemin=${interactive ? 0 : nothing}
            aria-valuemax=${interactive ? this.max : nothing}
            aria-valuenow=${interactive ? value : nothing}
            aria-valuetext=${interactive ? description : nothing}
            aria-disabled=${interactive && this.isDisabled ? 'true' : nothing}
            aria-describedby=${this.describedBy}
            @click=${this.handleClick}
            @pointermove=${(e: PointerEvent) => {
              if (!this.locked && e.pointerType === 'mouse') this.hover = this.valueAt(e);
            }}
            @pointerleave=${() => (this.hover = null)}
            @keydown=${this.handleKeyDown}
          >
            ${Array.from({ length: Math.max(1, this.max) }, (_, i) => {
              const part = Math.min(1, Math.max(0, shown - i));
              const star = html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${STAR}></path></svg>`;
              return html`<span class="star"
                ><span class="empty">${star}</span>${part
                  ? html`<span class="full" style="width:calc(var(--star) * ${part})">${star}</span>`
                  : nothing}</span
              >`;
            })}
          </div>
          ${this.showValue && value ? html`<span class="number" aria-hidden="true">${number}</span>` : nothing}
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-rating': JvRating;
  }
}
