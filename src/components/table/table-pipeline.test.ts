import { describe, expect, it } from 'vitest';
import {
  clampPage,
  filterRows,
  getValue,
  normalizeText,
  pageCount,
  pageWindow,
  paginate,
  sortRows,
} from './table-pipeline.js';
import type { JvTableColumn } from './table-types.js';

const rows = [
  { id: 1, nombre: 'Lucía Prieto', plan: 'Enterprise', mrr: 2400, estado: 'Activo', empresa: { pais: 'España' } },
  { id: 2, nombre: 'Marco Ruiz', plan: 'Starter', mrr: 190, estado: 'Revisión', empresa: { pais: 'Italia' } },
  { id: 3, nombre: 'Ana Beltrán', plan: 'Business', mrr: 890, estado: 'Activo', empresa: { pais: 'España' } },
  { id: 4, nombre: 'Óscar Gil', plan: 'Starter', mrr: null, estado: 'Baja', empresa: { pais: 'Portugal' } },
];
const cols: JvTableColumn[] = [
  { key: 'nombre', label: 'Nombre' },
  { key: 'plan', label: 'Plan' },
  { key: 'mrr', label: 'MRR', format: (v) => (v == null ? '' : `${v} €`) },
  { key: 'acciones', label: '', type: 'actions' },
];

describe('getValue / normalizeText', () => {
  it('lee rutas con puntos', () => {
    expect(getValue(rows[0], 'empresa.pais')).toBe('España');
    expect(getValue(rows[0], 'empresa.ciudad')).toBeUndefined();
  });
  it('ignora mayúsculas y acentos', () => {
    expect(normalizeText('  LUCÍA Óscar ')).toBe('lucia oscar');
  });
});

describe('filterRows', () => {
  it('busca sin acentos en las columnas buscables', () => {
    expect(filterRows(rows, cols, 'lucia').map((r) => r.id)).toEqual([1]);
    expect(filterRows(rows, cols, 'oscar').map((r) => r.id)).toEqual([4]);
  });
  it('exige que todas las palabras aparezcan', () => {
    expect(filterRows(rows, cols, 'starter marco').map((r) => r.id)).toEqual([2]);
    expect(filterRows(rows, cols, 'starter lucia')).toEqual([]);
  });
  it('busca también en el texto formateado', () => {
    expect(filterRows(rows, cols, '890 €').map((r) => r.id)).toEqual([3]);
  });
  it('aplica filtros por columna: valor, lista y predicado', () => {
    expect(filterRows(rows, cols, '', { estado: 'Activo' }).map((r) => r.id)).toEqual([1, 3]);
    expect(filterRows(rows, cols, '', { plan: ['Starter', 'Business'] }).map((r) => r.id)).toEqual([2, 3, 4]);
    expect(filterRows(rows, cols, '', { mrr: (v) => typeof v === 'number' && v > 500 }).map((r) => r.id)).toEqual([1, 3]);
    expect(filterRows(rows, cols, '', { 'empresa.pais': 'España', estado: 'Activo' }).map((r) => r.id)).toEqual([1, 3]);
  });
  it('ignora filtros vacíos', () => {
    expect(filterRows(rows, cols, '  ', { estado: '', plan: [] })).toHaveLength(4);
  });
});

describe('sortRows', () => {
  it('ordena números y deja los vacíos al final en ambos sentidos', () => {
    const col = { key: 'mrr', label: 'MRR' };
    expect(sortRows(rows, col, 'asc').map((r) => r.id)).toEqual([2, 3, 1, 4]);
    expect(sortRows(rows, col, 'desc').map((r) => r.id)).toEqual([1, 3, 2, 4]);
  });
  it('ordena texto en español (Ó junto a O) y es estable', () => {
    expect(sortRows(rows, { key: 'nombre', label: '' }, 'asc').map((r) => r.id)).toEqual([3, 1, 2, 4]);
    expect(sortRows(rows, { key: 'plan', label: '' }, 'asc').map((r) => r.id)).toEqual([3, 1, 2, 4]);
  });
  it('usa sortValue si existe', () => {
    const col = { key: 'estado', label: '', sortValue: (r: Record<string, unknown>) => ({ Activo: 0, Revisión: 1, Baja: 2 })[r.estado as string] };
    expect(sortRows(rows, col, 'asc').map((r) => r.id)).toEqual([1, 3, 2, 4]);
  });
});

describe('paginación', () => {
  it('calcula páginas y recorta', () => {
    expect(pageCount(23, 10)).toBe(3);
    expect(pageCount(0, 10)).toBe(1);
    expect(clampPage(9, 23, 10)).toBe(3);
    expect(clampPage(0, 23, 10)).toBe(1);
    expect(paginate([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
    expect(paginate([1, 2, 3], 1, 0)).toEqual([1, 2, 3]);
  });
  it('pageWindow con elipsis y tamaño estable', () => {
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(1, 20)).toEqual([1, 2, 3, 4, 5, '…', 20]);
    expect(pageWindow(10, 20)).toEqual([1, '…', 9, 10, 11, '…', 20]);
    expect(pageWindow(20, 20)).toEqual([1, '…', 16, 17, 18, 19, 20]);
    for (let p = 1; p <= 20; p++) expect(pageWindow(p, 20)).toHaveLength(7);
  });
});
