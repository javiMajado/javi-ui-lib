import { LitElement, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { dayOf, firstWeekday, formatIso, isIsoDate, todayIso, type IsoDate } from '../../utils/dates.js';
import { emitEvent } from '../../utils/events.js';
import '../button/jv-button.js';
import '../empty/jv-empty.js';
import '../icon/jv-icon.js';
import '../select/jv-select.js';
import './jv-scheduler-editor.js';
import { colorStyles, formatTime } from './scheduler-shared.js';
import { schedulerStyles } from './scheduler-styles.js';
import {
  DAY,
  MIN_BLOCK,
  dayAt,
  fromMinutes,
  hourRange,
  inRange,
  layoutDay,
  layoutLanes,
  moveDate,
  nowMinutes,
  spansDays,
  toItems,
  toMinutes,
  visibleDays,
  withTimes,
  type DaySegment,
  type JvSchedulerEvent,
  type JvSchedulerView,
  type LaneSegment,
  type SchedulerItem,
} from './scheduler-logic.js';

export type { JvSchedulerColor, JvSchedulerEvent, JvSchedulerView } from './scheduler-logic.js';

export type JvSchedulerSize = 'sm' | 'md' | 'lg';

export interface JvSchedulerRangeDetail {
  view: JvSchedulerView;
  /** Primer y último día visibles (`AAAA-MM-DD`). */
  start: string;
  end: string;
}

export interface JvSchedulerSlotDetail {
  start: string;
  end: string;
  allDay: boolean;
}

export interface JvSchedulerEventDetail {
  event: JvSchedulerEvent;
  /** La lista completa, con el cambio aplicado. */
  events: JvSchedulerEvent[];
}

export interface JvSchedulerChangeDetail extends JvSchedulerEventDetail {
  /** El evento antes del cambio. */
  previous: JvSchedulerEvent;
}

const VIEWS: JvSchedulerView[] = ['month', 'week', 'workweek', 'day', 'agenda'];

/** Píxeles que ocupa una hora en cada tamaño. */
const HOUR_HEIGHT: Record<JvSchedulerSize, number> = { sm: 40, md: 52, lg: 72 };
/** Alto de cada línea de evento en la vista de mes, con su separación. */
const LANE_HEIGHT: Record<JvSchedulerSize, number> = { sm: 20, md: 23, lg: 28 };

/** Los movimientos con el ratón van de cuarto en cuarto de hora. */
const SNAP = 15;
const DEFAULT_DURATION = 30;
/** Ancho por debajo del cual la vista de mes enseña puntos en vez de títulos. */
const COMPACT_WIDTH = 520;

interface Drag {
  mode: 'create' | 'move' | 'resize';
  /** En qué rejilla empezó: la de horas o la de días. */
  unit: 'time' | 'day';
  item?: SchedulerItem;
  /** Momento bajo el puntero al empezar. */
  origin: number;
  x: number;
  y: number;
  /** Ya se ha movido lo suficiente para no ser un clic. */
  active: boolean;
  start: number;
  end: number;
}

/**
 * Calendario de eventos y reuniones, con vistas de mes, semana, semana laborable, día y agenda.
 *
 * Con `editable`, al pulsar un hueco (o arrastrar sobre varios) se abre un formulario para crear un
 * evento; los que hay se abren para cambiarlos o eliminarlos, y con el ratón se mueven y se alargan.
 * El componente actualiza `events` y avisa con `jv-event-add`, `jv-event-change` y `jv-event-delete`:
 * si se cancelan, el cambio no se aplica.
 *
 * - `jv-slot-click`: se pulsa un hueco (con `editable`). Cancélalo para usar tu propio formulario.
 * - `jv-event-click`: se pulsa un evento. Cancélalo para que no se abra su ventana.
 * - `jv-range-change`: cambian los días visibles, también al empezar. Sirve para pedir los eventos.
 *
 * No repite eventos: para una reunión semanal, añade uno por cada día.
 *
 * Para elegir una fecha en un formulario, usa `jv-date-picker` o `jv-calendar`.
 *
 * Cada `size` tiene su altura; para otra, dásela con CSS (`style="height: 100%"`). El slot `actions`
 * añade botones a la cabecera.
 */
@customElement('jv-scheduler')
export class JvScheduler extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ attribute: false }) events: JvSchedulerEvent[] = [];
  @property({ type: String, reflect: true }) view: JvSchedulerView = 'week';
  /** Día de referencia (`AAAA-MM-DD`): se ve su mes, su semana… Vacío: hoy. */
  @property({ type: String }) date = '';
  @property({ type: String, reflect: true }) size: JvSchedulerSize = 'md';
  /** Permite crear, cambiar, mover y eliminar eventos. */
  @property({ type: Boolean, reflect: true }) editable = false;
  /** Vistas que se pueden elegir; por defecto, todas. Como atributo, separadas por comas. Con una sola, no hay selector. */
  @property({
    converter: { fromAttribute: (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean) },
  })
  views: JvSchedulerView[] = VIEWS;
  /** Primera y última hora visibles (0–24). Se amplían si hay eventos fuera. */
  @property({ type: Number, attribute: 'start-hour' }) startHour = 0;
  @property({ type: Number, attribute: 'end-hour' }) endHour = 24;

  /** Evento abierto en la ventana; sin `id`, es uno nuevo. */
  @state() private editing: JvSchedulerEvent | null = null;
  @state() private drag: Drag | null = null;
  @state() private now = nowMinutes();
  @state() private width = 0;
  /** Líneas de eventos que caben en cada semana de la vista de mes. */
  @state() private monthLanes = 3;

  private items: SchedulerItem[] = [];
  private days: IsoDate[] = [];
  private lastRange = '';
  /** El navegador lanza un clic al soltar tras arrastrar: ese no cuenta. */
  private ignoreClick = false;
  private clock?: ReturnType<typeof setInterval>;
  private resizes?: ResizeObserver;

  static styles = [baseStyles, colorStyles, schedulerStyles];

  // ---------- Ciclo de vida ----------

  connectedCallback(): void {
    super.connectedCallback();
    this.now = nowMinutes();
    this.clock = setInterval(() => (this.now = nowMinutes()), 30_000);
    if (typeof ResizeObserver === 'function') {
      this.resizes = new ResizeObserver(() => this.measure());
      this.resizes.observe(this);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.clock);
    this.resizes?.disconnect();
    this.endDrag();
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('events')) this.items = toItems(this.events ?? []);
    this.days = visibleDays(this.currentView, this.currentDate, firstWeekday(this.i18n.locale));
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has('view')) this.scrollToStart();
    this.measure();
    const detail: JvSchedulerRangeDetail = {
      view: this.currentView,
      start: this.days[0],
      end: this.days[this.days.length - 1],
    };
    const range = Object.values(detail).join();
    if (range === this.lastRange) return;
    this.lastRange = range;
    emitEvent<JvSchedulerRangeDetail>(this, 'jv-range-change', detail);
  }

  private get currentView(): JvSchedulerView {
    return VIEWS.includes(this.view) ? this.view : 'week';
  }

  private get currentDate(): IsoDate {
    return isIsoDate(this.date) ? this.date : todayIso();
  }

  private get hours(): { from: number; to: number } {
    return hourRange(this.timed(this.items), this.days, this.startHour, this.endHour);
  }

  private get compact(): boolean {
    return this.size === 'sm' || (this.width > 0 && this.width < COMPACT_WIDTH);
  }

  private measure() {
    this.width = this.clientWidth;
    const week = this.renderRoot.querySelector<HTMLElement>('.week');
    if (!week?.clientHeight) return;
    const free = week.clientHeight - week.querySelector<HTMLElement>('.number')!.offsetHeight - 8;
    this.monthLanes = Math.max(1, Math.floor(free / LANE_HEIGHT[this.sizeKey]));
  }

  private get sizeKey(): JvSchedulerSize {
    return this.size in HOUR_HEIGHT ? this.size : 'md';
  }

  /** Deja a la vista el comienzo de la jornada, o el primer evento si empieza antes. */
  private scrollToStart() {
    const body = this.renderRoot.querySelector<HTMLElement>('.hours-body');
    const scroller = this.renderRoot.querySelector<HTMLElement>('.scroll');
    if (!body || !scroller) return;
    const { from } = this.hours;
    const starts = this.days.flatMap((d) => layoutDay(this.timed(this.items), d).filter((s) => !s.before).map((s) => s.start));
    const first = Math.min(8 * 60, ...starts);
    scroller.scrollTop = ((first - from * 60) / 60) * HOUR_HEIGHT[this.sizeKey] - 8;
    // En pantallas estrechas no caben todos los días: se empieza por hoy.
    const today = body.querySelector<HTMLElement>('.is-today');
    if (today) scroller.scrollLeft = today.offsetLeft - body.querySelector<HTMLElement>('.gutter')!.offsetWidth;
  }

  // ---------- Navegación ----------

  /** Va a una fecha (`AAAA-MM-DD`) y, si se indica, a otra vista. */
  public goTo(date: string, view: JvSchedulerView = this.currentView): void {
    this.date = date;
    this.view = view;
  }

  private page(direction: 1 | -1) {
    this.date = moveDate(this.currentView, this.currentDate, direction);
  }

  private openDay(day: IsoDate) {
    if (this.views.includes('day')) this.goTo(day, 'day');
    else this.date = day;
  }

  // ---------- Cambios ----------

  /** Abre el formulario de un evento nuevo. Sin fecha, propone la próxima media hora. */
  public create(start?: string, end?: string): void {
    if (!this.editable) return;
    const given = toMinutes(start);
    const allDay = given !== null && !/\d[T ]\d/.test(start!);
    let from = given;
    if (from === null) {
      const today = todayIso();
      const next = Math.ceil((this.now + 1) / 30) * 30;
      // En otra semana o mes no tiene sentido proponer hoy.
      from = this.days.includes(today) ? next : toMinutes(this.currentDate)! + 9 * 60;
    }
    const to = toMinutes(end);
    const until = to === null ? from + (allDay ? DAY : DEFAULT_DURATION) : to + (allDay ? DAY : 0);
    this.openSlot(from, until, allDay);
  }

  private openSlot(start: number, end: number, allDay: boolean) {
    this.editing = withTimes({ id: '', title: '', start: '' }, start, end, allDay);
  }

  private clickSlot(start: number, end: number, allDay: boolean) {
    const { start: s, end: e } = withTimes({ id: '', title: '', start: '' }, start, end, allDay);
    const detail: JvSchedulerSlotDetail = { start: s, end: e!, allDay };
    if (emitEvent<JvSchedulerSlotDetail>(this, 'jv-slot-click', detail, { cancelable: true }).defaultPrevented) return;
    this.openSlot(start, end, allDay);
  }

  private clickEvent(event: JvSchedulerEvent) {
    if (this.ignoreClick) return;
    if (emitEvent(this, 'jv-event-click', { event }, { cancelable: true }).defaultPrevented) return;
    this.editing = event;
  }

  private canEdit(event: JvSchedulerEvent): boolean {
    return this.editable && !event.readonly;
  }

  /** Aplica el cambio, salvo que la aplicación lo haya cancelado. */
  private apply(e: CustomEvent<JvSchedulerEventDetail>) {
    if (!e.defaultPrevented) this.events = e.detail.events;
  }

  /** Cierra la ventana sin perder el foco: si ya no está donde se abrió, va al evento. */
  private closeEditor(id = this.editing?.id) {
    this.editing = null;
    setTimeout(() => {
      if (!this.isConnected || (document.activeElement && document.activeElement !== document.body)) return;
      const events = [...this.renderRoot.querySelectorAll<HTMLElement>('.event')];
      const target = events.find((b) => b.dataset.id === id) ?? this.renderRoot.querySelector<HTMLElement>('.new');
      target?.focus({ preventScroll: true });
    });
  }

  private save(event: JvSchedulerEvent) {
    if (!event.id) {
      const added = { ...event, id: newId() };
      const detail: JvSchedulerEventDetail = { event: added, events: [...this.events, added] };
      this.apply(emitEvent<JvSchedulerEventDetail>(this, 'jv-event-add', detail, { cancelable: true }));
      return this.closeEditor(added.id);
    }
    this.change(this.editing!, event);
    this.closeEditor();
  }

  private change(previous: JvSchedulerEvent, event: JvSchedulerEvent) {
    const detail: JvSchedulerChangeDetail = {
      event,
      previous,
      events: this.events.map((e) => (e.id === event.id ? event : e)),
    };
    this.apply(emitEvent<JvSchedulerChangeDetail>(this, 'jv-event-change', detail, { cancelable: true }));
  }

  private deleteEvent(event: JvSchedulerEvent) {
    const detail: JvSchedulerEventDetail = { event, events: this.events.filter((e) => e.id !== event.id) };
    this.apply(emitEvent<JvSchedulerEventDetail>(this, 'jv-event-delete', detail, { cancelable: true }));
    this.closeEditor();
  }

  // ---------- Ratón ----------

  /** Momento bajo el puntero: con minutos en la rejilla de horas, o el comienzo del día. */
  private timeAt(x: number, y: number, unit: Drag['unit']): number | null {
    const cells = [...this.renderRoot.querySelectorAll<HTMLElement>(unit === 'time' ? '.column' : '.cell')];
    if (!cells.length) return null;
    const rects = cells.map((c) => c.getBoundingClientRect());
    // Fuera de la rejilla cuenta la casilla más cercana.
    const distance = (r: DOMRect) =>
      Math.max(r.left - x, 0, x - r.right) + (unit === 'day' ? Math.max(r.top - y, 0, y - r.bottom) : 0);
    const i = rects.reduce((best, r, at) => (distance(r) < distance(rects[best]) ? at : best), 0);
    const day = toMinutes(cells[i].dataset.day)!;
    if (unit === 'day') return day;
    const { from, to } = this.hours;
    const minutes = from * 60 + ((y - rects[i].top) / HOUR_HEIGHT[this.sizeKey]) * 60;
    return day + Math.min(to * 60, Math.max(from * 60, minutes));
  }

  /**
   * Empieza a arrastrar. Solo con ratón o lápiz: con el dedo, ese gesto es el scroll, y los mismos
   * cambios se hacen desde el formulario.
   */
  private startDrag(e: PointerEvent, mode: Drag['mode'], unit: Drag['unit'], item?: SchedulerItem) {
    this.ignoreClick = false;
    if (e.button !== 0 || e.pointerType === 'touch' || (item ? !this.canEdit(item.event) : !this.editable)) return;
    // El mismo gesto llega también a la rejilla que hay debajo del evento.
    if (!item && (e.target as Element).closest('button, .handle')) return;
    const origin = this.timeAt(e.clientX, e.clientY, unit);
    if (origin === null) return;
    this.drag = {
      mode,
      unit,
      item,
      origin,
      x: e.clientX,
      y: e.clientY,
      active: false,
      start: item?.start ?? origin,
      end: item?.end ?? origin,
    };
    // En la ventana y no en el bloque: al cambiar de día, el bloque se vuelve a crear.
    window.addEventListener('pointermove', this.moveDrag);
    window.addEventListener('pointerup', this.dropDrag);
    window.addEventListener('pointercancel', this.endDrag);
    window.addEventListener('keydown', this.escapeDrag, true);
  }

  private moveDrag = (e: PointerEvent) => {
    const d = this.drag!;
    if (!d.active && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    e.preventDefault();
    this.autoScroll(e.clientY);
    // Al crear por horas se sigue en el día de partida.
    const x = d.mode === 'create' && d.unit === 'time' ? d.x : e.clientX;
    const at = this.timeAt(x, e.clientY, d.unit);
    if (at === null) return;
    const next = { ...d, active: true };
    if (d.mode === 'move') {
      const step = d.unit === 'day' ? DAY : SNAP;
      const delta = Math.round((at - d.origin) / step) * step;
      next.start = d.item!.start + delta;
      next.end = d.item!.end + delta;
    } else if (d.mode === 'resize') {
      next.end = Math.max(d.item!.start + SNAP, Math.round(at / SNAP) * SNAP);
    } else if (d.unit === 'day') {
      next.start = Math.min(d.origin, at);
      next.end = Math.max(d.origin, at) + DAY;
    } else {
      next.start = Math.floor(Math.min(d.origin, at) / SNAP) * SNAP;
      next.end = Math.max(next.start + SNAP, Math.ceil(Math.max(d.origin, at) / SNAP) * SNAP);
    }
    this.drag = next;
  };

  private autoScroll(y: number) {
    const scroller = this.renderRoot.querySelector<HTMLElement>('.scroll');
    if (!scroller) return;
    const { top, bottom } = scroller.getBoundingClientRect();
    const head = scroller.querySelector<HTMLElement>('.head')?.offsetHeight ?? 0;
    if (y > bottom - 24) scroller.scrollTop += 12;
    else if (y < top + head + 12) scroller.scrollTop -= 12;
  }

  private dropDrag = () => {
    const d = this.drag!;
    this.endDrag();
    if (!d.active) return;
    this.ignoreClick = true;
    setTimeout(() => (this.ignoreClick = false));
    if (!d.item) return this.clickSlot(d.start, d.end, d.unit === 'day');
    if (d.start === d.item.start && d.end === d.item.end) return;
    this.change(d.item.event, withTimes(d.item.event, d.start, d.end, d.item.allDay));
  };

  private endDrag = () => {
    window.removeEventListener('pointermove', this.moveDrag);
    window.removeEventListener('pointerup', this.dropDrag);
    window.removeEventListener('pointercancel', this.endDrag);
    window.removeEventListener('keydown', this.escapeDrag, true);
    this.drag = null;
  };

  private escapeDrag = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    this.endDrag();
    this.ignoreClick = true;
    window.addEventListener('pointerup', () => setTimeout(() => (this.ignoreClick = false)), { once: true });
  };

  private clickColumn(e: MouseEvent) {
    if (!this.editable || this.ignoreClick) return;
    const at = this.timeAt(e.clientX, e.clientY, 'time');
    if (at === null) return;
    const start = Math.floor(at / DEFAULT_DURATION) * DEFAULT_DURATION;
    this.clickSlot(start, start + DEFAULT_DURATION, false);
  }

  private clickCell(day: IsoDate, allDay: boolean) {
    if (!this.editable || this.ignoreClick) return;
    const start = toMinutes(day)!;
    if (allDay) this.clickSlot(start, start + DAY, true);
    else this.clickSlot(start + 9 * 60, start + 9 * 60 + DEFAULT_DURATION, false);
  }

  /** Eventos que se pintan: mientras se arrastra, con el cambio ya puesto. */
  private get shown(): SchedulerItem[] {
    const d = this.drag;
    if (!d?.active) return this.items;
    if (d.item) return this.items.map((i) => (i.event === d.item!.event ? { ...i, start: d.start, end: d.end } : i));
    const event = { id: '', title: this.i18n.t.scheduler.newEvent, start: '' };
    return [...this.items, { event, start: d.start, end: d.end, allDay: d.unit === 'day' }];
  }

  private timed(items: SchedulerItem[]): SchedulerItem[] {
    return items.filter((i) => !spansDays(i));
  }

  // ---------- Textos ----------

  private times(item: SchedulerItem): string {
    const { locale } = this.i18n;
    return `${formatTime(item.start, locale)} – ${formatTime(item.end, locale)}`;
  }

  private describe(item: SchedulerItem): string {
    const { locale } = this.i18n;
    const day = (m: number) => formatIso(dayAt(m), locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const [first, last] = [day(item.start), day(item.end - 1)];
    const when = [first === last ? first : `${first} – ${last}`, item.allDay ? this.i18n.t.scheduler.allDay : this.times(item)];
    return [item.event.title, ...when, item.event.location].filter(Boolean).join(', ');
  }

  private get heading(): string {
    const { locale } = this.i18n;
    if (this.currentView === 'month') return formatIso(this.currentDate, locale, { month: 'long', year: 'numeric' });
    if (this.currentView === 'day') {
      const short = this.width > 0 && this.width < COMPACT_WIDTH;
      return formatIso(this.days[0], locale, {
        weekday: short ? 'short' : 'long',
        day: 'numeric',
        month: short ? 'short' : 'long',
        year: 'numeric',
      });
    }
    const date = (iso: IsoDate) => new Date(`${iso}T00:00:00Z`);
    return new Intl.DateTimeFormat(locale, {
      calendar: 'gregory',
      numberingSystem: 'latn',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).formatRange(date(this.days[0]), date(this.days[this.days.length - 1]));
  }

  // ---------- Render ----------

  private renderToolbar() {
    const t = this.i18n.t.scheduler;
    const stop = (e: Event) => e.stopPropagation();
    const options = VIEWS.filter((v) => this.views.includes(v)).map((v) => ({ value: v, label: t.views[v] }));
    return html`<header class="toolbar">
      <div class="nav" @jv-click=${stop} @jv-change=${stop}>
        <jv-button class="today" size="sm" variant="neutral" @jv-click=${() => (this.date = todayIso())}>${t.today}</jv-button>
        <button type="button" class="arrow" aria-label=${t.previous} title=${t.previous} @click=${() => this.page(-1)}>
          <jv-icon name="chevron-left" size="sm"></jv-icon>
        </button>
        <button type="button" class="arrow" aria-label=${t.next} title=${t.next} @click=${() => this.page(1)}>
          <jv-icon name="chevron-right" size="sm"></jv-icon>
        </button>
      </div>
      <h2 id="title" class="title" aria-live="polite">${this.heading}</h2>
      <div class="actions">
        <slot name="actions"></slot>
        ${options.length > 1
          ? html`<jv-select
              class="view"
              size="sm"
              aria-label=${t.view}
              .options=${options}
              .value=${this.currentView}
              @jv-change=${(e: CustomEvent) => {
                e.stopPropagation();
                this.view = e.detail.value;
              }}
            ></jv-select>`
          : nothing}
        ${this.editable
          ? html`<jv-button
              class="new"
              size="sm"
              aria-label=${t.newEvent}
              @jv-click=${(e: Event) => {
                e.stopPropagation();
                this.create();
              }}
              ><jv-icon name="plus" size="sm"></jv-icon><span class="new-label">${t.newEvent}</span></jv-button
            >`
          : nothing}
      </div>
    </header>`;
  }

  private eventClass(item: SchedulerItem): string {
    const { event } = item;
    const dragging = this.drag?.active && (event.id === '' || event === this.drag.item?.event);
    return `event color-${event.color ?? 'primary'} ${dragging ? 'dragging' : ''} ${this.canEdit(event) ? 'movable' : ''}`;
  }

  /** Barra de una línea, para la vista de mes y la franja de todo el día. */
  private renderBar(s: LaneSegment, row: number) {
    const { item } = s;
    const solid = spansDays(item);
    return html`<button
      type="button"
      class="${this.eventClass(item)} bar ${solid ? 'solid' : ''} ${s.before ? 'before' : ''} ${s.after ? 'after' : ''}"
      style="grid-column:${s.column + 1} / span ${s.span};grid-row:${row}"
      data-id=${item.event.id}
      aria-label=${this.describe(item)}
      title=${item.event.title}
      @click=${() => this.clickEvent(item.event)}
      @pointerdown=${(e: PointerEvent) => this.startDrag(e, 'move', 'day', item)}
    >
      ${solid ? nothing : html`<span class="dot"></span><span class="time">${formatTime(item.start, this.i18n.locale)}</span>`}
      <span class="name">${item.event.title}</span>
    </button>`;
  }

  // Mes

  private renderMonth() {
    const { locale } = this.i18n;
    const weeks = Array.from({ length: this.days.length / 7 }, (_, w) => this.days.slice(w * 7, w * 7 + 7));
    const items = this.shown;
    return html`<div class="month ${this.compact ? 'compact' : ''}">
      <div class="weekdays" aria-hidden="true">
        ${weeks[0].map((d) => html`<span>${formatIso(d, locale, { weekday: 'short' })}</span>`)}
      </div>
      ${weeks.map((week) => this.renderWeek(week, items))}
    </div>`;
  }

  private renderWeek(week: IsoDate[], items: SchedulerItem[]) {
    const t = this.i18n.t.scheduler;
    const segments = layoutLanes(items, week);
    const on = (column: number) => segments.filter((s) => s.column <= column && s.column + s.span > column);
    const overflows = segments.some((s) => s.lane >= this.monthLanes);
    // Si no caben todos, la última línea es para «+N más».
    const visible = overflows ? this.monthLanes - 1 : this.monthLanes;
    return html`<div class="week">
      ${week.map((d, column) => this.renderCell(d, column, on(column).map((s) => s.item)))}
      ${this.compact
        ? nothing
        : html`${repeat(
            segments.filter((s) => s.lane < visible),
            (s) => s.item.event,
            (s) => this.renderBar(s, s.lane + 2)
          )}
          ${week.map((d, column) => {
            const hidden = on(column).filter((s) => s.lane >= visible).length;
            return hidden
              ? html`<button
                  type="button"
                  class="more"
                  style="grid-column:${column + 1};grid-row:${visible + 2}"
                  aria-label="${t.more(hidden)}, ${this.fullDay(d)}"
                  @click=${() => this.openDay(d)}
                >${t.more(hidden)}</button>`
              : nothing;
          })}`}
    </div>`;
  }

  private fullDay(d: IsoDate): string {
    return formatIso(d, this.i18n.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  private renderCell(d: IsoDate, column: number, items: SchedulerItem[]) {
    const t = this.i18n.t.scheduler;
    const outside = !d.startsWith(this.currentDate.slice(0, 7));
    const today = d === dayAt(this.now);
    const number = html`<button
      type="button"
      class="number"
      aria-current=${today ? 'date' : nothing}
      aria-label="${this.fullDay(d)}, ${t.count(items.length)}"
      @click=${(e: Event) => {
        e.stopPropagation();
        if (!this.ignoreClick) this.openDay(d);
      }}
      ><span>${dayOf(d)}</span>${this.compact
        ? html`<i class="dots">${items.slice(0, 3).map((i) => html`<i class="dot color-${i.event.color ?? 'primary'}"></i>`)}</i>`
        : nothing}</button
    >`;
    return html`<div
      class="cell ${outside ? 'outside' : ''}"
      style="grid-column:${column + 1} / ${column + 2}"
      data-day=${d}
      @click=${() => this.clickCell(d, false)}
      @pointerdown=${(e: PointerEvent) => {
        if (!this.compact) this.startDrag(e, 'create', 'day');
      }}
    >${number}</div>`;
  }

  // Semana y día

  private renderHours() {
    const { locale } = this.i18n;
    const t = this.i18n.t.scheduler;
    const items = this.shown;
    const { from, to } = this.hours;
    const lanes = layoutLanes(items.filter(spansDays), this.days);
    const hours = Array.from({ length: to - from }, (_, i) => from + i);
    const single = this.days.length === 1;
    const vars = `--days:${this.days.length};--hour:${HOUR_HEIGHT[this.sizeKey]}px;--hours:${hours.length}`;
    return html`<div class="scroll" style=${vars}>
      <div class="head">
        <span class="gutter"></span>
        ${this.days.map((d) => {
          const label = html`<span class="day-name">${formatIso(d, locale, { weekday: 'short' })}</span
            ><span class="day-number">${dayOf(d)}</span>`;
          const current = d === dayAt(this.now) ? 'date' : nothing;
          return single || !this.views.includes('day')
            ? html`<div class="day-head" aria-current=${current}>${label}</div>`
            : html`<button type="button" class="day-head" aria-current=${current} aria-label=${this.fullDay(d)} @click=${() => this.openDay(d)}
                >${label}</button
              >`;
        })}
        ${lanes.length || this.editable
          ? html`<span class="gutter all-day-label">${t.allDay}</span>
              <div class="all-day">
                ${this.days.map(
                  (d, i) => html`<div
                    class="cell"
                    style="grid-column:${i + 1} / ${i + 2}"
                    data-day=${d}
                    @click=${() => this.clickCell(d, true)}
                    @pointerdown=${(e: PointerEvent) => this.startDrag(e, 'create', 'day')}
                  ></div>`
                )}
                ${repeat(
                  lanes,
                  (s) => s.item.event,
                  (s) => this.renderBar(s, s.lane + 1)
                )}
              </div>`
          : nothing}
      </div>
      <div class="hours-body">
        <div class="gutter hours" aria-hidden="true">
          ${hours.map((h) => html`<span>${h === from ? '' : formatTime(h * 60, locale)}</span>`)}
        </div>
        ${this.days.map((d) => this.renderColumn(d, items, from, to))}
      </div>
    </div>`;
  }

  private renderColumn(d: IsoDate, items: SchedulerItem[], from: number, to: number) {
    const minute = this.now - toMinutes(d)!;
    const isToday = minute >= 0 && minute < DAY;
    const top = (minutes: number) => `calc(var(--hour) * ${(minutes - from * 60) / 60})`;
    return html`<div
      class="column ${isToday ? 'is-today' : ''}"
      role="group"
      aria-label=${this.fullDay(d)}
      data-day=${d}
      @click=${this.clickColumn}
      @pointerdown=${(e: PointerEvent) => this.startDrag(e, 'create', 'time')}
    >
      ${repeat(
        layoutDay(this.timed(items), d),
        (s) => s.item.event,
        (s) => this.renderBlock(s, top(s.start))
      )}
      ${isToday && minute >= from * 60 && minute <= to * 60 ? html`<div class="now" style="top:${top(minute)}"></div>` : nothing}
    </div>`;
  }

  private renderBlock(s: DaySegment, top: string) {
    const { item } = s;
    const minutes = Math.max(MIN_BLOCK, s.end - s.start);
    const height = (minutes / 60) * HOUR_HEIGHT[this.sizeKey];
    const detail = height < 34 ? 'short' : height < 56 ? 'medium' : '';
    const style = `top:${top};height:calc(var(--hour) * ${minutes / 60});left:${(s.column / s.columns) * 100}%;width:${100 / s.columns}%`;
    return html`<div class="slot" style=${style}>
      <button
        type="button"
        class="${this.eventClass(item)} block ${detail} ${s.before ? 'before' : ''} ${s.after ? 'after' : ''}"
        data-id=${item.event.id}
        aria-label=${this.describe(item)}
        title=${item.event.title}
        @click=${(e: Event) => {
          e.stopPropagation();
          this.clickEvent(item.event);
        }}
        @pointerdown=${(e: PointerEvent) => this.startDrag(e, 'move', 'time', item)}
      >
        <span class="name">${item.event.title}</span>
        <span class="time">${detail === 'short' ? formatTime(item.start, this.i18n.locale) : this.times(item)}</span>
        ${item.event.location ? html`<span class="place">${item.event.location}</span>` : nothing}
      </button>
      ${this.canEdit(item.event) && !s.after
        ? html`<span
            class="handle"
            @click=${(e: Event) => e.stopPropagation()}
            @pointerdown=${(e: PointerEvent) => this.startDrag(e, 'resize', 'time', item)}
          ></span>`
        : nothing}
    </div>`;
  }

  // Agenda

  private renderAgenda() {
    const { locale } = this.i18n;
    const t = this.i18n.t.scheduler;
    const days = this.days.map((d) => ({ d, items: inRange(this.items, [d]) })).filter(({ items }) => items.length);
    if (!days.length) return html`<div class="scroll"><jv-empty icon="calendar" title=${t.empty}></jv-empty></div>`;
    return html`<div class="scroll agenda">
      ${days.map(
        ({ d, items }) => html`<section aria-labelledby="day-${d}">
          <h3 id="day-${d}" aria-current=${d === dayAt(this.now) ? 'date' : nothing}>
            <span class="day-number">${dayOf(d)}</span>
            <span class="day-name">${formatIso(d, locale, { weekday: 'long' })} · ${formatIso(d, locale, { month: 'short' })}</span>
          </h3>
          <ul>
            ${items.map(
              (item) => html`<li>
                <button
                  type="button"
                  class="${this.eventClass(item)} entry"
                  data-id=${item.event.id}
                  aria-label=${this.describe(item)}
                  @click=${() => this.clickEvent(item.event)}
                >
                  <span class="time">${this.agendaTime(item, d)}</span>
                  <span class="text"
                    ><span class="name">${item.event.title}</span>${item.event.location
                      ? html`<span class="place">${item.event.location}</span>`
                      : nothing}</span
                  >
                </button>
              </li>`
            )}
          </ul>
        </section>`
      )}
    </div>`;
  }

  /** Un evento de varios días solo enseña la hora en que empieza o termina ese día. */
  private agendaTime(item: SchedulerItem, d: IsoDate): string {
    const { locale } = this.i18n;
    const from = toMinutes(d)!;
    const starts = item.start >= from;
    const ends = item.end <= from + DAY;
    if (item.allDay || (!starts && !ends)) return this.i18n.t.scheduler.allDay;
    if (starts && ends) return this.times(item);
    return starts ? `${formatTime(item.start, locale)} →` : `→ ${formatTime(item.end, locale)}`;
  }

  render() {
    const view = this.currentView;
    return html`
      <section class="frame ${this.drag?.active ? `is-${this.drag.mode}` : ''}" aria-labelledby="title">
        ${this.renderToolbar()}
        ${view === 'month' ? this.renderMonth() : view === 'agenda' ? this.renderAgenda() : this.renderHours()}
      </section>
      <jv-scheduler-editor
        .event=${this.editing}
        .readonly=${Boolean(this.editing) && !this.canEdit(this.editing!)}
        @save=${(e: CustomEvent<JvSchedulerEvent>) => this.save(e.detail)}
        @remove=${(e: CustomEvent<JvSchedulerEvent>) => this.deleteEvent(e.detail)}
        @close=${() => this.closeEditor()}
      ></jv-scheduler-editor>
    `;
  }
}

/** `crypto.randomUUID` no existe en páginas sin HTTPS. */
function newId(): string {
  return crypto.randomUUID?.() ?? `${fromMinutes(nowMinutes())}-${Math.random().toString(36).slice(2)}`;
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-scheduler': JvScheduler;
  }
}
