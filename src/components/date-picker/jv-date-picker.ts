import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { controlStyles, menuStyles } from '../../styles/field.js';
import { baseStyles } from '../../styles/shared.js';
import {
  datePattern,
  formatNumericDate,
  formatRange,
  isIsoDate,
  parseDate,
  parseRange,
  parseRangeText,
  todayIso,
  type IsoDate,
} from '../../utils/dates.js';
import { emitEvent } from '../../utils/events.js';
import { FloatingController } from '../../utils/floating.js';
import { JvFormControl, fieldStyles, type JvValidityResult } from '../../utils/form-control.js';
import { implicitSubmit } from '../../utils/form-submit.js';
import '../calendar/jv-calendar.js';
import { dateDetail, type JvCalendar, type JvDateChangeDetail } from '../calendar/jv-calendar.js';
import '../icon/jv-icon.js';

export interface JvDatePreset {
  label: string;
  /** Igual que `value`: un día o, con `range`, `inicio/fin`. */
  value: string;
}

/**
 * Campo de fecha: se escribe a mano en el formato del idioma o se elige en el calendario.
 *
 * - `value` es texto ISO sin hora: `2026-12-24`. Con `range`, un intervalo: `2026-12-01/2026-12-15`.
 *   Así no cambia de día al pasar por zonas horarias y se envía tal cual al servidor.
 * - `min`, `max` e `isDateDisabled` limitan lo que se puede elegir, también al escribir.
 * - `presets` añade accesos rápidos («Últimos 7 días»).
 * - Teclado: flecha abajo abre el calendario; Escape lo cierra.
 */
