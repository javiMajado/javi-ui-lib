// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './jv-table.js';
import type { JvTable, JvTableColumn } from './jv-table.js';
import { toCsv } from './table-export.js';
import { aggregate } from './table-pipeline.js';

const data = [
  { id: 1, nombre: 'Lucía', mrr: 1200.5, activo: true },
  { id: 2, nombre: 'Íker', mrr: 300, activo: false },
  { id: 3, nombre: 'Noa', mrr: null, activo: true },
];
const columns: JvTableColumn[] = [
  { key: 'nombre', label: 'Nombre', hideable: false },
  { key: 'mrr', label: 'MRR', type: 'number', footer: 'sum', format: (v) => (v == null ? '' : `${v} €`) },
  { key: 'activo', label: 'Activo', type: 'boolean' },
  { key: 'acciones', label: 'Acciones', type: 'actions', actions: [] },
];

async function mount(attrs = '', props: Partial<JvTable> = {}): Promise<JvTable> {
  document.body.innerHTML = `<jv-table ${attrs}></jv-table>`;
  const el = document.querySelector('jv-table') as JvTable;
  Object.assign(el, { columns, data }, props);
  await el.updateComplete;
  return el;
}
const $$ = (el: JvTable, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)];
const headers = (el: JvTable) => $$(el, 'thead th[data-key]').map((th) => th.dataset.key);
const details = (el: HTMLElement, name: string) => {
  const log: Record<string, unknown>[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent).detail));
  return log;
};

describe('columnas', () => {
  it('se ocultan desde el menú, salvo las que no se pueden ocultar', async () => {
    const el = await mount('columns-menu');
    const log = details(el, 'jv-columns-change');
    $$(el, '.columns-btn')[0].click();
    await el.updateComplete;
    expect($$(el, '.columns-list label').map((l) => l.textContent!.trim())).toEqual(['MRR', 'Activo', 'Acciones']);
    const input = $$(el, '.columns-list input')[0] as HTMLInputElement;
    input.checked = false;
    input.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(headers(el)).toEqual(['nombre', 'activo', 'acciones']);
    expect(log).toEqual([{ hidden: ['mrr'] }]);
  });

  it('la búsqueda no encuentra por columnas ocultas', async () => {
    const el = await mount('', { query: '1200' });
    expect(el.visibleRows).toHaveLength(1);
    el.hiddenColumns = ['mrr'];
    expect(el.visibleRows).toHaveLength(0);
  });

  it('las fijas van a los extremos y arrastran la de selección', async () => {
    const el = await mount('selectable="multiple"', {
      columns: [columns[2], { ...columns[3], pinned: 'right' }, columns[1], { ...columns[0], pinned: 'left' }],
    });
    expect(headers(el)).toEqual(['nombre', 'activo', 'mrr', 'acciones']);
    const first = $$(el, 'tbody tr.data')[0];
    expect(first.querySelectorAll('.pin-left').length).toBe(2);
    expect(first.querySelectorAll('.pin-right').length).toBe(1);
  });

  it('se ensanchan con el teclado y avisan', async () => {
    const el = await mount('resizable', { columnWidths: { nombre: 100, mrr: 100, activo: 100, acciones: 100 } });
    const log = details(el, 'jv-column-resize');
    // happy-dom no mide: las celdas dan ancho 0, así que se comprueba el mínimo.
    $$(el, '.resizer')[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }));
    expect(log).toMatchObject([{ key: 'nombre', width: 60 }]);
  });
});

describe('filas', () => {
  it('despliegan su detalle sin contar como pulsadas', async () => {
    const el = await mount('', { rowDetail: (r) => `Detalle de ${r.nombre}`, rowExpandable: (r) => r.id !== 2 });
    const clicks = details(el, 'jv-row-click');
    const log = details(el, 'jv-row-expand');
    expect($$(el, '.expander')).toHaveLength(2);
    $$(el, '.expander')[0].click();
    await el.updateComplete;
    expect($$(el, 'tr.detail').map((r) => r.textContent!.trim())).toEqual(['Detalle de Lucía']);
    expect(log).toMatchObject([{ key: 1, expanded: true }]);
    expect(clicks).toEqual([]);
  });

  it('clickable-rows las hace accesibles con Enter', async () => {
    const el = await mount('clickable-rows');
    const log = details(el, 'jv-row-click');
    const row = $$(el, 'tbody tr.data')[1];
    expect(row.tabIndex).toBe(0);
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(log).toMatchObject([{ index: 1 }]);
  });
});

describe('totales', () => {
  it('calcula ignorando vacíos', () => {
    expect(aggregate(data, 'mrr', 'sum')).toBe(1500.5);
    expect(aggregate(data, 'mrr', 'avg')).toBe(750.25);
    expect(aggregate(data, 'mrr', 'min')).toBe(300);
    expect(aggregate(data, 'mrr', 'count')).toBe(2);
    expect(aggregate([], 'mrr', 'max')).toBeNull();
  });

  it('el pie suma todas las páginas, con el formato de la columna', async () => {
    const el = await mount('page-size="1"');
    expect($$(el, 'tfoot td').map((c) => c.textContent!.trim())).toEqual(['Total', '1500.5 €', '', '']);
  });
});

describe('CSV', () => {
  it('usa números sin formato y el separador del idioma', () => {
    expect(toCsv(columns, data)).toBe('Nombre;MRR;Activo\r\nLucía;1200,5;Sí\r\nÍker;300;No\r\nNoa;;Sí');
    expect(toCsv(columns, data.slice(0, 1), { locale: 'en-US', yes: 'Yes' })).toBe('Nombre,MRR,Activo\r\nLucía,1200.5,Yes');
  });

  it('escapa comillas y neutraliza fórmulas, no teléfonos', () => {
    const cols = [{ key: 'a', label: 'A' }];
    const line = (a: string) => toCsv(cols, [{ a }]).split('\r\n')[1];
    expect(line('di "hola"; ya')).toBe('"di ""hola""; ya"');
    expect(line('=HYPERLINK(1)')).toBe("'=HYPERLINK(1)");
    expect(line('+34 600 000 000')).toBe('+34 600 000 000');
  });

  it('exporta el resultado filtrado o la selección', async () => {
    const el = await mount('selectable="multiple"', { query: 'iker', selectedKeys: [3] });
    expect(el.toCsv().split('\r\n')[1]).toBe('Íker;300;No');
    expect(el.toCsv({ selected: true }).split('\r\n')[1]).toBe('Noa;;Sí');
  });
});
