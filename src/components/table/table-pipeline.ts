import type {
  JvSortDirection,
  JvTableAggregate,
  JvTableColumn,
  JvTableFilters,
  JvTableFilterValue,
  JvTableRow,
} from './table-types.js';
import { cleanFloat } from '../../utils/numbers.js';

/** Lee un campo admitiendo rutas con puntos (`a.b.c`). */
export function getValue(row: JvTableRow, key: string): unknown {
  if (!key.includes('.')) return row[key];
  return key.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[part];
    return undefined;
  }, row);
}

/** Minúsculas y sin acentos: «Lucía» encuentra «lucia». */
export function normalizeText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

function cellSearchText(col: JvTableColumn, row: JvTableRow): string {
  const value = getValue(row, col.key);
  const shown = col.format ? col.format(value, row) : value;
  return normalizeText(shown === value ? value : `${shown} ${value ?? ''}`);
}

function isEmptyFilter(f: JvTableFilterValue): boolean {
  return f === undefined || f === null || f === '' || (Array.isArray(f) && f.length === 0);
}

function matchesFilter(value: unknown, row: JvTableRow, filter: JvTableFilterValue): boolean {
  if (typeof filter === 'function') return filter(value, row);
  if (Array.isArray(filter)) return filter.some((f) => String(f) === String(value));
  return String(filter) === String(value);
}

/**
 * Búsqueda global (todas las palabras deben aparecer en alguna columna buscable)
 * + filtros por columna (se combinan con AND).
 */
export function filterRows<T extends JvTableRow>(
  rows: readonly T[],
  columns: readonly JvTableColumn<T>[],
  query: string,
  filters: JvTableFilters = {}
): T[] {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  const searchable = columns.filter((c) => c.searchable ?? c.type !== 'actions');
  const active = Object.entries(filters).filter(([, f]) => !isEmptyFilter(f));
  if (!terms.length && !active.length) return [...rows];

  return rows.filter((row) => {
    for (const [key, f] of active) {
      if (!matchesFilter(getValue(row, key), row, f)) return false;
    }
    if (!terms.length) return true;
    const haystack = searchable.map((c) => cellSearchText(c as JvTableColumn, row)).join(' \u0000 ');
    return terms.every((t) => haystack.includes(t));
  });
}

const collators = new Map<string, Intl.Collator>();
function collatorFor(locale: string): Intl.Collator {
  let c = collators.get(locale);
  if (!c) {
    c = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
    collators.set(locale, c);
  }
  return c;
}

export function compareValues(a: unknown, b: unknown, locale = 'es'): number {
  const emptyA = a === null || a === undefined || a === '';
  const emptyB = b === null || b === undefined || b === '';
  if (emptyA || emptyB) return emptyA === emptyB ? 0 : emptyA ? 1 : -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collatorFor(locale).compare(String(a), String(b));
}

/** Orden estable; los vacíos van siempre al final. */
export function sortRows<T extends JvTableRow>(
  rows: readonly T[],
  column: JvTableColumn<T> | undefined,
  direction: JvSortDirection,
  locale = 'es'
): T[] {
  if (!column) return [...rows];
  const dir = direction === 'asc' ? 1 : -1;
  const read = (r: T) => (column.sortValue ? column.sortValue(r) : getValue(r, column.key));
  return rows
    .map((row, i) => ({ row, i, v: read(row) }))
    .sort((x, y) => {
      const emptyX = x.v === null || x.v === undefined || x.v === '';
      const emptyY = y.v === null || y.v === undefined || y.v === '';
      if (emptyX !== emptyY) return emptyX ? 1 : -1;
      return compareValues(x.v, y.v, locale) * dir || x.i - y.i;
    })
    .map((x) => x.row);
}

/** Suma, media, mínimo, máximo o cuenta de una columna. null si no hay números. */
export function aggregate(rows: readonly JvTableRow[], key: string, kind: JvTableAggregate): number | null {
  const values = rows.map((r) => getValue(r, key));
  if (kind === 'count') return values.filter((v) => v !== null && v !== undefined && v !== '').length;
  const numbers = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (!numbers.length) return null;
  if (kind === 'min' || kind === 'max') return numbers.reduce((a, b) => (kind === 'min' ? Math.min(a, b) : Math.max(a, b)));
  const sum = numbers.reduce((a, b) => a + b, 0);
  return cleanFloat(kind === 'avg' ? sum / numbers.length : sum);
}

export function pageCount(total: number, pageSize: number): number {
  return pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
}

export function clampPage(page: number, total: number, pageSize: number): number {
  return Math.min(Math.max(1, Math.floor(page) || 1), pageCount(total, pageSize));
}

export function paginate<T>(rows: readonly T[], page: number, pageSize: number): T[] {
  if (pageSize <= 0) return [...rows];
  const start = (clampPage(page, rows.length, pageSize) - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

/**
 * Números de página a mostrar con elipsis: [1, '…', 4, 5, 6, '…', 20].
 * Siempre devuelve la misma cantidad de huecos para que el paginador no "baile".
 */
export function pageWindow(current: number, count: number, siblings = 1): Array<number | '…'> {
  const slots = siblings * 2 + 5;
  if (count <= slots) return Array.from({ length: count }, (_, i) => i + 1);
  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, count);
  const showLeftDots = left > 3;
  const showRightDots = right < count - 2;
  if (!showLeftDots) {
    const n = siblings * 2 + 3;
    return [...Array.from({ length: n }, (_, i) => i + 1), '…', count];
  }
  if (!showRightDots) {
    const n = siblings * 2 + 3;
    return [1, '…', ...Array.from({ length: n }, (_, i) => count - n + 1 + i)];
  }
  return [1, '…', ...Array.from({ length: right - left + 1 }, (_, i) => left + i), '…', count];
}
