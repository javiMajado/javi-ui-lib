import { addDays, addMonths, dayOf, isIsoDate, monthGrid, monthOf, weekday, yearOf, type IsoDate } from '../../utils/dates.js';

/** Las `timeline-*` tienen una fila por cada elemento de `resources`. */
export type JvSchedulerView =
  | 'month'
  | 'week'
  | 'workweek'
  | 'day'
  | 'agenda'
  | 'timeline-day'
  | 'timeline-week'
  | 'timeline-month';

export type JvSchedulerColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/** Clase de evento: vacaciones, guardia, mantenimiento… Se ve en la leyenda y se elige en el formulario. */
export interface JvSchedulerType {
  id: string;
  label: string;
  color?: JvSchedulerColor;
  icon?: string;
}

/** Lo que tiene su propia fila en las vistas `timeline-*`: un servicio, una persona, una sala… */
export interface JvSchedulerResource {
  id: string;
  title: string;
  subtitle?: string;
  /** Los que comparten grupo se muestran juntos, bajo su nombre. */
  group?: string;
  /** Icono o imagen. Sin ninguno, las iniciales. */
  icon?: string;
  image?: string;
  /** Color de sus eventos, si ni el evento ni su tipo tienen uno. */
  color?: JvSchedulerColor;
  description?: string;
  /** Su configuración: se ve al pulsar su nombre. */
  details?: { label: string; value: string }[];
  /** Lo que necesite tu aplicación. */
  data?: unknown;
}

export interface JvSchedulerRepeat {
  every: 'day' | 'week' | 'month' | 'year';
  /** Cada cuántos días, semanas… Por defecto, 1. */
  interval?: number;
  /** Con `week`, días de la semana: de 0 (domingo) a 6 (sábado). Por defecto, el del comienzo. */
  days?: number[];
  /** Último día, incluido (`AAAA-MM-DD`). */
  until?: string;
  /** Días en los que no se repite. */
  except?: string[];
}

/** Campo propio del formulario. Su valor se guarda en `event.data[key]`. */
export interface JvSchedulerField {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'select' | 'switch' | 'date' | 'time';
  /** Para `select`. */
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
}

/** Campos del formulario que ya trae el calendario. */
export type JvSchedulerBuiltInField = 'repeat' | 'location' | 'description' | 'color';

export interface JvSchedulerEvent {
  /** Único y obligatorio. A los que crea el usuario se lo pone el calendario. */
  id: string;
  /** Puede ir vacío si tiene `type`: se muestra el nombre del tipo. */
  title: string;
  /** `id` de uno de `types`. */
  type?: string;
  /** `id` de uno de `resources`. Sin él, el evento es de todos. */
  resource?: string;
  /** Con qué frecuencia se repite. `start` y `end` son los de la primera vez. */
  repeat?: JvSchedulerRepeat;
  /**
   * `2026-12-24T09:30` (hora local) o `2026-12-24` si dura todo el día. Si lleva zona horaria
   * (`…Z`, `…+02:00`), se muestra en la hora del usuario.
   */
  start: string;
  /** Igual que `start`. En los de todo el día es el último día, incluido. Por defecto, 30 minutos o un día. */
  end?: string;
  allDay?: boolean;
  /** Por defecto, el de su tipo o el de su recurso. */
  color?: JvSchedulerColor;
  location?: string;
  description?: string;
  /** No se puede mover, cambiar ni eliminar, aunque el calendario sea `editable`. */
  readonly?: boolean;
  /** Lo que necesite tu aplicación (asistentes, enlace…). El calendario lo conserva sin tocarlo. */
  data?: unknown;
}

export const DAY = 1440;

/*
 * Dentro del calendario, cada momento es un número de minutos de reloj, sin zona horaria: las 9:00
 * son las 9:00 también el día que cambia la hora, y mover un evento un día es sumar 1440.
 */

/** Minutos de un texto `AAAA-MM-DD` o `AAAA-MM-DDTHH:mm`; null si no es válido. */
export function toMinutes(text: string | undefined): number | null {
  const m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/.exec(text ?? '');
  if (!m || !isIsoDate(m[1])) return null;
  if (m[4]) {
    const d = new Date(text!);
    return Number.isNaN(d.getTime()) ? null : Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / 60_000);
  }
  const hours = Number(m[2] ?? 0);
  const minutes = Number(m[3] ?? 0);
  if (hours > 23 || minutes > 59) return null;
  return Date.parse(`${m[1]}T00:00:00Z`) / 60_000 + hours * 60 + minutes;
}

export const fromMinutes = (minutes: number): string => new Date(minutes * 60_000).toISOString().slice(0, 16);
export const dayAt = (minutes: number): IsoDate => fromMinutes(minutes).slice(0, 10);

/** El momento actual según el reloj del usuario. */
export const nowMinutes = (now = new Date()): number =>
  Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 60_000);

