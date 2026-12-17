import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { firstWeekday, formatIso, weekday } from '../../utils/dates.js';
import '../button/jv-button.js';
import '../date-picker/jv-date-picker.js';
import '../icon/jv-icon.js';
import '../input/jv-input.js';
import '../modal/jv-modal.js';
import '../number-input/jv-number-input.js';
import '../select/jv-select.js';
import '../switch/jv-switch.js';
import '../textarea/jv-textarea.js';
import '../time-picker/jv-time-picker.js';
import { colorStyles, repeatText, weekdayName, whenText } from './scheduler-shared.js';
import {
  DAY,
  dayAt,
  fromMinutes,
  toItems,
  toMinutes,
  withTimes,
  type JvSchedulerBuiltInField,
  type JvSchedulerColor,
  type JvSchedulerEvent,
  type JvSchedulerField,
  type JvSchedulerRepeat,
  type JvSchedulerResource,
  type JvSchedulerType,
} from './scheduler-logic.js';

const COLORS: JvSchedulerColor[] = ['primary', 'secondary', 'success', 'warning', 'danger', 'info', 'neutral'];

interface Draft {
  title: string;
  start: number;
  /** En los de todo el día, el comienzo del último día. */
  end: number;
  allDay: boolean;
  color: JvSchedulerColor;
  location: string;
  description: string;
  type: string;
  resource: string;
  repeat: JvSchedulerRepeat | null;
  /** Valores de los campos propios. */
  data: Record<string, unknown>;
}

const asRecord = (data: unknown): Record<string, unknown> =>
  data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : {};

/**
 * Interno: ventana de `jv-scheduler` para crear, cambiar o consultar un evento.
 * Avisa con `save`, `remove`, `skip` (quitar un solo día de los que se repiten) y `close`, que no salen del calendario.
 */
@customElement('jv-scheduler-editor')
export class JvSchedulerEditor extends LitElement {
  private readonly i18n = new I18nController(this);

  /** Evento abierto; null si está cerrado. Sin `id`, es uno nuevo. */
  @property({ attribute: false }) event: JvSchedulerEvent | null = null;
  @property({ type: Boolean }) readonly = false;
  /** Repetición que se ha pulsado, si el evento se repite. */
  @property({ type: String }) date = '';
  @property({ attribute: false }) types: JvSchedulerType[] = [];
  @property({ attribute: false }) resources: JvSchedulerResource[] = [];
  @property({ type: String }) resourceLabel = '';
  @property({ type: String }) newLabel = '';
  @property({ attribute: false }) fields: (JvSchedulerBuiltInField | JvSchedulerField)[] = [];

  @state() private draft: Draft | null = null;
  @state() private invalidEnd = false;

