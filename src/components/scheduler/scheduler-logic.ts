import { addDays, addMonths, isIsoDate, monthGrid, weekday, type IsoDate } from '../../utils/dates.js';

export type JvSchedulerView = 'month' | 'week' | 'workweek' | 'day' | 'agenda';

export type JvSchedulerColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface JvSchedulerEvent {
  /** Único y obligatorio. A los que crea el usuario se lo pone el calendario. */
  id: string;
  title: string;
  /**
   * `2026-12-24T09:30` (hora local) o `2026-12-24` si dura todo el día. Si lleva zona horaria
   * (`…Z`, `…+02:00`), se muestra en la hora del usuario.
   */
  start: string;
  /** Igual que `start`. En los de todo el día es el último día, incluido. Por defecto, 30 minutos o un día. */
  end?: string;
  allDay?: boolean;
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
}

/** Interpreta los eventos y los ordena. Los que no tienen una fecha válida se descartan. */
export function toItems(events: readonly JvSchedulerEvent[]): SchedulerItem[] {
  const items: SchedulerItem[] = [];
  for (const event of events) {
    const allDay = event.allDay ?? !/\d[T ]\d/.test(event.start ?? '');
    const start = toMinutes(allDay ? event.start?.slice(0, 10) : event.start);
    if (start === null) continue;
    const end = toMinutes(allDay ? event.end?.slice(0, 10) : event.end);
    const minimum = start + (allDay ? DAY : 30);
    const given = end === null ? minimum : end + (allDay ? DAY : 0);
    items.push({ event, start, end: given > start ? given : minimum, allDay });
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
  if (view === 'day') return [date];
  if (view === 'agenda') return run(date, AGENDA_DAYS);
  if (view === 'month') {
    const grid = monthGrid(date, firstDay);
    const month = date.slice(0, 7);
    // Sin la última semana si ya es entera del mes siguiente.
    const weeks = [0, 1, 2, 3, 4, 5].filter((w) => grid.slice(w * 7, w * 7 + 7).some((d) => d.startsWith(month)));
    return grid.slice(0, weeks.length * 7);
  }
  const start = addDays(date, -((weekday(date) - firstDay + 7) % 7));
  return view === 'week' ? run(start, 7) : run(addDays(start, (1 - firstDay + 7) % 7), 5);
}

export function moveDate(view: JvSchedulerView, date: IsoDate, direction: 1 | -1): IsoDate {
  if (view === 'month') return addMonths(date, direction);
  return addDays(date, direction * { day: 1, week: 7, workweek: 7, agenda: AGENDA_DAYS }[view]);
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
