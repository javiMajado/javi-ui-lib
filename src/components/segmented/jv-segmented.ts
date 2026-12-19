import { css, html, nothing } from 'lit';
import { customElement, property, queryAll } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';
import { nextEnabled } from '../../utils/list-navigation.js';

export interface JvSegmentedOption {
  label: string;
  value: string;
  icon?: string;
  disabled?: boolean;
}

export interface JvSegmentedChangeDetail {
  /** Valor elegido (con `multiple`, cadena vacía). */
  value: string;
  /** Valores elegidos (sin `multiple`, uno o ninguno). */
  values: string[];
}

const splitValues = (v: string | null) =>
  (v ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Botones segmentados: unas pocas opciones pegadas, siempre a la vista. Para cambiar de vista
 * (lista o tarjetas, día o semana) o filtrar con un toque. Con más de cinco opciones, mejor `jv-select`.
 *
 * - Sin `multiple` funciona como un grupo de radios: siempre queda una elegida y las flechas la cambian.
 * - Con `multiple`, cada botón se activa y desactiva por separado (`values`).
 */
@customElement('jv-segmented')
export class JvSegmented extends JvFormControl {
  @property({ type: Array }) options: JvSegmentedOption[] = [];
  @property({ type: String }) value = '';
  /** Valores elegidos con `multiple`. Como atributo, separados por comas. */
  @property({ converter: { fromAttribute: splitValues } }) values: string[] = [];
  @property({ type: Boolean, reflect: true }) multiple = false;
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  /** Ocupa todo el ancho y reparte el espacio entre las opciones. */
  @property({ type: Boolean, reflect: true, attribute: 'full-width' }) fullWidth = false;
  /** Muestra solo los iconos; el texto queda para lectores de pantalla y al pasar el ratón. */
  @property({ type: Boolean, reflect: true, attribute: 'icon-only' }) iconOnly = false;

  @queryAll('.segment') private segments!: NodeListOf<HTMLButtonElement>;

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: inline-block;
        max-width: 100%;
      }

      :host([full-width]) {
        display: block;
      }

      .track {
        display: inline-flex;
        max-width: 100%;
        overflow-x: auto;
        gap: 2px;
        padding: 3px;
        background: var(--jv-surface-alt, #f1f5f9);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        scrollbar-width: none;
      }

      :host([full-width]) .track {
        display: flex;
      }

      .track.has-error {
        border-color: var(--jv-danger, #dc2626);
      }

      .segment {
        appearance: none;
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        font-family: inherit;
        font-weight: 600;
        line-height: 1;
        white-space: nowrap;
        color: var(--jv-ink-muted, #475569);
        background: transparent;
        border: none;
        border-radius: calc(var(--jv-radius-md, 8px) - 3px);
        cursor: pointer;
        transition:
          background-color var(--jv-transition-fast, 140ms ease),
          color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      :host([full-width]) .segment {
        flex: 1 1 0;
      }

      .size-sm .segment {
        min-height: 26px;
        padding: 0 0.6rem;
        font-size: 0.78rem;
      }

      .size-md .segment {
        min-height: 32px;
        padding: 0 0.85rem;
        font-size: 0.8125rem;
      }

      .size-lg .segment {
        min-height: 38px;
        padding: 0 1.1rem;
        font-size: 0.875rem;
      }

      .icon-only .segment {
        padding: 0;
        aspect-ratio: 1;
      }

      .segment:hover:not(:disabled):not(.on) {
        color: var(--jv-ink, #0f172a);
        background: color-mix(in srgb, var(--jv-surface, #ffffff) 55%, transparent);
      }

      .segment.on {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-surface, #ffffff);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.08)), 0 0 0 1px var(--jv-border-color, #e2e8f0);
      }

      .segment:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .disabled .segment {
        cursor: not-allowed;
      }

      .disabled {
        opacity: 0.6;
      }
    `,
  ];

  private get selection(): string[] {
    if (this.multiple) return this.values ?? [];
    return (this.value ?? '') === '' ? [] : [this.value];
  }

  // ---------- Formulario ----------

  protected formValue(): string | FormData | null {
    if (!this.multiple) return this.value ?? '';
    if (!this.selection.length) return null;
    const data = new FormData();
    this.selection.forEach((v) => data.append(this.name, v));
    return data;
  }

  protected getState(): unknown {
    return this.multiple ? this.values : this.value;
  }

  protected setState(value: unknown): void {
    if (this.multiple) this.values = Array.isArray(value) ? value : [];
    else this.value = String(value ?? '');
  }

  protected parseRestored(state: string | FormData): unknown {
    return state instanceof FormData ? state.getAll(this.name) : state;
  }

  protected get controlElement(): HTMLElement | null {
    return this.segments?.[this.focusIndex] ?? null;
  }

  protected computeValidity() {
    return requiredValidity(this.required && !this.selection.length, this.i18n.t.form.requiredOption);
  }

  // ---------- Interacción ----------

  /** Botón que recibe el foco con Tab: el elegido o, si no hay, el primero disponible. */
  private get focusIndex(): number {
    const chosen = this.options.findIndex((o) => this.selection.includes(o.value) && !o.disabled);
    return chosen >= 0 ? chosen : Math.max(0, this.options.findIndex((o) => !o.disabled));
  }

  private choose(option: JvSegmentedOption) {
    if (option.disabled || this.isDisabled) return;
    if (this.multiple) {
      const on = this.values.includes(option.value);
      this.values = on ? this.values.filter((v) => v !== option.value) : [...this.values, option.value];
    } else {
      if (this.value === option.value) return;
      this.value = option.value;
    }
    this.userChanged();
    emitEvent<JvSegmentedChangeDetail>(this, 'jv-change', { value: this.multiple ? '' : this.value, values: this.selection });
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.multiple || this.isDisabled) return; // con multiple, Tab y espacio como botones normales
    const disabled = this.options.map((o) => Boolean(o.disabled));
    const current = this.options.findIndex((o) => o.value === this.value);
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = nextEnabled(disabled, current, 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = nextEnabled(disabled, current < 0 ? 0 : current, -1);
    else if (e.key === 'Home') next = nextEnabled(disabled, -1, 1);
    else if (e.key === 'End') next = nextEnabled(disabled, 0, -1);
    else return;
    e.preventDefault();
    if (next < 0) return;
    this.choose(this.options[next]);
    this.updateComplete.then(() => this.segments[next]?.focus());
  }

  render() {
    const selection = this.selection;
    const focusIndex = this.focusIndex;
    const hasError = Boolean(this.shownError);
    return html`
      <div class="field">
        ${this.label ? html`<span id="label" class="field-label">${this.label}${this.renderRequiredMark()}</span>` : nothing}
        <div
          class="track size-${this.size} ${this.iconOnly ? 'icon-only' : ''} ${this.isDisabled ? 'disabled' : ''} ${hasError
            ? 'has-error'
            : ''}"
          role=${this.multiple ? 'group' : 'radiogroup'}
          aria-labelledby=${this.label ? 'label' : nothing}
          aria-label=${this.hostAriaLabel}
          aria-describedby=${this.describedBy}
          aria-required=${!this.multiple && this.required ? 'true' : nothing}
          aria-invalid=${hasError ? 'true' : nothing}
          @keydown=${this.handleKeyDown}
        >
          ${this.options.map((option, i) => {
            const on = selection.includes(option.value);
            return html`<button
              type="button"
              class="segment jv-focus-ring ${on ? 'on' : ''}"
              role=${this.multiple ? nothing : 'radio'}
              aria-checked=${this.multiple ? nothing : String(on)}
              aria-pressed=${this.multiple ? String(on) : nothing}
              aria-label=${this.iconOnly ? option.label : nothing}
              title=${this.iconOnly ? option.label : nothing}
              tabindex=${this.multiple || i === focusIndex ? '0' : '-1'}
              ?disabled=${Boolean(option.disabled) || this.isDisabled}
              @click=${() => this.choose(option)}
            >
              ${option.icon ? html`<jv-icon name=${option.icon} size="sm"></jv-icon>` : nothing}
              ${this.iconOnly ? nothing : html`<span>${option.label}</span>`}
            </button>`;
          })}
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-segmented': JvSegmented;
  }
}
