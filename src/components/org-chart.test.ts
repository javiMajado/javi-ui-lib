// @vitest-environment happy-dom
import { html } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import './org-chart/jv-org-chart.js';
import type { JvOrgChart, JvOrgNode } from './org-chart/jv-org-chart.js';
import { ancestorIds, countDescendants, idsWithChildren, indexNodes } from './org-chart/org-logic.js';

const NODES: JvOrgNode[] = [
  {
    id: 'ceo',
    name: 'Lucía Ortega',
    title: 'Dirección',
    children: [
      { id: 'cto', name: 'Marcos Peña', children: [{ id: 'front', name: 'Ana Ruiz' }, { id: 'back', name: 'Leo Vidal' }] },
      { id: 'cfo', name: 'Elena Soto', description: 'Cuentas y compras.', badge: 4 },
    ],
  },
];

async function mount(setup: (el: JvOrgChart) => void = () => {}): Promise<JvOrgChart> {
  document.body.innerHTML = '<jv-org-chart></jv-org-chart>';
  const el = document.body.firstElementChild as JvOrgChart;
  el.nodes = NODES;
  setup(el);
  for (let i = 0; i < 4; i++) await el.updateComplete;
  return el;
}
const settle = async (el: JvOrgChart) => {
  for (let i = 0; i < 3; i++) await el.updateComplete;
};
const card = (el: JvOrgChart, id: string) => el.shadowRoot!.querySelector<HTMLElement>(`.card[data-id="${id}"]`);
const ids = (el: JvOrgChart) => [...el.shadowRoot!.querySelectorAll<HTMLElement>('.card')].map((c) => c.dataset.id);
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

describe('org-logic', () => {
  it('indexa padres, hermanos y niveles, y cuenta los descendientes', () => {
    const index = indexNodes(NODES);
    expect(index.get('front')?.parent?.id).toBe('cto');
    expect(index.get('front')?.level).toBe(3);
    expect(index.get('cfo')?.siblings.map((n) => n.id)).toEqual(['cto', 'cfo']);
    expect(ancestorIds(index, 'back')).toEqual(['ceo', 'cto']);
    expect(countDescendants(NODES[0])).toBe(4);
    expect(idsWithChildren(NODES)).toEqual(['ceo', 'cto']);
    expect(idsWithChildren(NODES, 2)).toEqual(['cto']);
  });
});

