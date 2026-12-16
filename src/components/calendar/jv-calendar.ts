import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import {
  addDays,
  addMonths,
  clampDate,
  dayOf,
  firstWeekday,
  formatIso,
  formatRange,
  isIsoDate,
  monthGrid,
  parseRange,
  todayIso,
  weekday,
  yearOf,
  type IsoDate,
} from '../../utils/dates.js';
import { emitEvent } from '../../utils/events.js';
import '../icon/jv-icon.js';

export interface JvDateChangeDetail {
  /** `AAAA-MM-DD`, o `AAAA-MM-DD/AAAA-MM-DD` con `range`. Vacío si no hay fecha. */
  value: string;
  start: string;
  end: string;
}

/** Descompone un valor en inicio y fin (iguales si es un solo día). */
export function dateDetail(value: string, range: boolean): JvDateChangeDetail {
  if (!range) return { value, start: value, end: value };
  const r = parseRange(value);
  return { value, start: r?.start ?? '', end: r?.end ?? '' };
}

type View = 'days' | 'months' | 'years';

/**
 * Calendario para elegir un día o, con `range`, un intervalo. Es el que abre `jv-date-picker`, pero
 * también sirve suelto en una página.
 *
 * Teclado: flechas por días, Inicio y Fin de la semana, Re Pág y Av Pág por meses (con Mayús, por
 * años) y Enter para elegir. Al pulsar el título se pasa a elegir mes y luego año.
 */