  static styles = [
    baseStyles,
    colorStyles,
    css`
      :host {
        display: contents;
      }

      .fields {
        display: grid;
        gap: 1rem;
      }

      .when {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 8.5rem;
        gap: 0.75rem;
      }

      .when.all-day {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      fieldset {
        margin: 0;
        padding: 0;
        border: none;
      }

      legend {
        padding: 0;
        margin-bottom: 0.5rem;
        font-size: 0.8125rem;
        font-weight: 600;
      }

      .colors {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .colors label {
        position: relative;
        width: 28px;
        height: 28px;
        display: grid;
        place-items: center;
        color: var(--jv-surface, #ffffff);
        background: var(--event, currentColor);
        border-radius: 50%;
        cursor: pointer;
      }

      .colors input {
        position: absolute;
        inset: 0;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }

      .colors label:focus-within {
        outline: 2px solid var(--jv-primary, #4338ca);
        outline-offset: 2px;
      }

      .pair {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
        gap: 0.75rem;
      }

      .repeat-more {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 11rem;
        align-items: start;
        gap: 0.75rem;
        margin-top: 0.75rem;
      }

      @media (max-width: 560px) {
        .repeat-more {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      .days {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .days label {
        position: relative;
        min-width: 2.375rem;
        padding: 0.4375rem 0.375rem;
        font-size: 0.75rem;
        font-weight: 600;
        text-align: center;
        color: var(--jv-ink-muted, #475569);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .days label.on {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-primary-soft, #eef2ff);
        border-color: var(--jv-primary, #4338ca);
      }

      .days input {
        position: absolute;
        inset: 0;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }

      .days label:focus-within {
        outline: 2px solid var(--jv-primary, #4338ca);
        outline-offset: 1px;
      }

      .series {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0.625rem 0.75rem;
        font-size: 0.8125rem;
        background: var(--jv-surface-alt, #f1f5f9);
        border-radius: var(--jv-radius-md, 8px);
      }

      .series p {
        margin: 0;
      }

      .dot {
        width: 10px;
        height: 10px;
        margin: 0.3125rem 0.1875rem;
        background: var(--event);
        border-radius: 50%;
      }

      .named dt {
        flex: 0 0 40%;
        color: var(--jv-ink-muted, #475569);
      }

      .footer {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 0.5rem;
      }

      .remove {
        margin-right: auto;
      }

      dl {
        display: grid;
        gap: 0.75rem;
        margin: 0;
        font-size: 0.875rem;
      }

      .row {
        display: flex;
        gap: 0.625rem;
      }

      .row jv-icon {
        margin-top: 0.1rem;
        color: var(--jv-ink-muted, #475569);
      }

      dt {
        flex: none;
      }

      dd {
        margin: 0;
        white-space: pre-line;
        overflow-wrap: anywhere;
      }

      .when-text::first-letter {
        text-transform: uppercase;
      }
    `,
  ];

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has('event')) return;
    this.invalidEnd = false;
    const item = this.event && toItems([this.event])[0];
    // Al consultar se ve el día pulsado; al editar, la serie entera desde su comienzo.
    const shift = item && this.readonly && this.date ? toMinutes(this.date)! - toMinutes(dayAt(item.start))! : 0;
    this.draft = item
      ? {
          title: item.event.title,
          start: item.start + shift,
          end: (item.allDay ? item.end - DAY : item.end) + shift,
          allDay: item.allDay,
          color: item.event.color ?? this.types.find((t) => t.id === item.event.type)?.color ?? 'primary',
          location: item.event.location ?? '',
          description: item.event.description ?? '',
          type: item.event.type ?? (item.event.id ? '' : (this.types[0]?.id ?? '')),
          resource: item.event.resource ?? '',
          repeat: item.event.repeat ?? null,
          data: asRecord(item.event.data),
        }
      : null;
  }

  private notify(name: 'save' | 'remove' | 'skip' | 'close', detail?: JvSchedulerEvent) {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }

  private patch(change: Partial<Draft>) {
    this.draft = { ...this.draft!, ...change };
    this.invalidEnd = false;
  }

  /** Cambiar el inicio mueve también el fin: la duración se mantiene. */
  private setStart(start: number) {
    const d = this.draft!;
    const [before, after] = [weekday(dayAt(d.start)), weekday(dayAt(start))];
    // Si solo se repite el día en que empieza, ese día también se mueve.
    const follows = d.repeat?.days?.length === 1 && d.repeat.days[0] === before;
    const repeat = follows ? { ...d.repeat!, days: [after] } : d.repeat;
    this.patch({ start, end: d.end + start - d.start, repeat });
  }

  private setDate(which: 'start' | 'end', iso: string) {
    const day = toMinutes(iso);
    if (day === null) return;
    const value = day + (this.draft![which] % DAY);
    if (which === 'start') this.setStart(value);
    else this.patch({ end: value });
  }

  private setTime(which: 'start' | 'end', time: string) {
    const value = toMinutes(`${dayAt(this.draft![which])}T${time}`);
    if (value === null) return;
    if (which === 'start') this.setStart(value);
    else this.patch({ end: value });
  }

  private setAllDay(allDay: boolean) {
    const { start, end } = this.draft!;
    const [first, last] = [toMinutes(dayAt(start))!, toMinutes(dayAt(end))!];
    // Al quitar «todo el día» hace falta una hora: de 9:00 a 9:30.
    this.patch(allDay ? { allDay, start: first, end: last } : { allDay, start: first + 540, end: last + 570 });
  }

  private setRepeat(every: string) {
    const d = this.draft!;
    if (!every) return this.patch({ repeat: null });
    const repeat: JvSchedulerRepeat = { ...d.repeat, every: every as JvSchedulerRepeat['every'] };
    if (every === 'week') repeat.days = [weekday(dayAt(d.start))];
    else delete repeat.days;
    this.patch({ repeat });
  }

  private setRepeatDay(day: number, on: boolean) {
    const repeat = this.draft!.repeat!;
    const rest = (repeat.days ?? []).filter((d) => d !== day);
    // Siempre queda uno: sin días no se repetiría nunca.
    if (on || rest.length) this.patch({ repeat: { ...repeat, days: on ? [...rest, day].sort() : rest } });
    else this.requestUpdate();
  }

  private setRepeatUntil(until: string) {
    const repeat = { ...this.draft!.repeat! };
    if (until) repeat.until = until;
    else delete repeat.until;
    this.patch({ repeat });
  }

  /** El título sobra si el tipo ya dice qué es: «Vacaciones». */
  private get titleRequired(): boolean {
    return !this.draft!.type;
  }

  private has(field: JvSchedulerBuiltInField): boolean {
    return this.fields.includes(field);
  }

  private submit(e: Event) {
    e.preventDefault();
    const d = this.draft!;
    if (this.titleRequired && !d.title.trim()) {
      // Solo espacios: se vacía para que el campo pida el título.
      this.patch({ title: '' });
      this.updateComplete.then(() => this.renderRoot.querySelector('form')?.reportValidity());
      return;
    }
    if (d.allDay ? d.end < d.start : d.end <= d.start) {
      this.invalidEnd = true;
      return;
    }
    const event = withTimes(this.event!, d.start, d.allDay ? d.end + DAY : d.end, d.allDay);
    event.title = d.title.trim();
    if (this.has('color')) event.color = d.color;
    for (const key of ['type', 'resource'] as const) {
      if (d[key]) event[key] = d[key];
      else delete event[key];
    }
    if (d.repeat) event.repeat = d.repeat;
    else delete event.repeat;
    const own = this.fields.filter((f): f is JvSchedulerField => typeof f === 'object');
    if (own.length) {
      const data = { ...d.data };
      for (const { key } of own) if (data[key] === '' || data[key] === null || data[key] === undefined) delete data[key];
      event.data = data;
    }
    // Los textos vacíos no se guardan, para no llenar el evento de campos sin valor.
    for (const key of ['location', 'description'] as const) {
      const text = d[key].trim();
      if (text) event[key] = text;
      else delete event[key];
    }
    this.notify('save', event);
  }

  private renderWhen(which: 'start' | 'end') {
    const t = this.i18n.t.scheduler;
    const d = this.draft!;
    const start = which === 'start';
    const error = !start && this.invalidEnd ? t.endBeforeStart : '';
    return html`
      <jv-date-picker
        label=${start ? t.startDate : t.endDate}
        required
        .value=${dayAt(d[which])}
        error=${d.allDay ? error : ''}
        @jv-change=${(e: CustomEvent) => this.setDate(which, e.detail.value)}
      ></jv-date-picker>
      ${d.allDay
        ? nothing
        : html`<jv-time-picker
            label=${start ? t.startTime : t.endTime}
            required
            .value=${fromMinutes(d[which]).slice(11)}
            error=${error}
            @jv-change=${(e: CustomEvent) => this.setTime(which, e.detail.value)}
          ></jv-time-picker>`}
    `;
  }

  private renderPickers() {
    const t = this.i18n.t.scheduler;
    const d = this.draft!;
    if (!this.types.length && !this.resources.length) return nothing;
    return html`<div class="pair">
      ${this.types.length
        ? html`<jv-select
            class="type"
            label=${t.type}
            .options=${this.types.map(({ id, label, icon }) => ({ value: id, label, icon }))}
            .value=${d.type}
            @jv-change=${(e: CustomEvent) => this.patch({ type: e.detail.value })}
          ></jv-select>`
        : nothing}
      ${this.resources.length
        ? html`<jv-select
            class="resource"
            label=${this.resourceLabel || t.resource}
            placeholder=${t.general}
            clearable
            ?searchable=${this.resources.length > 8}
            .options=${this.resources.map(({ id, title }) => ({ value: id, label: title }))}
            .value=${d.resource}
            @jv-change=${(e: CustomEvent) => this.patch({ resource: e.detail.value })}
          ></jv-select>`
        : nothing}
    </div>`;
  }

  private renderRepeat() {
    const { locale } = this.i18n;
    const t = this.i18n.t.scheduler;
    const { repeat } = this.draft!;
    const first = firstWeekday(locale);
    const week = Array.from({ length: 7 }, (_, i) => (first + i) % 7);
    return html`<div>
      <jv-select
        class="repeat"
        label=${t.repeat}
        .options=${(['none', 'day', 'week', 'month', 'year'] as const).map((v) => ({ value: v, label: t.repeatOptions[v] }))}
        .value=${repeat?.every ?? 'none'}
        @jv-change=${(e: CustomEvent) => this.setRepeat(e.detail.value === 'none' ? '' : e.detail.value)}
      ></jv-select>
      ${repeat
        ? html`<div class="repeat-more">
            ${repeat.every === 'week'
              ? html`<fieldset>
                  <legend>${t.repeatDays}</legend>
                  <div class="days">
                    ${week.map((day) => {
                      const on = Boolean(repeat.days?.includes(day));
                      return html`<label class=${on ? 'on' : ''}
                        ><input
                          type="checkbox"
                          aria-label=${weekdayName(day, locale, 'long')}
                          .checked=${live(on)}
                          @change=${(e: Event) => this.setRepeatDay(day, (e.target as HTMLInputElement).checked)}
                        />${weekdayName(day, locale)}</label
                      >`;
                    })}
                  </div>
                </fieldset>`
              : html`<span></span>`}
            <jv-date-picker
              class="until"
              label=${t.repeatUntil}
              clearable
              .value=${repeat.until ?? ''}
              @jv-change=${(e: CustomEvent) => this.setRepeatUntil(e.detail.value)}
            ></jv-date-picker>
          </div>`
        : nothing}
    </div>`;
  }

  private renderOwnField(field: JvSchedulerField) {
    const { key, label, required = false, placeholder = '' } = field;
    const value = this.draft!.data[key];
    const text = value === undefined || value === null ? '' : String(value);
    const set = (next: unknown) => this.patch({ data: { ...this.draft!.data, [key]: next } });
    const changed = (e: CustomEvent) => set(e.detail.value);
    switch (field.type) {
      case 'textarea':
        return html`<jv-textarea data-key=${key} label=${label} rows="2" ?required=${required} placeholder=${placeholder} .value=${text} @jv-input=${changed}></jv-textarea>`;
      case 'number':
        return html`<jv-number-input data-key=${key} label=${label} ?required=${required} placeholder=${placeholder} .value=${typeof value === 'number' ? value : null} @jv-change=${changed}></jv-number-input>`;
      case 'select':
        return html`<jv-select data-key=${key} label=${label} ?required=${required} ?clearable=${!required} placeholder=${placeholder} .options=${field.options ?? []} .value=${text} @jv-change=${changed}></jv-select>`;
      case 'switch':
        return html`<jv-switch data-key=${key} label=${label} .checked=${value === true} @jv-change=${(e: CustomEvent) => set(e.detail.checked)}></jv-switch>`;
      case 'date':
        return html`<jv-date-picker data-key=${key} label=${label} ?required=${required} .value=${text} @jv-change=${changed}></jv-date-picker>`;
      case 'time':
        return html`<jv-time-picker data-key=${key} label=${label} ?required=${required} .value=${text} @jv-change=${changed}></jv-time-picker>`;
      default:
        return html`<jv-input data-key=${key} label=${label} ?required=${required} placeholder=${placeholder} .value=${text} @jv-input=${changed}></jv-input>`;
    }
  }

  private renderField(field: JvSchedulerBuiltInField | JvSchedulerField) {
    const t = this.i18n.t.scheduler;
    const d = this.draft!;
    if (typeof field === 'object') return this.renderOwnField(field);
    if (field === 'repeat') return this.renderRepeat();
    if (field === 'color') return this.renderColors();
    if (field === 'location')
      return html`<jv-input
        label=${t.location}
        .value=${d.location}
        @jv-input=${(e: CustomEvent) => this.patch({ location: e.detail.value })}
      ></jv-input>`;
    return html`<jv-textarea
      label=${t.description}
      rows="2"
      .value=${d.description}
      @jv-input=${(e: CustomEvent) => this.patch({ description: e.detail.value })}
    ></jv-textarea>`;
  }

  /** Aviso de que se cambia la serie, con la salida de quitar solo el día pulsado. */
  private renderSeries() {
    const { locale } = this.i18n;
    const t = this.i18n.t.scheduler;
    if (!this.event!.id || !this.event!.repeat) return nothing;
    return html`<div class="series">
      <p>${t.series}</p>
      ${this.date
        ? html`<jv-button class="skip" size="sm" variant="neutral" @jv-click=${() => this.notify('skip', this.event!)}
            >${t.skipDate(formatIso(this.date, locale, { day: 'numeric', month: 'short' }))}</jv-button
          >`
        : nothing}
    </div>`;
  }

  private renderFields() {
    const t = this.i18n.t.scheduler;
    const d = this.draft!;
    return html`
      <div class="fields">
        ${this.renderSeries()} ${this.renderPickers()}
        <jv-input
          label=${t.eventTitle}
          ?required=${this.titleRequired}
          placeholder=${this.types.find((x) => x.id === d.type)?.label ?? ''}
          autofocus
          .value=${d.title}
          @jv-input=${(e: CustomEvent) => this.patch({ title: e.detail.value })}
        ></jv-input>
        <jv-switch
          label=${t.allDay}
          .checked=${d.allDay}
          @jv-change=${(e: CustomEvent) => this.setAllDay(e.detail.checked)}
        ></jv-switch>
        <div class="when ${d.allDay ? 'all-day' : ''}">${this.renderWhen('start')} ${this.renderWhen('end')}</div>
        ${this.fields.map((f) => this.renderField(f))}
      </div>
    `;
  }

  private renderColors() {
    const t = this.i18n.t.scheduler;
    const d = this.draft!;
    return html`<fieldset>
          <legend>${t.color}</legend>
          <div class="colors">
            ${COLORS.map(
              (c) => html`<label class="color-${c}" title=${t.colors[c]}>
                <input
                  type="radio"
                  name="color"
                  aria-label=${t.colors[c]}
                  .checked=${d.color === c}
                  @change=${() => this.patch({ color: c })}
                />
                ${d.color === c ? html`<jv-icon name="check" size="sm" stroke-width="3"></jv-icon>` : nothing}
              </label>`
            )}
          </div>
        </fieldset>`;
  }

  private renderDetails() {
    const { locale } = this.i18n;
    const t = this.i18n.t.scheduler;
    const d = this.draft!;
    const when = whenText({ ...d, end: d.allDay ? d.end + DAY : d.end }, locale, t);
    const type = this.types.find((x) => x.id === d.type);
    const resource = this.resources.find((x) => x.id === d.resource);
    const named = (label: string, text: string) =>
      text ? html`<div class="row named"><dt>${label}</dt><dd>${text}</dd></div>` : nothing;
    const row = (icon: string, label: string, text: string, className = '') =>
      text
        ? html`<div class="row">
            <dt><jv-icon name=${icon} size="sm" label=${label}></jv-icon></dt>
            <dd class=${className}>${text}</dd>
          </div>`
        : nothing;
    return html`<dl>
      ${type && this.draft!.title
        ? html`<div class="row">
            <dt aria-label=${t.type}><div class="dot color-${d.color}"></div></dt>
            <dd>${type.label}</dd>
          </div>`
        : nothing}
      ${row('clock', t.when, [when, this.event!.repeat ? repeatText(this.event!, locale, t) : ''].filter(Boolean).join('\n'), 'when-text')}
      ${row('map-pin', t.location, d.location)} ${row('info', t.description, d.description)}
      ${resource ? named(this.resourceLabel || t.resource, resource.title) : nothing}
      ${this.fields.map((f) => (typeof f === 'object' ? named(f.label, this.ownText(f)) : nothing))}
    </dl>`;
  }

  /** Valor de un campo propio, como se lee. */
  private ownText(field: JvSchedulerField): string {
    const { locale } = this.i18n;
    const t = this.i18n.t.scheduler;
    const value = this.draft!.data[field.key];
    if (value === undefined || value === null || value === '') return '';
    if (typeof value === 'boolean') return value ? t.yes : t.no;
    if (typeof value === 'number') return value.toLocaleString(locale);
    if (field.type === 'date') return formatIso(String(value), locale, { day: 'numeric', month: 'long', year: 'numeric' });
    return field.options?.find((o) => o.value === value)?.label ?? String(value);
  }

  render() {
    if (!this.draft) return nothing;
    const t = this.i18n.t;
    const isNew = !this.event!.id;
    const stop = (e: Event) => e.stopPropagation();
    const modal = html`<jv-modal
          open
          size=${this.readonly ? 'sm' : 'md'}
          title=${this.readonly ? this.draft.title || this.types.find((x) => x.id === this.draft!.type)?.label || '' : isNew ? this.newLabel || t.scheduler.newEvent : t.scheduler.editEvent}
          close-on-backdrop=${this.readonly ? 'true' : 'false'}
          @jv-close=${() => this.notify('close')}
        >
          ${this.readonly ? this.renderDetails() : this.renderFields()}
          <div slot="footer" class="footer">
            ${this.readonly
              ? html`<jv-button variant="neutral" @jv-click=${() => this.notify('close')}>${t.common.close}</jv-button>`
              : html`
                  ${isNew
                    ? nothing
                    : html`<jv-button class="remove" variant="ghost" @jv-click=${() => this.notify('remove', this.event!)}
                        >${t.common.delete}</jv-button
                      >`}
                  <jv-button variant="neutral" @jv-click=${() => this.notify('close')}>${t.common.cancel}</jv-button>
                  <jv-button type="submit">${t.scheduler.save}</jv-button>
                `}
          </div>
        </jv-modal>`;
    return html`<div @jv-click=${stop} @jv-input=${stop} @jv-change=${stop} @jv-close=${stop} @jv-cancel=${stop}>
      ${this.readonly ? modal : html`<form @submit=${this.submit}>${modal}</form>`}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-scheduler-editor': JvSchedulerEditor;
  }
}
