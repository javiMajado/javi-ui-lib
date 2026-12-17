import { css } from 'lit';
import type { JvStrings } from '../../i18n/types.js';
import { addDays, formatIso, isIsoDate, weekday } from '../../utils/dates.js';
import { DAY, dayAt, type JvSchedulerEvent, type SchedulerItem } from './scheduler-logic.js';

type Strings = JvStrings['scheduler'];

/** Cuándo es, en una línea: «jueves, 17 de diciembre, 9:00 – 18:00». */
export function whenText(item: Pick<SchedulerItem, 'start' | 'end' | 'allDay'>, locale: string, t: Strings): string {
  const { start, allDay } = item;
  const end = allDay ? item.end - DAY : item.end;
  const date = (m: number) => formatIso(dayAt(m), locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const sameDay = dayAt(start) === dayAt(end);
  if (allDay) return `${sameDay ? date(start) : `${date(start)} – ${date(end)}`} · ${t.allDay}`;
  return sameDay
    ? `${date(start)}, ${formatTime(start, locale)} – ${formatTime(end, locale)}`
    : `${date(start)}, ${formatTime(start, locale)} – ${date(end)}, ${formatTime(end, locale)}`;
}

/** Nombre corto de un día de la semana (0 = domingo). */
export const weekdayName = (day: number, locale: string, length: 'short' | 'long' = 'short'): string =>
  formatIso(addDays('2026-12-13', day), locale, { weekday: length });

/** «Cada semana: lun, mar», o vacío si no se repite. */
export function repeatText(event: JvSchedulerEvent, locale: string, t: Strings): string {
  const { repeat } = event;
  if (!repeat) return '';
  const order = [1, 2, 3, 4, 5, 6, 0];
  const chosen = repeat.days?.length ? repeat.days : isIsoDate(event.start.slice(0, 10)) ? [weekday(event.start.slice(0, 10))] : [];
  const days = repeat.every === 'week' ? order.filter((d) => chosen.includes(d)).map((d) => weekdayName(d, locale)).join(', ') : '';
  const until = isIsoDate(repeat.until) ? formatIso(repeat.until!, locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  return t.repeats(repeat.every, repeat.interval ?? 1, days, until);
}

/** Hora en el formato del idioma a partir de minutos: «9:30» o «9:30 AM». */
export function formatTime(minutes: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    numberingSystem: 'latn',
    timeZone: 'UTC',
  }).format(new Date(minutes * 60_000));
}

/** `--event` (color fuerte) y `--event-soft` (fondo) de cada color de evento. */
export const colorStyles = css`
  .color-primary {
    --event: var(--jv-primary, #4338ca);
    --event-soft: var(--jv-primary-soft, #eef2ff);
  }
  .color-secondary {
    --event: var(--jv-secondary, #0f766e);
    --event-soft: var(--jv-secondary-soft, #f0fdfa);
  }
  .color-success {
    --event: var(--jv-success, #15803d);
    --event-soft: var(--jv-success-soft, #f0fdf4);
  }
  .color-warning {
    --event: var(--jv-warning, #b45309);
    --event-soft: var(--jv-warning-soft, #fffbeb);
  }
  .color-danger {
    --event: var(--jv-danger, #dc2626);
    --event-soft: var(--jv-danger-soft, #fef2f2);
  }
  .color-info {
    --event: var(--jv-info, #0369a1);
    --event-soft: var(--jv-info-soft, #f0f9ff);
  }
  .color-neutral {
    --event: var(--jv-ink-subtle, #64748b);
    --event-soft: var(--jv-surface-alt, #f1f5f9);
  }
`;
