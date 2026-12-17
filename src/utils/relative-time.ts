import { isIsoDate, todayIso } from './dates.js';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Fecha del texto; los días sueltos (`2026-12-24`) son locales, no UTC. Null si no es una fecha. */
function parse(text: string): Date | null {
  const d = new Date(isIsoDate(text) ? `${text}T00:00` : text);
  return /^\d{4}-\d{2}-\d{2}/.test(text) && !Number.isNaN(d.getTime()) ? d : null;
}

const daysBetween = (a: Date, b: Date) =>
  Math.round((Date.parse(`${todayIso(a)}T00:00Z`) - Date.parse(`${todayIso(b)}T00:00Z`)) / DAY);

/** Fecha completa en el idioma, con hora si la lleva. Si el texto no es una fecha, lo devuelve igual. */
export function formatMoment(text: string, locale: string): string {
  const d = parse(text);
  if (!d) return text;
  return d.toLocaleString(locale, { dateStyle: 'long', ...(isIsoDate(text) ? {} : { timeStyle: 'short' }) });
}

/**
 * «hace 5 minutos», «ayer», «dentro de 2 días»; a más de una semana, la fecha corta.
 * Si el texto no es una fecha, lo devuelve igual.
 */
export function formatRelative(text: string, locale: string, now = new Date()): string {
  const d = parse(text);
  if (!d) return text;
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const days = daysBetween(d, now);
  const diff = d.getTime() - now.getTime();
  if (!isIsoDate(text) && Math.abs(diff) < 12 * HOUR) {
    if (Math.abs(diff) < MINUTE) return relative.format(0, 'second');
    if (Math.abs(diff) < HOUR) return relative.format(Math.trunc(diff / MINUTE), 'minute');
    return relative.format(Math.trunc(diff / HOUR), 'hour');
  }
  if (Math.abs(days) <= 7) return relative.format(days, 'day');
  return d.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  });
}