/** Un evento ya interpretado. `end` no está incluido. */
export interface SchedulerItem {
  event: JvSchedulerEvent;
  start: number;
  end: number;
  allDay: boolean;
  /** `id` del recurso, o vacío. */
  resource: string;
  /** Identifica el bloque al pintar: un evento que se repite tiene varios. */
  key: unknown;
  /** Día de esta repetición, si el evento se repite. */
  date?: IsoDate;
}

const monthsBetween = (a: IsoDate, b: IsoDate) => (yearOf(b) - yearOf(a)) * 12 + monthOf(b) - monthOf(a);
const daysBetween = (a: IsoDate, b: IsoDate) => (Date.parse(b) - Date.parse(a)) / 86_400_000;
const mondayOf = (d: IsoDate) => addDays(d, -((weekday(d) + 6) % 7));

/** True si el evento que empezó en `first` se repite el día `d`. */
export function repeatsOn(repeat: JvSchedulerRepeat, first: IsoDate, d: IsoDate): boolean {
  if (d < first || (repeat.until && d > repeat.until) || repeat.except?.includes(d)) return false;
  const interval = Math.max(1, Math.floor(repeat.interval ?? 1) || 1);
  if (repeat.every === 'day') return daysBetween(first, d) % interval === 0;
  if (repeat.every === 'week') {
    const days = repeat.days?.length ? repeat.days : [weekday(first)];
    return days.includes(weekday(d)) && (daysBetween(mondayOf(first), mondayOf(d)) / 7) % interval === 0;
  }
  // El día 31, en los meses que no lo tienen, pasa al último.
  const months = monthsBetween(first, d);
  return months % (interval * (repeat.every === 'year' ? 12 : 1)) === 0 && dayOf(addMonths(first, months)) === dayOf(d);
}

/**
 * Interpreta los eventos y los ordena. Los que no tienen una fecha válida se descartan. Con `days`,
 * los que se repiten aparecen una vez por cada repetición que se ve en esos días.
 */
export function toItems(events: readonly JvSchedulerEvent[], days?: readonly IsoDate[]): SchedulerItem[] {
  const items: SchedulerItem[] = [];
  for (const event of events) {
    const allDay = event.allDay ?? !/\d[T ]\d/.test(event.start ?? '');
    const start = toMinutes(allDay ? event.start?.slice(0, 10) : event.start);
    if (start === null) continue;
    const end = toMinutes(allDay ? event.end?.slice(0, 10) : event.end);
    const minimum = start + (allDay ? DAY : 30);
    const given = end === null ? minimum : end + (allDay ? DAY : 0);
    const item = { event, start, end: given > start ? given : minimum, allDay, resource: event.resource ?? '', key: event };
    if (!event.repeat || !days?.length) {
      items.push(item);
      continue;
    }
    const first = dayAt(start);
    // Empieza antes de los días visibles si lo que dura llega hasta ellos.
    const from = addDays(days[0], -Math.ceil((item.end - start) / DAY));
    for (let d = from > first ? from : first; d <= days[days.length - 1]; d = addDays(d, 1)) {
      if (!repeatsOn(event.repeat, first, d)) continue;
      const shift = daysBetween(first, d) * DAY;
      items.push({ ...item, start: start + shift, end: item.end + shift, key: `${event.id} ${d}`, date: d });
    }
  }
  return items.sort((a, b) => a.start - b.start || b.end - a.end);
}

/** Copia del evento con otras fechas, en el mismo formato que admite `events`. */
export function withTimes(event: JvSchedulerEvent, start: number, end: number, allDay: boolean): JvSchedulerEvent {
  const next: JvSchedulerEvent = {
    ...event,
    start: allDay ? dayAt(start) : fromMinutes(start),
    end: allDay ? dayAt(end - 1) : fromMinutes(end),
  };
  if (allDay) next.allDay = true;
  else delete next.allDay;
  return next;
}

/** Los que ocupan días enteros van en la franja de arriba, no en la rejilla de horas. */
export const spansDays = (item: SchedulerItem): boolean => item.allDay || item.end - item.start >= DAY;

export function inRange(items: readonly SchedulerItem[], days: readonly IsoDate[]): SchedulerItem[] {
  const from = toMinutes(days[0])!;
  const to = from + days.length * DAY;
  return items.filter((i) => i.start < to && i.end > from);
}

const AGENDA_DAYS = 30;