@customElement('jv-calendar')
export class JvCalendar extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  private readonly i18n = new I18nController(this);

  @property({ type: String }) value = '';
  @property({ type: Boolean, reflect: true }) range = false;
  /** Primer y último día permitidos (`AAAA-MM-DD`). */
  @property({ type: String }) min = '';
  @property({ type: String }) max = '';
  /** Días que no se pueden elegir: `(iso) => boolean`. */
  @property({ attribute: false }) isDateDisabled?: (date: IsoDate) => boolean;

  /** Día con el foco; marca también el mes visible. */
  @state() private cursor: IsoDate = todayIso();
  @state() private view: View = 'days';
  /** Primer extremo de un rango a medio elegir. */
  @state() private pending = '';
  @state() private hover = '';
  private focusCursor = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
        user-select: none;
      }

      .calendar {
        width: 17.5rem;
        max-width: 100%;
        font-size: 0.8125rem;
        color: var(--jv-ink, #0f172a);
      }

      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 0.5rem;
      }

      button {
        appearance: none;
        padding: 0;
        font: inherit;
        color: inherit;
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .nav,
      .title {
        height: 32px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .nav {
        width: 32px;
        color: var(--jv-ink-muted, #475569);
      }

      .title {
        padding: 0 0.625rem;
        font-size: 0.875rem;
        font-weight: 600;
      }

      #title::first-letter {
        text-transform: uppercase;
      }

      .nav:hover:not(:disabled),
      button.title:hover {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .nav:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }

      table {
        width: 100%;
        table-layout: fixed;
        border-collapse: collapse;
      }

      th {
        height: 28px;
        padding: 0;
        font-size: 0.72rem;
        font-weight: 500;
        color: var(--jv-ink-muted, #475569);
      }

      td {
        padding: 1px 0;
      }

      .cell {
        width: 100%;
        height: 34px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-variant-numeric: tabular-nums;
      }

      .cell:hover:not([aria-disabled='true']) {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .outside {
        color: var(--jv-ink-subtle, #64748b);
      }

      .today {
        font-weight: 700;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        box-shadow: inset 0 0 0 1px var(--jv-border-strong, #cbd5e1);
      }

      td.between {
        background: var(--jv-primary-soft, #eef2ff);
      }
      td.start:not(.end) {
        background: linear-gradient(90deg, transparent 50%, var(--jv-primary-soft, #eef2ff) 50%);
      }
      td.end:not(.start) {
        background: linear-gradient(90deg, var(--jv-primary-soft, #eef2ff) 50%, transparent 50%);
      }

      td,
      tr {
        background-clip: content-box;
      }

      .cell.selected,
      .cell.selected:hover {
        font-weight: 600;
        color: var(--jv-on-primary, #ffffff);
        background: var(--jv-primary, #4338ca);
        box-shadow: none;
      }

      .cell[aria-disabled='true'] {
        color: var(--jv-ink-subtle, #64748b);
        text-decoration: line-through;
        opacity: 0.5;
        cursor: not-allowed;
      }

      .cell:focus-visible,
      .nav:focus-visible,
      .title:focus-visible {
        outline: 2px solid var(--jv-primary, #4338ca);
        outline-offset: 1px;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.375rem;
      }

      .grid .cell {
        height: 48px;
      }
    `,
  ];

  /** Coloca el foco en el día actual del calendario. */
  focus(): void {
    this.focusCursor = true;
    this.requestUpdate();
  }

  /** Vuelve al mes del valor y descarta un rango a medio elegir. */
  reset(): void {
    const { start } = dateDetail(this.value, this.range);
    this.cursor = clampDate(isIsoDate(start) ? start : todayIso(), this.min, this.max);
    this.view = 'days';
    this.pending = this.hover = '';
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('range')) this.reset();
    else if (changed.has('min') || changed.has('max')) this.cursor = clampDate(this.cursor, this.min, this.max);
  }

  protected updated(): void {
    if (!this.focusCursor) return;
    this.focusCursor = false;
    this.renderRoot.querySelector<HTMLElement>('.cell[tabindex="0"]')?.focus();
  }

  private isDisabled(iso: IsoDate): boolean {
    return Boolean((this.min && iso < this.min) || (this.max && iso > this.max) || this.isDateDisabled?.(iso));
  }

  private moveTo(iso: IsoDate, focus = true) {
    this.cursor = clampDate(iso, this.min, this.max);
    if (this.pending) this.hover = this.cursor;
    this.focusCursor = focus;
  }

  // ---------- Elegir ----------

  private pickDay(iso: IsoDate) {
    if (this.isDisabled(iso)) return;
    this.moveTo(iso);
    if (this.range && !this.pending) {
      this.pending = this.hover = iso;
      return;
    }
    const value = this.range ? formatRange(this.pending, iso) : iso;
    this.pending = this.hover = '';
    this.value = value;
    emitEvent<JvDateChangeDetail>(this, 'jv-change', dateDetail(value, this.range));
    // Quien escucha puede haberse llevado el foco (jv-date-picker lo devuelve al campo).
    this.focusCursor = Boolean(this.shadowRoot!.activeElement);
  }

  private pick(iso: IsoDate) {
    if (this.view === 'days') return this.pickDay(iso);
    this.view = this.view === 'years' ? 'months' : 'days';
    this.moveTo(iso);
  }

  // ---------- Navegación ----------

  /** Meses que avanza la vista con las flechas de la cabecera. */
  private get pageMonths(): number {
    return this.view === 'days' ? 1 : this.view === 'months' ? 12 : 144;
  }

  private page(direction: 1 | -1) {
    this.moveTo(addMonths(this.cursor, this.pageMonths * direction), false);
    // En el límite el botón se deshabilita: el foco no puede quedarse en él.
    if (!this.canPage(direction)) this.focusCursor = true;
  }

  /** ¿Queda algo permitido más allá de lo visible? */
  private canPage(direction: 1 | -1): boolean {
    const limit = direction < 0 ? this.min : this.max;
    if (!limit) return true;
    const size = this.view === 'days' ? 7 : 4;
    const key = (iso: string) => (this.view === 'years' ? Math.floor(yearOf(iso) / 12) : iso.slice(0, size));
    return direction < 0 ? key(limit) < key(this.cursor) : key(limit) > key(this.cursor);
  }

  private handleKeyDown(e: KeyboardEvent) {
    const c = this.cursor;
    let next: IsoDate | undefined;
    if (this.view === 'days') {
      const column = (weekday(c) - firstWeekday(this.i18n.locale) + 7) % 7;
      const moves: Record<string, () => IsoDate> = {
        ArrowLeft: () => addDays(c, -1),
        ArrowRight: () => addDays(c, 1),
        ArrowUp: () => addDays(c, -7),
        ArrowDown: () => addDays(c, 7),
        Home: () => addDays(c, -column),
        End: () => addDays(c, 6 - column),
        PageUp: () => addMonths(c, e.shiftKey ? -12 : -1),
        PageDown: () => addMonths(c, e.shiftKey ? 12 : 1),
      };
      next = moves[e.key]?.();
    } else {
      const unit = this.view === 'months' ? 1 : 12;
      const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3, PageUp: -12, PageDown: 12 }[e.key];
      if (steps) next = addMonths(c, steps * unit);
    }
    if (e.key === 'Escape' && this.pending) {
      this.pending = this.hover = '';
      e.stopPropagation();
      e.preventDefault();
    }
    if (!next) return;
    e.preventDefault();
    this.moveTo(next);
  }

  // ---------- Render ----------

  private renderDays() {
    const { locale } = this.i18n;
    const days = monthGrid(this.cursor, firstWeekday(locale));
    const month = this.cursor.slice(0, 7);
    const today = todayIso();
    const { start: from, end: to } = this.pending
      ? dateDetail(formatRange(this.pending, this.hover || this.pending), true)
      : dateDetail(this.value, this.range);
    const full: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };

    return html`<table role="grid" aria-labelledby="title" aria-multiselectable=${this.range ? 'true' : nothing}>
      <thead>
        <tr>
          ${days.slice(0, 7).map(
            (d) => html`<th scope="col" abbr=${formatIso(d, locale, { weekday: 'long' })}
              >${formatIso(d, locale, { weekday: 'short' }).slice(0, 2)}</th
            >`
          )}
        </tr>
      </thead>
      <tbody>
        ${[0, 1, 2, 3, 4, 5].map(
          (w) => html`<tr>
            ${days.slice(w * 7, w * 7 + 7).map((d) => {
              const start = d === from;
              const end = d === to;
              const between = this.range && Boolean(from && to) && d > from && d < to;
              const classes = [this.range && start ? 'start' : '', this.range && end ? 'end' : '', between ? 'between' : ''];
              return html`<td
                role="gridcell"
                class=${classes.filter(Boolean).join(' ')}
                aria-selected=${start || end || between ? 'true' : 'false'}
              >
                <button
                  type="button"
                  class="cell ${d.startsWith(month) ? '' : 'outside'} ${d === today ? 'today' : ''} ${start || end
                    ? 'selected'
                    : ''}"
                  tabindex=${d === this.cursor ? '0' : '-1'}
                  data-date=${d}
                  aria-label=${formatIso(d, locale, full)}
                  aria-current=${d === today ? 'date' : nothing}
                  aria-disabled=${this.isDisabled(d) ? 'true' : nothing}
                  @click=${() => this.pick(d)}
                  @pointerenter=${() => {
                    if (this.pending) this.hover = d;
                  }}
                >${dayOf(d)}</button>
              </td>`;
            })}
          </tr>`
        )}
      </tbody>
    </table>`;
  }

  /** Vista de meses o de años: doce casillas. */
  private renderGrid() {
    const { locale } = this.i18n;
    const months = this.view === 'months';
    const year = yearOf(this.cursor);
    const size = months ? 7 : 4;
    const { start } = dateDetail(this.value, this.range);
    const first = months ? `${this.cursor.slice(0, 4)}-01-01` : addMonths(`${this.cursor.slice(0, 4)}-01-01`, -(year % 12) * 12);
    return html`<div class="grid" role="group" aria-labelledby="title">
      ${Array.from({ length: 12 }, (_, i) => {
        const cell = addMonths(first, months ? i : i * 12);
        const key = cell.slice(0, size);
        const disabled = Boolean((this.min && key < this.min.slice(0, size)) || (this.max && key > this.max.slice(0, size)));
        // Conserva el día elegido al cambiar de mes o de año.
        const target = addMonths(this.cursor, (months ? i + 1 - Number(this.cursor.slice(5, 7)) : (yearOf(cell) - year) * 12));
        return html`<button
          type="button"
          class="cell ${key === start.slice(0, size) ? 'selected' : ''} ${key === todayIso().slice(0, size) ? 'today' : ''}"
          tabindex=${key === this.cursor.slice(0, size) ? '0' : '-1'}
          aria-label=${formatIso(cell, locale, months ? { month: 'long', year: 'numeric' } : { year: 'numeric' })}
          aria-disabled=${disabled ? 'true' : nothing}
          @click=${() => {
            if (!disabled) this.pick(target);
          }}
        >${formatIso(cell, locale, months ? { month: 'short' } : { year: 'numeric' })}</button>`;
      })}
    </div>`;
  }

  private renderTitle() {
    const { locale } = this.i18n;
    const t = this.i18n.t.date;
    if (this.view === 'years') {
      const first = yearOf(this.cursor) - (yearOf(this.cursor) % 12);
      return html`<span class="title" id="title" aria-live="polite">${first} – ${first + 11}</span>`;
    }
    const days = this.view === 'days';
    const text = formatIso(this.cursor, locale, days ? { month: 'long', year: 'numeric' } : { year: 'numeric' });
    return html`<button
      type="button"
      class="title"
      title=${days ? t.chooseMonth : t.chooseYear}
      @click=${() => {
        this.view = days ? 'months' : 'years';
        this.focusCursor = true; // el título deja de ser un botón en la vista de años
      }}
    ><span id="title" aria-live="polite">${text}</span></button>`;
  }

  render() {
    const t = this.i18n.t.date;
    return html`
      <div class="calendar" @keydown=${this.handleKeyDown}>
        <div class="header">
          <button type="button" class="nav" aria-label=${t.previous} ?disabled=${!this.canPage(-1)} @click=${() => this.page(-1)}
            ><jv-icon name="chevron-left" size="sm"></jv-icon
          ></button>
          ${this.renderTitle()}
          <button type="button" class="nav" aria-label=${t.next} ?disabled=${!this.canPage(1)} @click=${() => this.page(1)}
            ><jv-icon name="chevron-right" size="sm"></jv-icon
          ></button>
        </div>
        ${this.view === 'days' ? this.renderDays() : this.renderGrid()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-calendar': JvCalendar;
  }
}
