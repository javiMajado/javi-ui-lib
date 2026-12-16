/**
 * Fechas como texto ISO `AAAA-MM-DD`, sin hora ni zona horaria: un día es el mismo día en todas partes.
 * Se comparan con `<` y `>` porque el orden alfabético coincide con el cronológico.
 */
export type IsoDate = string;

const DAY_MS = 86_400_000;

const utc = (iso: IsoDate): Date => new Date(`${iso}T00:00:00Z`);
const fromUtc = (d: Date): IsoDate => d.toISOString().slice(0, 10);
const pad = (n: number, size = 2): string => String(n).padStart(size, '0');

/** Construye la fecha solo si existe (rechaza el 30 de febrero). */
export function makeIso(year: number, month: number, day: number): IsoDate | null {
  const iso = `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
  return isIsoDate(iso) ? iso : null;
}

export function isIsoDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = utc(value);
  return !Number.isNaN(d.getTime()) && fromUtc(d) === value;
}

/** Hoy según el reloj del usuario. */
export function todayIso(now = new Date()): IsoDate {
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const yearOf = (iso: IsoDate): number => Number(iso.slice(0, 4));
export const monthOf = (iso: IsoDate): number => Number(iso.slice(5, 7));
export const dayOf = (iso: IsoDate): number => Number(iso.slice(8, 10));

export function addDays(iso: IsoDate, days: number): IsoDate {
  return fromUtc(new Date(utc(iso).getTime() + days * DAY_MS));
}

/** Suma meses; si el día no existe en el mes de destino, usa el último (31 ene + 1 → 28 feb). */
export function addMonths(iso: IsoDate, months: number): IsoDate {
  const total = yearOf(iso) * 12 + (monthOf(iso) - 1) + months;
  const year = Math.floor(total / 12);
  const month = total - year * 12 + 1;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${pad(year, 4)}-${pad(month)}-${pad(Math.min(dayOf(iso), last))}`;
}

export function clampDate(iso: IsoDate, min?: string, max?: string): IsoDate {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

/** Día de la semana, de 0 (domingo) a 6. */
export const weekday = (iso: IsoDate): number => utc(iso).getUTCDay();

const SUNDAY_REGIONS = /-(US|CA|MX|BR|JP|KR|TW|HK|IL|IN|CO|PE|VE|GT|HN|NI|PA|PR|DO|SV|ZA|PH|TH|ID|SG)\b/i;

/** Primer día de la semana del idioma: 1 (lunes) en España, 0 (domingo) en EE. UU. */
export function firstWeekday(locale: string): number {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    if (info) return info.firstDay % 7;
  } catch {
    return 1;
  }
  return SUNDAY_REGIONS.test(locale) || locale.toLowerCase() === 'en' ? 0 : 1;
}

/** Los 42 días (6 semanas) que se ven al mostrar el mes de `iso`. */
export function monthGrid(iso: IsoDate, firstDay: number): IsoDate[] {
  const first = `${iso.slice(0, 8)}01`;
  const start = addDays(first, -((weekday(first) - firstDay + 7) % 7));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

/** Formatea siempre en calendario gregoriano y con cifras latinas, para poder volver a leerlo. */
export function formatIso(iso: IsoDate, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    numberingSystem: 'latn',
    ...options,
    timeZone: 'UTC',
  }).format(utc(iso));
}

const NUMERIC: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };

export const formatNumericDate = (iso: IsoDate, locale: string): string => formatIso(iso, locale, NUMERIC);

type Part = 'day' | 'month' | 'year';

function numericParts(locale: string): Intl.DateTimeFormatPart[] {
  return new Intl.DateTimeFormat(locale, { calendar: 'gregory', numberingSystem: 'latn', ...NUMERIC, timeZone: 'UTC' })
    .formatToParts(utc('2000-11-22'))
    .filter((p) => p.type === 'literal' || p.type === 'day' || p.type === 'month' || p.type === 'year');
}

/** Plantilla para el usuario: «dd/mm/aaaa» en español, «mm/dd/yyyy» en inglés de EE. UU. */
export function datePattern(locale: string, letters: Record<Part, string>): string {
  return numericParts(locale)
    .map((p) => (p.type === 'literal' ? p.value : letters[p.type as Part].repeat(p.type === 'year' ? 4 : 2)))
    .join('');
}

/**
 * Lee una fecha escrita a mano en el orden del idioma. Admite cualquier separador, sin separadores
 * (`24122026`), años de dos cifras, sin año (el actual) y el formato ISO.
 */
export function parseDate(text: string, locale: string, today = todayIso()): IsoDate | null {
  const clean = text.trim();
  if (isIsoDate(clean)) return clean;
  if (/[^\d\s/.,\-\u200e\u200f]/.test(clean)) return null;
  const order = numericParts(locale)
    .map((p) => p.type)
    .filter((t): t is Part => t !== 'literal');

  let groups = clean.split(/\D+/).filter(Boolean);
  if (groups.length === 1 && (groups[0].length === 8 || groups[0].length === 6)) {
    const yearSize = groups[0].length - 4;
    let at = 0;
    groups = order.map((p) => groups[0].slice(at, (at += p === 'year' ? yearSize : 2)));
  }
  const fields = groups.length === 2 ? order.filter((p) => p !== 'year') : order;
  if (groups.length !== fields.length) return null;

  const get = (p: Part) => groups[fields.indexOf(p)];
  if ([get('day'), get('month')].some((g) => g.length > 2)) return null;
  const rawYear = get('year') as string | undefined;
  if (rawYear !== undefined && rawYear.length !== 2 && rawYear.length !== 4) return null;
  let year = rawYear === undefined ? yearOf(today) : Number(rawYear);
  // Dos cifras: hasta 20 años por delante es este siglo; el resto, el anterior.
  if (rawYear?.length === 2) {
    const century = Math.floor(yearOf(today) / 100) * 100;
    year += century;
    if (year > yearOf(today) + 20) year -= 100;
  }
  return makeIso(year, Number(get('month')), Number(get('day')));
}

export interface DateRange {
  start: IsoDate;
  end: IsoDate;
}

/** Un rango se guarda como intervalo ISO: `2026-12-01/2026-12-15`. */
export function parseRange(value: string): DateRange | null {
  const [a, b, extra] = (value ?? '').split('/');
  if (extra !== undefined || !isIsoDate(a) || !isIsoDate(b)) return null;
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

export const formatRange = (a: IsoDate, b: IsoDate): string => (a <= b ? `${a}/${b}` : `${b}/${a}`);

/** Lee «01/12/2026 – 15/12/2026» (guion largo, o normal entre espacios). */
export function parseRangeText(text: string, locale: string, today = todayIso()): DateRange | null {
  const parts = text.split(/\s*[–—]\s*|\s+-\s+/).filter(Boolean);
  if (parts.length !== 2) return null;
  const [a, b] = parts.map((p) => parseDate(p, locale, today));
  return a && b ? parseRange(formatRange(a, b)) : null;
}