describe('jv-org-chart', () => {
  it('pinta todo el árbol como tree, sin avatar si el nodo no trae foto', async () => {
    const el = await mount();
    expect(ids(el)).toEqual(['ceo', 'cto', 'front', 'back', 'cfo']);
    expect(el.shadowRoot!.querySelector('[role="tree"]')).toBeTruthy();
    expect(el.shadowRoot!.querySelector('jv-avatar')).toBeNull();
    expect(card(el, 'cfo')!.querySelector('.desc')?.textContent).toBe('Cuentas y compras.');
    expect(card(el, 'cfo')!.getAttribute('aria-level')).toBe('2');
    expect(card(el, 'ceo')!.getAttribute('aria-label')).toContain('4 por debajo');
  });

  it('con avatars muestra iniciales; con icono, el icono', async () => {
    const el = await mount((e) => {
      e.avatars = true;
      e.nodes = [{ id: 'a', name: 'Ana Ruiz', children: [{ id: 'b', name: 'Ventas', icon: 'briefcase' }] }];
    });
    expect(el.shadowRoot!.querySelectorAll('jv-avatar').length).toBe(1);
    expect(card(el, 'b')!.querySelector('.icon-tile')).toBeTruthy();
  });

  it('renderNode sustituye el contenido de la tarjeta', async () => {
    const el = await mount((e) => {
      e.renderNode = (node) => (node.id === 'cfo' ? html`<em class="mine">${node.name}!</em>` : undefined);
    });
    expect(card(el, 'cfo')!.querySelector('.mine')?.textContent).toBe('Elena Soto!');
    expect(card(el, 'cfo')!.classList.contains('custom')).toBe(true);
    expect(card(el, 'ceo')!.querySelector('.name')).toBeTruthy();
  });

  it('al pulsar elige la tarjeta y avisa', async () => {
    const el = await mount();
    const log = details(el, 'jv-select');
    card(el, 'back')!.click();
    await settle(el);
    expect(el.selected).toBe('back');
    expect(log[0].id).toBe('back');
    expect(card(el, 'back')!.getAttribute('aria-selected')).toBe('true');
  });

  it('pliega y despliega equipos, y depth pliega al cargar', async () => {
    const el = await mount((e) => {
      e.collapsible = true;
      e.depth = 2;
    });
    expect(el.collapsed).toEqual(['cto']);
    expect(ids(el)).toEqual(['ceo', 'cto', 'cfo']);
    const log = details(el, 'jv-toggle');
    el.shadowRoot!.querySelector<HTMLButtonElement>('.card[data-id="cto"] + .toggle')!.click();
    await settle(el);
    expect(ids(el)).toContain('front');
    expect(log[0]).toMatchObject({ id: 'cto', open: true });
    el.collapseAll();
    await settle(el);
    expect(ids(el)).toEqual(['ceo']);
    el.expandAll();
    await settle(el);
    expect(ids(el).length).toBe(5);
  });

  it('se mueve con el teclado con un solo punto de tabulación', async () => {
    const el = await mount((e) => (e.collapsible = true));
    const tabbable = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>('.card[tabindex="0"]')].map((c) => c.dataset.id);
    expect(tabbable()).toEqual(['ceo']);
    press(card(el, 'ceo')!, 'ArrowDown');
    await settle(el);
    expect(tabbable()).toEqual(['cto']);
    press(card(el, 'cto')!, 'ArrowRight');
    await settle(el);
    expect(tabbable()).toEqual(['cfo']);
    press(card(el, 'cfo')!, 'ArrowUp');
    await settle(el);
    expect(tabbable()).toEqual(['ceo']);
    press(card(el, 'ceo')!, ' ');
    await settle(el);
    expect(ids(el)).toEqual(['ceo']);
  });

  it('en horizontal giran las flechas y stack-leaves no aplica', async () => {
    const el = await mount((e) => {
      e.orientation = 'horizontal';
      e.stackLeaves = true;
    });
    const tabbable = () => el.shadowRoot!.querySelector<HTMLElement>('.card[tabindex="0"]')!.dataset.id;
    expect(el.getAttribute('orientation')).toBe('horizontal');
    expect(el.shadowRoot!.querySelector('.stack')).toBeNull();
    press(card(el, 'ceo')!, 'ArrowRight');
    await settle(el);
    expect(tabbable()).toBe('cto');
    press(card(el, 'cto')!, 'ArrowDown');
    await settle(el);
    expect(tabbable()).toBe('cfo');
    press(card(el, 'cfo')!, 'ArrowLeft');
    await settle(el);
    expect(tabbable()).toBe('ceo');
  });

  it('si el elegido queda plegado, el foco vuelve a un nodo visible', async () => {
    const el = await mount((e) => {
      e.collapsible = true;
      e.selected = 'front';
    });
    expect(card(el, 'front')!.tabIndex).toBe(0);
    el.collapsed = ['cto'];
    await settle(el);
    expect(card(el, 'ceo')!.tabIndex).toBe(0);
  });

  it('el zoom va por pasos y respeta los límites', async () => {
    const el = await mount((e) => (e.controls = true));
    const log = details(el, 'jv-zoom');
    const [out, reset, zin] = el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.zoom button');
    zin.click();
    await settle(el);
    expect(el.zoom).toBe(1.1);
    out.click();
    out.click();
    await settle(el);
    expect(el.zoom).toBe(0.9);
    expect(reset.textContent?.trim()).toBe('90 %');
    expect(log.length).toBe(3);
  });

  it('sin nodos muestra el aviso', async () => {
    const el = await mount((e) => (e.nodes = []));
    expect(el.shadowRoot!.querySelector('.empty')?.textContent).toContain('No hay nada');
  });
});
