import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { controlStyles, menuStyles } from '../../styles/field.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { FloatingController } from '../../utils/floating.js';
import { JvFormControl, fieldStyles, type JvValidityResult } from '../../utils/form-control.js';
import { implicitSubmit } from '../../utils/form-submit.js';
import { formatIsoTime, isIsoTime, parseTime, timeSlots, timeToMinutes, type IsoTime } from '../../utils/times.js';
import '../icon/jv-icon.js';

/**
 * Campo de hora: se escribe a mano («930», «9:30», «9:30 pm») o se elige en la lista.
 *
 * - `value` es texto de 24 horas sin zona horaria: `09:30`. El usuario la lee en el formato de su idioma.
 * - `step` son los minutos entre las horas de la lista; escribiendo se puede poner cualquiera.
 * - Teclado: flechas para recorrer la lista, Enter para elegir y Escape para cerrarla.
 *
 * Para fecha y hora, ponlo junto a un `jv-date-picker`.
 */
@customElement('jv-time-picker')
export class JvTimePicker extends JvFormControl {
  @property({ type: String }) value = '';
  /** Primera y última hora permitidas (`HH:mm`). */
  @property({ type: String }) min = '';
  @property({ type: String }) max = '';
  /** Minutos entre las horas de la lista. */
  @property({ type: Number }) step = 15;
  @property({ type: String }) placeholder = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean }) clearable = false;

  @state() private open = false;
  /** Lo que se está escribiendo; null cuando se muestra `value`. */
  @state() private draft: string | null = null;
  @state() private active = -1;

  @query('input') private inputEl!: HTMLInputElement | null;
  @query('.control') private control!: HTMLElement | null;
  @query('.menu') private menu!: HTMLElement | null;

  private readonly floating = new FloatingController(this);

  static styles = [
    baseStyles,
    fieldStyles,
    controlStyles,
    menuStyles,
    css`
      :host {
        display: block;
      }

      input,
      .option {
        font-variant-numeric: tabular-nums;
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
    return isIsoTime(this.value) ? this.value : '';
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
    if (this.draft?.trim() && parseTime(this.draft) === null) {
      return { flags: { badInput: true }, message: t.invalidTime(this.format('09:30')) };
    }
    if (!isIsoTime(this.value)) {
      return this.required ? { flags: { valueMissing: true }, message: t.required } : { flags: {}, message: '' };
    }
    if (isIsoTime(this.min) && this.value < this.min) {
      return { flags: { rangeUnderflow: true }, message: t.min(this.format(this.min)) };
    }
    if (isIsoTime(this.max) && this.value > this.max) {
      return { flags: { rangeOverflow: true }, message: t.max(this.format(this.max)) };
    }
    return { flags: {}, message: '' };
  }

  private format(time: IsoTime): string {
    return formatIsoTime(time, this.i18n.locale);
  }

  private get slots(): IsoTime[] {
    return timeSlots(this.step, this.min, this.max);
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
      matchWidth: true,
      maxHeight: 260,
      scroller: this.menu.querySelector<HTMLElement>('.list'),
      onDetach: () => (this.open = false),
    });
    const keys = changed as Map<string, unknown>;
    if (!keys.has('open') && !keys.has('active')) return;
    const option = this.menu.querySelector<HTMLElement>('.option.active');
    option?.scrollIntoView?.({ block: keys.has('open') ? 'center' : 'nearest' });
  }

  // ---------- Interacción ----------

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.open = false;
  };

  private openList() {
    if (this.open || this.isDisabled || this.readonly) return;
    this.open = true;
    this.pointTo((this.draft !== null && parseTime(this.draft)) || this.value);
  }

  /** Señala la hora de la lista más cercana; sin hora, el comienzo de la jornada. */
  private pointTo(time: string) {
    const target = timeToMinutes(isIsoTime(time) ? time : '09:00');
    const gap = (s: IsoTime) => Math.abs(timeToMinutes(s) - target);
    this.active = this.slots.reduce((best, s, i, all) => (best < 0 || gap(s) < gap(all[best]) ? i : best), -1);
  }

  private setValue(value: string) {
    this.draft = null;
    if (value === this.value) return;
    this.value = value;
    this.userChanged();
    emitEvent(this, 'jv-change', { value });
  }

  /** Pasa lo escrito a `value`. Si no es una hora, lo deja a la vista con su error. */
  private commitDraft() {
    if (this.draft === null) return;
    const text = this.draft;
    const value = text.trim() ? parseTime(text) : '';
    this.setValue(value ?? '');
    if (value !== null) return;
    this.draft = text;
    this.userChanged();
  }

  private handleInput(e: Event) {
    this.draft = (e.target as HTMLInputElement).value;
    this.userChanged();
    this.open = true;
    this.pointTo(parseTime(this.draft) ?? '');
  }

  private choose(time: IsoTime) {
    this.setValue(time);
    this.open = false;
    this.inputEl?.focus();
  }

  private handleKeyDown(e: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 4, PageUp: -4 }[e.key];
    if (step && !this.readonly) {
      e.preventDefault();
      if (!this.open) return this.openList();
      this.active = Math.min(this.slots.length - 1, Math.max(0, this.active + step));
      // Lo señalado pasa a ser lo elegido al pulsar Enter, no lo que se había escrito.
      this.draft = null;
    } else if (e.key === 'Escape' && this.open) {
      e.preventDefault();
      e.stopPropagation(); // que no cierre también el modal que lo contiene
      this.open = false;
    } else if (e.key === 'Enter' && !e.isComposing && !this.readonly) {
      // Lo escrito manda: «9:05» no debe acabar en la hora más cercana de la lista.
      if (this.open && this.draft === null && this.slots[this.active]) {
        e.preventDefault();
        this.choose(this.slots[this.active]);
        return;
      }
      this.commitDraft();
      this.open = false;
      if (this.form) implicitSubmit(this.form);
    }
  }

  private handleBlur() {
    this.open = false;
    this.commitDraft();
  }

  render() {
    const hasError = Boolean(this.shownError);
    const t = this.i18n.t.time;
    const locked = this.isDisabled || this.readonly;
    const text = this.draft ?? (isIsoTime(this.value) ? this.format(this.value) : '');
    const slots = this.open ? this.slots : [];
    const keepFocus = (e: Event) => e.preventDefault();
    return html`
      <div class="field">
        ${this.renderLabel('input')}
        <div class="control size-${this.size} ${hasError ? 'has-error' : ''} ${this.isDisabled ? 'disabled' : ''}">
          <input
            id="input"
            type="text"
            autocomplete="off"
            role="combobox"
            aria-expanded=${this.open ? 'true' : 'false'}
            aria-controls=${this.open ? 'list' : nothing}
            aria-autocomplete="none"
            aria-activedescendant=${this.open && slots[this.active] ? `option-${this.active}` : nothing}
            placeholder=${this.placeholder || this.format('09:30')}
            .value=${live(text)}
            ?disabled=${this.isDisabled}
            ?readonly=${this.readonly}
            ?required=${this.required}
            aria-label=${this.hostAriaLabel}
            aria-describedby=${this.describedBy}
            aria-invalid=${hasError ? 'true' : 'false'}
            @input=${this.handleInput}
            @click=${() => {
              // Al abrirla, lo siguiente que se escribe sustituye a la hora que había.
              if (!this.open && !locked) this.inputEl?.select();
              this.openList();
            }}
            @blur=${this.handleBlur}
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
            class="icon-btn"
            tabindex="-1"
            aria-label=${t.open}
            ?disabled=${locked}
            @mousedown=${keepFocus}
            @click=${() => {
              this.inputEl?.focus();
              if (this.open) this.open = false;
              else this.openList();
            }}
          ><jv-icon name="clock" size="sm"></jv-icon></button>
        </div>
        ${this.open
          ? html`<div class="menu" popover="manual" @mousedown=${keepFocus}>
              <div class="list" id="list" role="listbox" aria-label=${this.label || t.open}>
                ${slots.map(
                  (s, i) => html`<div
                    id="option-${i}"
                    role="option"
                    class="option ${s === this.value ? 'selected' : ''} ${i === this.active ? 'active' : ''}"
                    aria-selected=${s === this.value ? 'true' : 'false'}
                    @click=${() => this.choose(s)}
                  >${this.format(s)}</div>`
                )}
              </div>
            </div>`
          : nothing}
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-time-picker': JvTimePicker;
  }
}
