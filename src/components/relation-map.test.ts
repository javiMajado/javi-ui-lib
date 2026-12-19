// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import './relation-map/jv-relation-map.js';
import type { JvRelationMap } from './relation-map/jv-relation-map.js';
import {
  countCrossings,
  initialOrder,
  onPath,
  orderColumns,
  relatedTo,
  type JvRelationColumn,
  type JvRelationLink,
  type JvRelationNode,
} from './relation-map/relation-logic.js';

const COLUMNS: JvRelationColumn[] = [
  { id: 'a', title: 'Sedes' },
  { id: 'b', title: 'Plataformas' },
  { id: 'c', title: 'Servicios' },
];
const NODES: JvRelationNode[] = [
  { id: 'mad', column: 'a', name: 'Madrid' },
  { id: 'bcn', column: 'a', name: 'Barcelona' },
  { id: 'aws', column: 'b', name: 'AWS' },
  { id: 'azure', column: 'b', name: 'Azure' },
  { id: 'crm', column: 'c', name: 'CRM' },
  { id: 'mail', column: 'c', name: 'Correo' },
  { id: 'erp', column: 'c', name: 'ERP' },
];
const LINKS: JvRelationLink[] = [
  { from: 'mad', to: 'azure' },
  { from: 'bcn', to: 'aws' },
  { from: 'bcn', to: 'azure' },
  { from: 'aws', to: 'crm' },
  { from: 'azure', to: 'mail' },
  { from: 'mad', to: 'erp' },
];

async function mount(setup: (el: JvRelationMap) => void = () => {}): Promise<JvRelationMap> {
  document.body.innerHTML = '<jv-relation-map></jv-relation-map>';
  const el = document.body.firstElementChild as JvRelationMap;
  el.columns = COLUMNS;
  el.nodes = NODES;
  el.links = LINKS;
  setup(el);
  for (let i = 0; i < 4; i++) await el.updateComplete;
  return el;
}
const settle = async (el: JvRelationMap) => {
  for (let i = 0; i < 3; i++) await el.updateComplete;
};
const card = (el: JvRelationMap, id: string) => el.shadowRoot!.querySelector<HTMLElement>(`.card[data-id="${id}"]`)!;
const columnIds = (el: JvRelationMap) =>
  [...el.shadowRoot!.querySelectorAll('.list')].map((l) => [...l.querySelectorAll<HTMLElement>('.card')].map((c) => c.dataset.id));
const press = (target: EventTarget, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
const details = (el: HTMLElement, name: string) => {
  const log: Record<string, unknown>[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent).detail));
  return log;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('relation-logic', () => {
  it('ordenar las columnas reduce los cruces y respeta las columnas', () => {
    const start = initialOrder(COLUMNS, NODES);
    expect(countCrossings(start, LINKS)).toBeGreaterThan(0);
    const order = orderColumns(COLUMNS, NODES, LINKS);
    expect(countCrossings(order, LINKS)).toBeLessThan(countCrossings(start, LINKS));
    expect([...order.get('a')!].sort()).toEqual(['bcn', 'mad']);
    expect(order.get('c')!.length).toBe(3);
  });

  it('sin cruces deja el orden de partida', () => {
    const links = [
      { from: 'mad', to: 'aws' },
      { from: 'bcn', to: 'azure' },
    ];
    expect(orderColumns(COLUMNS, NODES, links)).toEqual(initialOrder(COLUMNS, NODES));
  });

  it('encuentra todo lo relacionado por delante y por detrás, y qué líneas forman el camino', () => {
    const rel = relatedTo('azure', LINKS);
    expect([...rel.upstream].sort()).toEqual(['bcn', 'mad']);
    expect([...rel.downstream]).toEqual(['mail']);
    expect(onPath({ from: 'bcn', to: 'azure' }, 'azure', rel)).toBe(true);
    expect(onPath({ from: 'azure', to: 'mail' }, 'azure', rel)).toBe(true);
    // mad → erp no pasa por azure aunque mad esté por detrás
    expect(onPath({ from: 'mad', to: 'erp' }, 'azure', rel)).toBe(false);
    expect(onPath({ from: 'bcn', to: 'aws' }, 'azure', rel)).toBe(false);
  });

  it('aguanta ciclos sin colgarse', () => {
    const rel = relatedTo('x', [
      { from: 'x', to: 'y' },
      { from: 'y', to: 'x' },
    ]);
    expect([...rel.downstream]).toEqual(['y']);
  });
});

describe('jv-relation-map', () => {
  it('pinta columnas con título y cuenta, y respeta ordering="none"', async () => {
    const el = await mount((e) => (e.ordering = 'none'));
    expect([...el.shadowRoot!.querySelectorAll('.col-head')].map((h) => [...h.children].map((s) => s.textContent).join(' '))).toEqual([
      'Sedes 2',
      'Plataformas 2',
      'Servicios 3',
    ]);
    expect(columnIds(el)).toEqual([['mad', 'bcn'], ['aws', 'azure'], ['crm', 'mail', 'erp']]);
    expect(card(el, 'bcn').getAttribute('aria-label')).toContain('0 de entrada, 2 de salida');
  });

  it('al elegir avisa con lo relacionado y atenúa lo demás', async () => {
    const el = await mount();
    const log = details(el, 'jv-select');
    card(el, 'azure').click();
    await settle(el);
    expect(log[0]).toMatchObject({ id: 'azure', downstream: ['mail'] });
    expect((log[0].upstream as string[]).sort()).toEqual(['bcn', 'mad']);
    expect(card(el, 'azure').getAttribute('aria-pressed')).toBe('true');
    expect(card(el, 'crm').classList.contains('dim')).toBe(true);
    expect(card(el, 'mail').classList.contains('related')).toBe(true);
    // Pulsar otra vez quita la elección
    card(el, 'azure').click();
    await settle(el);
    expect(el.selected).toBe('');
    expect(log[1].id).toBe('');
  });

  it('isolate oculta lo que no tiene que ver con el elegido', async () => {
    const el = await mount((e) => {
      e.isolate = true;
      e.selected = 'crm';
    });
    expect(columnIds(el).flat().sort()).toEqual(['aws', 'bcn', 'crm']);
    el.selected = '';
    await settle(el);
    expect(columnIds(el).flat().length).toBe(7);
  });

  it('con el teclado: dentro de la columna y a un relacionado de la de al lado', async () => {
    const el = await mount((e) => (e.ordering = 'none'));
    const tabbable = () => el.shadowRoot!.querySelector<HTMLElement>('.card[tabindex="0"]')!.dataset.id;
    expect(tabbable()).toBe('mad');
    press(card(el, 'mad'), 'ArrowRight');
    await settle(el);
    expect(tabbable()).toBe('azure');
    press(card(el, 'azure'), 'ArrowUp');
    await settle(el);
    expect(tabbable()).toBe('aws');
    press(card(el, 'aws'), 'ArrowRight');
    await settle(el);
    expect(tabbable()).toBe('crm');
    press(card(el, 'crm'), 'Enter');
    await settle(el);
    expect(el.selected).toBe('crm');
    press(card(el, 'crm'), 'Escape');
    await settle(el);
    expect(el.selected).toBe('');
  });

  it('las columnas vacías y la falta de datos tienen su aviso', async () => {
    const el = await mount((e) => (e.nodes = NODES.filter((n) => n.column !== 'b')));
    expect(el.shadowRoot!.querySelectorAll('.col-empty').length).toBe(1);
    el.nodes = [];
    await settle(el);
    expect(el.shadowRoot!.querySelector('.empty')).toBeTruthy();
  });
});