/** Días que se ven en cada vista. */
export function visibleDays(view: JvSchedulerView, date: IsoDate, firstDay: number): IsoDate[] {
  const run = (from: IsoDate, count: number) => Array.from({ length: count }, (_, i) => addDays(from, i));
  if (view === 'day' || view === 'timeline-day') return [date];
  if (view === 'timeline-month') {
    const first = `${date.slice(0, 8)}01`;
    return run(first, daysBetween(first, addMonths(first, 1)));
  }
  if (view === 'agenda') return run(date, AGENDA_DAYS);
  if (view === 'month') {
    const grid = monthGrid(date, firstDay);
    const month = date.slice(0, 7);
    // Sin la última semana si ya es entera del mes siguiente.
    const weeks = [0, 1, 2, 3, 4, 5].filter((w) => grid.slice(w * 7, w * 7 + 7).some((d) => d.startsWith(month)));
    return grid.slice(0, weeks.length * 7);
  }
  const start = addDays(date, -((weekday(date) - firstDay + 7) % 7));
  return view !== 'workweek' ? run(start, 7) : run(addDays(start, (1 - firstDay + 7) % 7), 5);
}

export function moveDate(view: JvSchedulerView, date: IsoDate, direction: 1 | -1): IsoDate {
  if (view === 'month' || view === 'timeline-month') return addMonths(date, direction);
  if (view === 'agenda') return addDays(date, direction * AGENDA_DAYS);
  return addDays(date, direction * (view === 'day' || view === 'timeline-day' ? 1 : 7));
}

/** Barra horizontal de un evento en una fila de días. */
export interface LaneSegment {
  item: SchedulerItem;
  column: number;
  span: number;
  lane: number;
  /** Viene de antes o sigue después de los días visibles. */
  before: boolean;
  after: boolean;
}

/** Coloca los eventos en líneas, sin que se pisen y con los más largos arriba. */
export function layoutLanes(items: readonly SchedulerItem[], days: readonly IsoDate[]): LaneSegment[] {
  const from = toMinutes(days[0])!;
  const last = days.length - 1;
  const busy: boolean[][] = [];
  return inRange(items, days)
    .map((item) => {
      const first = Math.floor((item.start - from) / DAY);
      const final = Math.floor((item.end - 1 - from) / DAY);
      const column = Math.max(0, first);
      return { item, column, span: Math.min(last, final) - column + 1, lane: 0, before: first < 0, after: final > last };
    })
    .sort(
      (a, b) =>
        a.column - b.column ||
        Number(spansDays(b.item)) - Number(spansDays(a.item)) ||
        b.span - a.span ||
        a.item.start - b.item.start
    )
    .map((segment) => {
      const columns = Array.from({ length: segment.span }, (_, i) => segment.column + i);
      let lane = 0;
      while (columns.some((c) => busy[lane]?.[c])) lane++;
      columns.forEach((c) => ((busy[lane] ??= [])[c] = true));
      return { ...segment, lane };
    });
}

/** Bloque de un evento dentro de un día, en minutos desde las 00:00 de ese día. */
export interface DaySegment {
  item: SchedulerItem;
  start: number;
  end: number;
  column: number;
  columns: number;
  before: boolean;
  after: boolean;
}

/** Por debajo de esta duración el bloque no se puede leer: ocupa al menos esto. */
export const MIN_BLOCK = 20;

/** Reparte el ancho del día entre los eventos que coinciden. */
export function layoutDay(items: readonly SchedulerItem[], day: IsoDate): DaySegment[] {
  const from = toMinutes(day)!;
  const segments = inRange(items, [day])
    .map((item) => ({
      item,
      start: Math.max(0, item.start - from),
      end: Math.min(DAY, item.end - from),
      column: 0,
      columns: 1,
      before: item.start < from,
      after: item.end > from + DAY,
    }))
    .sort((a, b) => a.start - b.start || b.end - a.end);

  let group: DaySegment[] = [];
  let groupEnd = -1;
  let ends: number[] = [];
  const close = () => group.forEach((s) => (s.columns = ends.length));
  for (const segment of segments) {
    if (segment.start >= groupEnd) {
      close();
      group = [];
      ends = [];
    }
    const free = ends.findIndex((end) => end <= segment.start);
    segment.column = free < 0 ? ends.length : free;
    const end = Math.max(segment.end, segment.start + MIN_BLOCK);
    ends[segment.column] = end;
    group.push(segment);
    groupEnd = Math.max(groupEnd, end);
  }
  close();
  return segments;
}

/** Horas que se pintan: las pedidas, ampliadas si hay eventos fuera para que ninguno quede oculto. */
export function hourRange(
  items: readonly SchedulerItem[],
  days: readonly IsoDate[],
  startHour: number,
  endHour: number
): { from: number; to: number } {
  const clamp = (n: number, fallback: number) => (Number.isFinite(n) ? Math.min(24, Math.max(0, Math.floor(n))) : fallback);
  let from = clamp(startHour, 0);
  let to = clamp(endHour, 24);
  if (to <= from) [from, to] = [0, 24];
  for (const day of days) {
    for (const s of layoutDay(items, day)) {
      from = Math.min(from, Math.floor(s.start / 60));
      to = Math.max(to, Math.ceil(s.end / 60));
    }
  }
  return { from, to };
}