@customElement('jv-date-picker')
export class JvDatePicker extends JvFormControl {
  @property({ type: String }) value = '';
  @property({ type: Boolean, reflect: true }) range = false;
  @property({ type: String }) min = '';
  @property({ type: String }) max = '';
  @property({ attribute: false }) isDateDisabled?: (date: IsoDate) => boolean;
  @property({ type: Array }) presets: JvDatePreset[] = [];
  /** Por defecto, la plantilla del idioma: «dd/mm/aaaa». */
  @property({ type: String }) placeholder = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean }) clearable = false;

  @state() private open = false;
  /** Lo que se está escribiendo; null cuando se muestra `value`. */
  @state() private draft: string | null = null;

  @query('input') private inputEl!: HTMLInputElement | null;
  @query('.control') private control!: HTMLElement | null;
  @query('.menu') private menu!: HTMLElement | null;
  @query('jv-calendar') private calendar!: JvCalendar | null;

  private readonly floating = new FloatingController(this);
  private focusCalendar = false;
  /** Abierto desde el botón o con la flecha: el calendario puede tapar el texto si no cabe. */
  private fromKeyOrButton = false;

  static styles = [
    baseStyles,
    fieldStyles,
    controlStyles,
    menuStyles,
    css`
      :host {
        display: block;
      }

      input {
        font-variant-numeric: tabular-nums;
      }

      .menu {
        overflow: auto;
        outline: none;
      }

      .popup {
        display: flex;
        flex-wrap: wrap;
      }

      .presets {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        padding: 0.75rem 0.5rem;
        border-right: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .preset {
        appearance: none;
        padding: 0.4rem 0.75rem;
        font: inherit;
        font-size: 0.8125rem;
        text-align: left;
        white-space: nowrap;
        color: var(--jv-ink, #0f172a);
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .preset:hover {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .preset[aria-pressed='true'] {
        font-weight: 600;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-primary-soft, #eef2ff);
      }

      .main {
        padding: 0.75rem;
      }

      .footer {
        display: flex;
        justify-content: center;
        margin-top: 0.5rem;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this.handleOutsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this.handleOutsideClick);
    this.open = false;
  }

  // ---------- Formulario ----------

  protected formValue(): string {
    return this.isValid(this.value) ? this.value : '';
  }

  protected getState(): unknown {
    return this.value;
  }

  protected setState(value: unknown): void {
    this.value = String(value ?? '');
    this.draft = null;
  }

  protected get controlElement(): HTMLElement | null {
    return this.inputEl;
  }

  protected computeValidity(): JvValidityResult {
    const t = this.i18n.t.form;
    if (this.draft?.trim() && this.parse(this.draft) === null) {
      return { flags: { badInput: true }, message: (this.range ? t.invalidRange : t.invalidDate)(this.pattern) };
    }
    if (!this.isValid(this.value)) {
      return this.required ? { flags: { valueMissing: true }, message: t.required } : { flags: {}, message: '' };
    }
    const { start, end } = dateDetail(this.value, this.range);
    if (this.min && start < this.min) return { flags: { rangeUnderflow: true }, message: t.min(this.format(this.min)) };
    if (this.max && end > this.max) return { flags: { rangeOverflow: true }, message: t.max(this.format(this.max)) };
    if (this.isDateDisabled?.(start) || this.isDateDisabled?.(end)) {
      return { flags: { customError: true }, message: t.unavailableDate };
    }
    return { flags: {}, message: '' };
  }

  // ---------- Formato ----------

  private isValid(value: string): boolean {
    return this.range ? parseRange(value) !== null : isIsoDate(value);
  }

  private get pattern(): string {
    return datePattern(this.i18n.locale, this.i18n.t.date.letters);
  }

  private format(iso: IsoDate): string {
    return formatNumericDate(iso, this.i18n.locale);
  }

  private get display(): string {
    if (!this.isValid(this.value)) return '';
    const { start, end } = dateDetail(this.value, this.range);
    return this.range ? `${this.format(start)} – ${this.format(end)}` : this.format(start);
  }

  private parse(text: string): string | null {
    if (!this.range) return parseDate(text, this.i18n.locale);
    const r = parseRangeText(text, this.i18n.locale);
    return r && formatRange(r.start, r.end);
  }

  // ---------- Ciclo de vida ----------

  protected willUpdate(changed: PropertyValues): void {
    this.value ??= '';
    // Valor nuevo desde fuera: manda sobre lo que se estuviera escribiendo.
    if (changed.has('value') && this.value && this.hasUpdated) this.draft = null;
    if (this.isDisabled || this.readonly) this.open = false;
    super.willUpdate(changed);
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.open || !this.control || !this.menu) {
      this.floating.hide();
      return;
    }
    this.floating.show(this.control, this.menu, {
      overlap: this.fromKeyOrButton,
      onDetach: () => (this.open = false),
    });
    if (this.focusCalendar) {
      this.focusCalendar = false;
      this.calendar?.focus();
    }
  }

  // ---------- Interacción ----------

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.open = false;
  };

  private openCalendar(focus: boolean) {
    if (this.isDisabled || this.readonly) return;
    this.commitDraft();
    this.open = true;
    this.focusCalendar = this.fromKeyOrButton = focus;
    this.requestUpdate();
  }

  private close(returnFocus: boolean) {
    if (!this.open) return;
    this.open = false;
    if (returnFocus) this.inputEl?.focus();
  }

  private setValue(value: string) {
    this.draft = null;
    if (value === this.value) return;
    this.value = value;
    this.userChanged();
    emitEvent<JvDateChangeDetail>(this, 'jv-change', dateDetail(value, this.range));
  }

  /** Pasa lo escrito a `value`. Si no es una fecha, lo deja a la vista con su error. */
  private commitDraft() {
    if (this.draft === null) return;
    const text = this.draft;
    const value = text.trim() ? this.parse(text) : '';
    if (value !== null) {
      this.setValue(value);
      return;
    }
    this.setValue('');
    this.draft = text;
    this.userChanged();
  }

  private handleInput(e: Event) {
    this.draft = (e.target as HTMLInputElement).value;
    this.userChanged();
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.openCalendar(true);
    } else if (e.key === 'Enter' && !e.isComposing && !this.readonly) {
      this.commitDraft();
      this.open = false;
      if (this.form) implicitSubmit(this.form);
    }
  }

  private handleEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.open) return;
    e.preventDefault();
    e.stopPropagation(); // que no cierre también el modal que lo contiene
    this.close(true);
  }

  /** Al salir con Tab, se cierra. Un clic en una zona sin foco no cuenta como salir. */
  private handleFocusLeave(e: FocusEvent) {
    const next = e.relatedTarget as Node | null;
    if (next && !(e.currentTarget as HTMLElement).contains(next)) this.open = false;
  }

  private handlePick(e: CustomEvent<JvDateChangeDetail>) {
    e.stopPropagation(); // se vuelve a emitir como cambio del campo
    this.setValue(e.detail.value);
    this.close(true);
  }

  private choosePreset(value: string) {
    this.setValue(value);
    this.close(true);
  }

  private isAllowed(iso: IsoDate): boolean {
    return !((this.min && iso < this.min) || (this.max && iso > this.max) || this.isDateDisabled?.(iso));
  }

  private renderPopup() {
    const t = this.i18n.t.date;
    const today = todayIso();
    return html`
      <div class="menu" popover="manual" role="dialog" tabindex="-1" aria-label=${this.label || t.calendar}>
        <div class="popup">
          ${this.presets.length
            ? html`<div class="presets">
                ${this.presets.map(
                  (p) => html`<button
                    type="button"
                    class="preset jv-focus-ring"
                    aria-pressed=${p.value === this.value ? 'true' : 'false'}
                    @click=${() => this.choosePreset(p.value)}
                  >${p.label}</button>`
                )}
              </div>`
            : nothing}
          <div class="main">
            <jv-calendar
              .value=${this.isValid(this.value) ? this.value : ''}
              .range=${this.range}
              .min=${this.min}
              .max=${this.max}
              .isDateDisabled=${this.isDateDisabled}
              @jv-change=${this.handlePick}
            ></jv-calendar>
            ${!this.range && this.isAllowed(today)
              ? html`<div class="footer">
                  <button type="button" class="preset jv-focus-ring" @click=${() => this.choosePreset(today)}>
                    ${t.today}
                  </button>
                </div>`
              : nothing}
          </div>
        </div>
      </div>
    `;
  }

  render() {
    const hasError = Boolean(this.shownError);
    const t = this.i18n.t.date;
    const pattern = this.range ? `${this.pattern} – ${this.pattern}` : this.pattern;
    const locked = this.isDisabled || this.readonly;
    return html`
      <div class="field">
        ${this.renderLabel('input')}
        <div @keydown=${this.handleEscape} @focusout=${this.handleFocusLeave}>
          <div class="control size-${this.size} ${hasError ? 'has-error' : ''} ${this.isDisabled ? 'disabled' : ''}">
            <input
              id="input"
              type="text"
              autocomplete="off"
              placeholder=${this.placeholder || pattern}
              .value=${live(this.draft ?? this.display)}
              ?disabled=${this.isDisabled}
              ?readonly=${this.readonly}
              ?required=${this.required}
              aria-label=${this.hostAriaLabel}
              aria-describedby=${this.describedBy}
              aria-invalid=${hasError ? 'true' : 'false'}
              @input=${this.handleInput}
              @blur=${this.commitDraft}
              @click=${() => this.openCalendar(false)}
              @keydown=${this.handleKeyDown}
            />
            ${this.clearable && (this.value || this.draft) && !locked
              ? html`<button
                  type="button"
                  class="icon-btn jv-focus-ring"
                  aria-label=${t.clear}
                  @click=${() => {
                    this.setValue('');
                    this.inputEl?.focus();
                  }}
                ><jv-icon name="x" size="14"></jv-icon></button>`
              : nothing}
            <button
              type="button"
              class="icon-btn jv-focus-ring"
              aria-label=${t.open}
              aria-haspopup="dialog"
              aria-expanded=${this.open ? 'true' : 'false'}
              ?disabled=${locked}
              @click=${() => (this.open ? this.close(true) : this.openCalendar(true))}
            ><jv-icon name="calendar" size="sm"></jv-icon></button>
          </div>
          ${this.open ? this.renderPopup() : nothing}
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-date-picker': JvDatePicker;
  }
}
