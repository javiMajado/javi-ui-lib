// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './jv-table.js';
import type { JvTable, JvTableColumn } from './jv-table.js';

const data = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  nombre: i === 0 ? 'Lucía Prieto' : `Persona ${i + 1}`,
  estado: i % 3 === 0 ? 'Activo' : 'Baja',
  activo: i % 2 === 0,
}));
const columns: JvTableColumn[] = [
  { key: 'nombre', label: 'Nombre', sortable: true, icon: 'user' },
  { key: 'estado', label: 'Estado', type: 'badge', badge: { Activo: 'success', Baja: 'neutral' } },
  { key: 'activo', label: 'Activo', type: 'boolean' },
  {
    key: 'acciones',
    label: 'Acciones',
    type: 'actions',
    actions: [
      { id: 'editar', label: 'Editar', icon: 'pencil' },
      { id: 'borrar', label: 'Borrar', icon: 'trash-2', danger: true, disabled: (r) => r.estado === 'Activo' },
    ],
  },
];

async function mount(attrs = ''): Promise<JvTable> {
  document.body.innerHTML = `<jv-table ${attrs}></jv-table>`;
  const el = document.querySelector('jv-table') as JvTable;
  el.columns = columns;
  el.data = data;
  await el.updateComplete;
  return el;
}
const bodyRows = (el: JvTable) => el.shadowRoot!.querySelectorAll('tbody tr.data');

describe('<jv-table> v2', () => {
  it('pagina en cliente y muestra el paginador', async () => {
    const el = await mount('page-size="10"');
    expect(bodyRows(el)).toHaveLength(10);
    const pag = el.shadowRoot!.querySelector('jv-paginator')!;
    expect(pag.total).toBe(23);
    pag.goTo(3);
    await el.updateComplete;
    expect(el.page).toBe(3);
    expect(bodyRows(el)).toHaveLength(3);
  });

  it('pinta iconos, badges, booleanos y botones de acción', async () => {
    const el = await mount('page-size="5"');
    const first = bodyRows(el)[0];
    expect(first.querySelector('jv-icon[name="user"]')).not.toBeNull();
    expect(first.querySelector('jv-badge')!.getAttribute('variant')).toBe('success');
    expect(first.querySelector('jv-icon[name="check"]')).not.toBeNull();
    const buttons = first.querySelectorAll('button.act');
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute('aria-label')).toBe('Editar');
    expect((buttons[1] as HTMLButtonElement).disabled).toBe(true);
  });

  it('emite jv-row-action sin disparar jv-row-click', async () => {
    const el = await mount();
    const events: string[] = [];
    let detail: { action?: string; row?: { id: number } } = {};
    el.addEventListener('jv-row-action', (e) => {
      events.push('action');
      detail = (e as CustomEvent).detail;
    });
    el.addEventListener('jv-row-click', () => events.push('click'));
    (bodyRows(el)[1].querySelector('button.act') as HTMLButtonElement).click();
    expect(events).toEqual(['action']);
    expect(detail.action).toBe('editar');
    expect(detail.row?.id).toBe(2);
  });

  it('filtra con la búsqueda y con filtros por columna, volviendo a la página 1', async () => {
    const el = await mount('page-size="10"');
    el.page = 3;
    el.query = 'lucia';
    el.page = 1;
    await el.updateComplete;
    expect(bodyRows(el)).toHaveLength(1);
    el.query = '';
    el.filters = { estado: 'Activo' };
    await el.updateComplete;
    expect(bodyRows(el)).toHaveLength(8);
  });

  it('muestra un estado vacío al no haber resultados', async () => {
    const el = await mount();
    el.query = 'zzz';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('tr.empty')!.textContent).toContain('Sin resultados');
  });

  it('selecciona filas y todas las visibles', async () => {
    const el = await mount('selectable="multiple" page-size="5"');
    let keys: unknown[] = [];
    el.addEventListener('jv-selection-change', (e) => (keys = (e as CustomEvent).detail.keys));
    const head = el.shadowRoot!.querySelector('thead input') as HTMLInputElement;
    head.checked = true;
    head.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(keys).toEqual([1, 2, 3, 4, 5]);
    expect(el.selectedRows).toHaveLength(5);
    expect(el.shadowRoot!.querySelectorAll('tr.selected')).toHaveLength(5);
    el.clearSelection();
    expect(el.selectedKeys).toEqual([]);
  });

  it('ordena al pulsar la cabecera', async () => {
    const el = await mount();
    (el.shadowRoot!.querySelector('.sort-btn') as HTMLButtonElement).click();
    (el.shadowRoot!.querySelector('.sort-btn') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(el.sortDir).toBe('desc');
    expect(el.shadowRoot!.querySelector('th[aria-sort="descending"]')).not.toBeNull();
  });

  it('en modo lazy no procesa datos y emite jv-query', async () => {
    const el = await mount('lazy page-size="10" total-records="230"');
    expect(bodyRows(el)).toHaveLength(23);
    let q: { page?: number } = {};
    el.addEventListener('jv-query', (e) => (q = (e as CustomEvent).detail));
    el.shadowRoot!.querySelector('jv-paginator')!.goTo(4);
    expect(q.page).toBe(4);
  });

  it('oculta el selector de filas con page-size-options vacío', async () => {
    const el = await mount('page-size="5"');
    el.pageSizeOptions = [];
    await el.updateComplete;
    const pag = el.shadowRoot!.querySelector('jv-paginator')!;
    await pag.updateComplete;
    expect(pag.shadowRoot!.querySelector('.size')).toBeNull();
  });

  it('pinta esqueletos mientras carga', async () => {
    const el = await mount('loading page-size="4"');
    expect(el.shadowRoot!.querySelectorAll('.sk').length).toBeGreaterThan(0);
    expect(el.shadowRoot!.querySelector('table')!.getAttribute('aria-busy')).toBe('true');
  });
});
