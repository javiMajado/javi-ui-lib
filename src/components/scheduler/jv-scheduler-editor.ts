import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { formatIso } from '../../utils/dates.js';
import '../button/jv-button.js';
import '../date-picker/jv-date-picker.js';
import '../icon/jv-icon.js';
import '../input/jv-input.js';
import '../modal/jv-modal.js';
import '../select/jv-select.js';
import type { JvSelectOption } from '../select/jv-select.js';
import '../switch/jv-switch.js';
import '../textarea/jv-textarea.js';
import { colorStyles, formatTime } from './scheduler-shared.js';
import {
  DAY,
  dayAt,
  fromMinutes,
  toItems,
  toMinutes,
  withTimes,
  type JvSchedulerColor,
  type JvSchedulerEvent,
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
}

/**
 * Interno: ventana de `jv-scheduler` para crear, cambiar o consultar un evento.
 * Avisa con `save`, `remove` y `close`, que no salen del calendario.
 */
@customElement('jv-scheduler-editor')
export class JvSchedulerEditor extends LitElement {
  private readonly i18n = new I18nController(this);

  /** Evento abierto; null si está cerrado. Sin `id`, es uno nuevo. */
  @property({ attribute: false }) event: JvSchedulerEvent | null = null;
  @property({ type: Boolean }) readonly = false;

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
    this.draft = item
      ? {
          title: item.event.title,
          start: item.start,
          end: item.allDay ? item.end - DAY : item.end,
          allDay: item.allDay,
          color: item.event.color ?? 'primary',
          location: item.event.location ?? '',
          description: item.event.description ?? '',
        }
      : null;
  }

  private notify(name: 'save' | 'remove' | 'close', detail?: JvSchedulerEvent) {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }

  private patch(change: Partial<Draft>) {
    this.draft = { ...this.draft!, ...change };
    this.invalidEnd = false;
  }

  /** Cambiar el inicio mueve también el fin: la duración se mantiene. */
  private setStart(start: number) {
    this.patch({ start, end: this.draft!.end + start - this.draft!.start });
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

  private submit(e: Event) {
    e.preventDefault();
    const d = this.draft!;
    if (!d.title.trim()) {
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
    event.color = d.color;
    // Los textos vacíos no se guardan, para no llenar el evento de campos sin valor.
    for (const key of ['location', 'description'] as const) {
      const text = d[key].trim();
      if (text) event[key] = text;
      else delete event[key];
    }
    this.notify('save', event);
  }

  private timeOptions(current: number): JvSelectOption[] {
    const times = new Set([...Array(96).keys()].map((i) => i * 15).concat(current % DAY));
    return [...times]
      .sort((a, b) => a - b)
      .map((m) => ({ value: fromMinutes(m).slice(11), label: formatTime(m, this.i18n.locale) }));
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
        : html`<jv-select
            label=${start ? t.startTime : t.endTime}
            .options=${this.timeOptions(d[which])}
            .value=${fromMinutes(d[which]).slice(11)}
            error=${error}
            @jv-change=${(e: CustomEvent) => this.setTime(which, e.detail.value)}
          ></jv-select>`}
    `;
  }

  private renderFields() {
    const t = this.i18n.t.scheduler;
    const d = this.draft!;
    return html`
      <div class="fields">
        <jv-input
          label=${t.eventTitle}
          required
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
        <jv-input
          label=${t.location}
          .value=${d.location}
          @jv-input=${(e: CustomEvent) => this.patch({ location: e.detail.value })}
        ></jv-input>
        <jv-textarea
          label=${t.description}
          rows="2"
          .value=${d.description}
          @jv-input=${(e: CustomEvent) => this.patch({ description: e.detail.value })}
        ></jv-textarea>
        <fieldset>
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
        </fieldset>
      </div>
    `;
  }

  private renderDetails() {
    const { locale } = this.i18n;
    const t = this.i18n.t.scheduler;
    const d = this.draft!;
    const date = (m: number) => formatIso(dayAt(m), locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const sameDay = dayAt(d.start) === dayAt(d.end);
    const when = d.allDay
      ? `${sameDay ? date(d.start) : `${date(d.start)} – ${date(d.end)}`} · ${t.allDay}`
      : sameDay
        ? `${date(d.start)}, ${formatTime(d.start, locale)} – ${formatTime(d.end, locale)}`
        : `${date(d.start)}, ${formatTime(d.start, locale)} – ${date(d.end)}, ${formatTime(d.end, locale)}`;
    const row = (icon: string, label: string, text: string, className = '') =>
      text
        ? html`<div class="row">
            <dt><jv-icon name=${icon} size="sm" label=${label}></jv-icon></dt>
            <dd class=${className}>${text}</dd>
          </div>`
        : nothing;
    return html`<dl>
      ${row('clock', t.when, when, 'when-text')} ${row('map-pin', t.location, d.location)}
      ${row('info', t.description, d.description)}
    </dl>`;
  }

  render() {
    if (!this.draft) return nothing;
    const t = this.i18n.t;
    const isNew = !this.event!.id;
    const stop = (e: Event) => e.stopPropagation();
    const modal = html`<jv-modal
          open
          size=${this.readonly ? 'sm' : 'md'}
          title=${this.readonly ? this.draft.title : isNew ? t.scheduler.newEvent : t.scheduler.editEvent}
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
