import { getValue } from './table-pipeline.js';
import type { JvTableColumn, JvTableRow } from './table-types.js';

export interface JvCsvOptions {
  locale?: string;
  /** Por defecto, `;` en los idiomas con coma decimal (lo que espera Excel) y `,` en los demás. */
  separator?: string;
  yes?: string;
  no?: string;
}

/** Excel ejecuta como fórmula lo que empieza así. Los teléfonos y números con signo son inofensivos. */
const isFormula = (text: string): boolean => /^[=+\-@\t\r]/.test(text) && !/^[+-][\d\s.,()]*$/.test(text);

function csvText(col: JvTableColumn, row: JvTableRow, o: Required<Pick<JvCsvOptions, 'locale' | 'yes' | 'no'>>): string {
  const value = col.exportValue ? col.exportValue(row) : getValue(row, col.key);
  if (value === null || value === undefined) return '';
  // Los números van sin símbolo ni separador de millares, para poder operar con ellos.
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value.toLocaleString(o.locale, { useGrouping: false, maximumFractionDigits: 15 }) : '';
  }
  if (typeof value === 'boolean') return value ? o.yes : o.no;
  const text =
    !col.exportValue && col.format
      ? col.format(value, row)
      : value instanceof Date
        ? value.toLocaleDateString(o.locale)
        : String(value);
  return isFormula(text) ? `'${text}` : text;
}

/** Convierte filas en CSV (RFC 4180). Omite las columnas de acciones. Función pura. */
export function toCsv(columns: readonly JvTableColumn[], rows: readonly JvTableRow[], options: JvCsvOptions = {}): string {
  const { locale = 'es-ES', yes = 'Sí', no = 'No' } = options;
  const separator = options.separator ?? ((1.5).toLocaleString(locale).includes(',') ? ';' : ',');
  const cols = columns.filter((c) => c.type !== 'actions');
  const quote = (t: string) => (/["\r\n]/.test(t) || t.includes(separator) ? `"${t.replace(/"/g, '""')}"` : t);
  return [cols.map((c) => c.label), ...rows.map((r) => cols.map((c) => csvText(c, r, { locale, yes, no })))]
    .map((line) => line.map(quote).join(separator))
    .join('\r\n');
}

export function downloadText(filename: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
