/** Horas como texto `HH:mm` de 24 horas, sin zona horaria. Se comparan con `<` y `>`. */
export type IsoTime = string;

const pad = (n: number): string => String(n).padStart(2, '0');

export const isIsoTime = (value: unknown): value is IsoTime =>
  typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export const timeToMinutes = (time: IsoTime): number => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const minutesToTime = (minutes: number): IsoTime => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** Como se lee en el idioma: «9:30» o «9:30 AM». */
export function formatIsoTime(time: IsoTime, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    numberingSystem: 'latn',
    timeZone: 'UTC',
  }).format(new Date(timeToMinutes(time) * 60_000));
}

/** Lee una hora escrita a mano: «9», «930», «9:30», «9.30», «9h30», «9:30 pm». Null si no es una hora. */
export function parseTime(text: string): IsoTime | null {
  const m = /^(\d{1,2})(?:\s*[:.,h]\s*(\d{2})?|(\d{2}))?\s*(?:h|([ap])\s*\.?\s*m\.?)?$/i.exec(
    text.trim().replace(/[\u00a0\u202f]/g, ' ')
  );
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = Number(m[2] ?? m[3] ?? 0);
  const half = m[4]?.toLowerCase();
  if (half) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (half === 'p' ? 12 : 0);
  }
  return hour < 24 && minute < 60 ? minutesToTime(hour * 60 + minute) : null;
}

/** Horas que se proponen en la lista, cada `step` minutos y dentro de los límites. */
export function timeSlots(step: number, min: string, max: string): IsoTime[] {
  const size = Number.isFinite(step) && step >= 1 ? Math.floor(step) : 15;
  const from = isIsoTime(min) ? timeToMinutes(min) : 0;
  const to = isIsoTime(max) ? timeToMinutes(max) : 1439;
  const slots: IsoTime[] = [];
  for (let m = from; m <= to; m += size) slots.push(minutesToTime(m));
  return slots;
}
