// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindJvControlValueAccessor, writeJvControlValue } from '../angular/index.js';
import { formatMoment, formatRelative } from '../utils/relative-time.js';
import { parseTime, timeSlots } from '../utils/times.js';
import './avatar/jv-avatar-group.js';
import './command/jv-command.js';
import './descriptions/jv-descriptions.js';
import './kanban/jv-kanban.js';
import './popover/jv-popover.js';
import './rating/jv-rating.js';
import './slider/jv-slider.js';
import './time-picker/jv-time-picker.js';
import './timeline/jv-timeline.js';
import './tree/jv-tree.js';
import { filterCommands, type JvCommand } from './command/jv-command.js';
import type { JvKanban } from './kanban/jv-kanban.js';
import { moveCard, type JvKanbanCard } from './kanban/kanban-logic.js';
import type { JvPopover } from './popover/jv-popover.js';
import type { JvRating } from './rating/jv-rating.js';
import type { JvSlider } from './slider/jv-slider.js';
import type { JvTimePicker } from './time-picker/jv-time-picker.js';
import type { JvTree } from './tree/jv-tree.js';
import { checkState, toggleChecked, visibleRows, type JvTreeItem } from './tree/tree-logic.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function settle(el: LitElement) {
  for (let i = 0; i < 4; i++) await el.updateComplete;
}
async function mount<T extends LitElement>(html: string, props: Partial<T> = {}): Promise<T> {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild as T;
  Object.assign(el, props);
  await settle(el);
  return el;
}
const $ = <T extends HTMLElement = HTMLElement>(el: HTMLElement, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const $$ = (el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)];
const press = (target: EventTarget, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));
const listen = (el: HTMLElement, name: string) => {
  const log: any[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent).detail));
  return log;
};

describe('<jv-time-picker>', () => {
  it('lee las horas como se escriben', () => {
    const cases: Record<string, string | null> = {
      '9': '09:00', '930': '09:30', '1745': '17:45', '9:05': '09:05', '9.30': '09:30', '9h30': '09:30', '17 h': '17:00',
      '9:30 pm': '21:30', '12 am': '00:00', '12:15 p. m.': '12:15', '24:00': null, '9:75': null, '13 pm': null, hola: null, '': null,
    };
    for (const [text, time] of Object.entries(cases)) expect([text, parseTime(text)]).toEqual([text, time]);
  });

  it('propone horas dentro de los límites', () => {
    expect(timeSlots(30, '09:00', '10:30')).toEqual(['09:00', '09:30', '10:00', '10:30']);
    expect(timeSlots(0, '', '')).toHaveLength(96);
  });

  async function type(el: JvTimePicker, text: string) {
    const input = $<HTMLInputElement>(el, 'input');
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle(el);
    return input;
  }

  it('guarda lo escrito aunque no esté en la lista', async () => {
    const el = await mount<JvTimePicker>('<jv-time-picker></jv-time-picker>');
    const log = listen(el, 'jv-change');
    press(await type(el, '907'), 'Enter');
    await settle(el);
    expect([el.value, log, $(el, '.menu')]).toEqual(['09:07', [{ value: '09:07' }], null]);
    (await type(el, 'luego')).dispatchEvent(new Event('blur'));
    await settle(el);
    expect(el.value).toBe('');
    expect(el.validationMessage).toContain('9:30');
  });

  it('con las flechas se elige de la lista', async () => {
    const el = await mount<JvTimePicker>('<jv-time-picker value="10:00" step="30" max="11:00"></jv-time-picker>');
    const input = $(el, 'input');
    press(input, 'ArrowDown');
    await settle(el);
    expect($(el, '.option.active').textContent).toBe('10:00');
    for (let i = 0; i < 5; i++) press(input, 'ArrowDown');
    press(input, 'Enter');
    expect(el.value).toBe('11:00');
  });

  it('avisa si está fuera de los límites', async () => {
    const el = await mount<JvTimePicker>('<jv-time-picker value="07:00" min="08:00"></jv-time-picker>');
    expect(el.validationMessage).toContain('8:00');
  });
});

describe('<jv-slider>', () => {
  const move = async (el: JvSlider, index: number, value: number) => {
    const input = $$(el, 'input')[index] as HTMLInputElement;
    input.value = String(value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(el);
  };

  it('avisa al mover y al soltar', async () => {
    const el = await mount<JvSlider>('<jv-slider value="20" label="Volumen"></jv-slider>');
    const [inputs, changes] = [listen(el, 'jv-input'), listen(el, 'jv-change')];
    await move(el, 0, 45);
    expect([el.value, inputs, changes]).toEqual([45, [{ value: 45, values: [45] }], [{ value: 45, values: [45] }]]);
  });

  it('con intervalo, los tiradores no se cruzan y por defecto abarca todo', async () => {
    const el = await mount<JvSlider>('<jv-slider range max="50"></jv-slider>');
    expect($(el, 'output').textContent).toBe('0 – 50');
    await move(el, 1, 30);
    await move(el, 0, 40);
    expect(el.values).toEqual([30, 30]);
  });

  it('no se sale de los límites, y el porcentaje va de 0 a 1', async () => {
    const el = await mount<JvSlider>('<jv-slider value="3" format="percent"></jv-slider>');
    expect($(el, 'output').textContent!.replace(/\s/g, '')).toBe('100%');
    expect($(el, 'input').getAttribute('step')).toBe('0.01');
  });

  it('en Angular el intervalo es una lista de números', async () => {
    const el = await mount<JvSlider>('<jv-slider range></jv-slider>');
    const onChange = vi.fn();
    const off = bindJvControlValueAccessor(el as never, false, onChange, () => {});
    writeJvControlValue(el as never, false, [10, 20]);
    await settle(el);
    await move(el, 1, 60);
    expect(onChange).toHaveBeenLastCalledWith([10, 60]);
    off();
  });
});

describe('<jv-rating>', () => {
  it('se cambia con el teclado y se vacía', async () => {
    const el = await mount<JvRating>('<jv-rating></jv-rating>');
    const log = listen(el, 'jv-change');
    const stars = $(el, '.stars');
    press(stars, 'ArrowRight');
    press(stars, 'End');
    press(stars, 'End');
    press(stars, 'Home');
    press(stars, 'ArrowLeft');
    expect(log.map((d) => d.value)).toEqual([1, 5, 1, null]);
  });

  it('de solo lectura es una imagen con su descripción y admite decimales', async () => {
    const el = await mount<JvRating>('<jv-rating value="4.5" readonly label="Servicio"></jv-rating>');
    const stars = $(el, '.stars');
    expect([stars.getAttribute('role'), stars.getAttribute('aria-label')]).toEqual(['img', 'Servicio: 4,5 de 5']);
    expect($$(el, '.full')).toHaveLength(5);
    press(stars, 'ArrowRight');
    expect(el.value).toBe(4.5);
  });

  it('required obliga a valorar', async () => {
    const el = await mount<JvRating>('<jv-rating required></jv-rating>');
    expect(el.validationMessage).not.toBe('');
    el.value = 3;
    expect(el.validationMessage).toBe('');
  });
});

describe('<jv-popover>', () => {
  const HTML = '<jv-popover label="Filtros"><button slot="trigger">Filtrar</button><input /></jv-popover>';

  it('se abre con su botón y se cierra con Escape o al pulsar fuera', async () => {
    const el = await mount<JvPopover>(HTML);
    const log = listen(el, 'jv-toggle');
    const trigger = el.querySelector('button')!;
    $(el, '.anchor').click(); // happy-dom no lleva el clic del slot a su contenedor
    await settle(el);
    expect([el.open, trigger.getAttribute('aria-expanded'), $(el, '[role=dialog]').getAttribute('aria-label')]).toEqual([true, 'true', 'Filtros']);
    el.querySelector('input')!.click();
    expect(el.open).toBe(true);
    press($(el, '.menu'), 'Escape');
    expect(el.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
    el.show();
    document.body.click();
    expect(log).toEqual([{ open: true }, { open: false }, { open: true }, { open: false }]);
  });
});

describe('<jv-descriptions> y <jv-avatar-group>', () => {
  it('un dato vacío se muestra con un guion', async () => {
    const el = await mount<LitElement>('<jv-descriptions><jv-description label="NIF"></jv-description><jv-description label="Ciudad">Madrid</jv-description></jv-descriptions>');
    const [empty, full] = [...el.children] as LitElement[];
    await settle(empty);
    await settle(full);
    expect([$(empty, '.none')?.textContent, $(full, '.none')]).toEqual(['—', null]);
  });

  it('resume los avatares que no caben', async () => {
    const el = await mount<LitElement>('<jv-avatar-group max="2" size="sm" total="10"><jv-avatar name="A"></jv-avatar><jv-avatar name="B"></jv-avatar><jv-avatar name="C"></jv-avatar></jv-avatar-group>');
    await new Promise((r) => setTimeout(r));
    await settle(el);
    expect([...el.children].map((a) => (a as HTMLElement).hidden)).toEqual([false, false, true]);
    expect([$(el, '.more').textContent, $(el, '.more').getAttribute('aria-label')]).toEqual(['+8', '8 personas más']);
  });
});

describe('<jv-timeline>', () => {
  it('escribe las fechas como se dicen', () => {
    const now = new Date(2026, 11, 17, 12, 0);
    const say = (text: string) => formatRelative(text, 'es-ES', now);
    expect(say('2026-12-17T11:59:40')).toBe('ahora');
    expect(say('2026-12-17T11:15')).toBe('hace 45 minutos');
    expect(say('2026-12-17T14:30')).toBe('dentro de 2 horas');
    expect(say('2026-12-16T09:00')).toBe('ayer');
    expect(say('2026-12-17')).toBe('hoy');
    expect(say('2026-12-12')).toBe('hace 5 días');
    expect(say('2026-11-02')).toBe('2 nov');
    expect(say('2024-11-02')).toBe('2 nov 2024');
    expect(say('Fase 1')).toBe('Fase 1');
    expect(formatMoment('2026-12-17', 'es-ES')).toBe('17 de diciembre de 2026');
  });

  it('cada entrada es un elemento de lista', async () => {
    const el = await mount<LitElement>('<jv-timeline><jv-timeline-item title="Alta" date="2020-01-02">Por Ana</jv-timeline-item></jv-timeline>');
    const item = el.firstElementChild as LitElement;
    await settle(item);
    expect([el.getAttribute('role'), item.getAttribute('role'), $(item, 'time').textContent]).toEqual(['list', 'listitem', '2 ene 2020']);
  });
});

describe('<jv-kanban>', () => {
  const COLUMNS = [{ id: 'a', title: 'Pendiente' }, { id: 'b', title: 'En curso', limit: 1 }, { id: 'c', title: 'Hecho' }];
  const card = (id: string, column: string, extra: Partial<JvKanbanCard> = {}): JvKanbanCard => ({ id, column, title: id, ...extra });
  const CARDS = [card('1', 'a'), card('2', 'b'), card('3', 'a'), card('4', 'a')];
  const order = (cards: readonly JvKanbanCard[]) => cards.map((c) => c.column + c.id).join(' ');

  it('mueve dentro de la columna y entre columnas', () => {
    expect(order(moveCard(CARDS, '1', 'a', 1))).toBe('b2 a3 a1 a4');
    expect(order(moveCard(CARDS, '1', 'a', 99))).toBe('b2 a3 a4 a1');
    expect(order(moveCard(CARDS, '4', 'b', 0))).toBe('a1 b4 b2 a3');
    expect(order(moveCard(CARDS, '1', 'c', 0))).toBe('b2 a3 a4 c1');
    expect(moveCard(CARDS, '3', 'a', 1)).toBe(CARDS);
    expect(moveCard(CARDS, 'x', 'a', 1)).toBe(CARDS);
  });

  const focused = (el: HTMLElement) => el.shadowRoot!.activeElement as HTMLElement;
  const keys = async (el: JvKanban, ...list: string[]) => {
    for (const k of list) {
      press(focused(el), k);
      await settle(el);
    }
  };

  it('con el teclado se coge, se mueve y se suelta', async () => {
    const el = await mount<JvKanban>('<jv-kanban></jv-kanban>', { columns: COLUMNS, cards: CARDS });
    const log = listen(el, 'jv-card-move');
    $$(el, '.card')[0].focus();
    await keys(el, ' ', 'ArrowRight', 'ArrowDown');
    expect($(el, '[role=status]').textContent).toBe('En curso, posición 2 de 2');
    expect(el.cards).toBe(CARDS);
    await keys(el, ' ');
    expect(log).toEqual([{ card: { ...CARDS[0], column: 'b' }, from: 'a', to: 'b', index: 1, cards: el.cards }]);
    expect(focused(el).dataset.id).toBe('1');
    expect($$(el, '.count')[1].className).toContain('over');
  });

  it('Escape y preventDefault dejan la tarjeta en su sitio', async () => {
    const el = await mount<JvKanban>('<jv-kanban></jv-kanban>', { columns: COLUMNS, cards: CARDS });
    $$(el, '.card')[0].focus();
    await keys(el, ' ', 'ArrowRight', 'Escape');
    expect(order(el.cards)).toBe(order(CARDS));
    expect($$(el, '.list')[0].querySelectorAll('.card')).toHaveLength(3);
    el.addEventListener('jv-card-move', (e) => e.preventDefault());
    await keys(el, ' ', 'ArrowRight', ' ');
    expect(el.cards).toBe(CARDS);
    expect($$(el, '.list')[0].querySelectorAll('.card')).toHaveLength(3);
  });

  it('avisa al pulsar, y no mueve las bloqueadas ni en solo lectura', async () => {
    const cards = [card('1', 'a', { locked: true }), card('2', 'a')];
    const el = await mount<JvKanban>('<jv-kanban addable></jv-kanban>', { columns: COLUMNS, cards });
    const [clicks, adds, moves] = [listen(el, 'jv-card-click'), listen(el, 'jv-card-add'), listen(el, 'jv-card-move')];
    $$(el, '.card')[0].click();
    $$(el, '.add')[2].click();
    $$(el, '.card')[0].focus();
    await keys(el, ' ', 'ArrowRight', ' ');
    el.readonly = true;
    await settle(el);
    $$(el, '.card')[1].focus();
    await keys(el, ' ', 'ArrowRight', ' ');
    expect([clicks, adds, moves]).toEqual([[{ card: cards[0] }], [{ column: 'c' }], []]);
  });
});

describe('<jv-tree>', () => {
  const ITEMS: JvTreeItem[] = [
    { id: 'doc', label: 'Documentos', children: [{ id: 'fac', label: 'Facturas', children: [{ id: 'f1', label: 'Enero' }, { id: 'f2', label: 'Febrero', disabled: true }] }, { id: 'con', label: 'Contratos' }] },
    { id: 'img', label: 'Imágenes' },
  ];
  const children = (i: JvTreeItem) => i.children ?? [];
  const ids = (...a: Parameters<typeof visibleRows>) => visibleRows(...a).map((r) => r.item.id);

  it('enseña lo desplegado y, al filtrar, lo que coincide con sus carpetas', () => {
    expect(ids(ITEMS, children, new Set())).toEqual(['doc', 'img']);
    expect(ids(ITEMS, children, new Set(['doc']))).toEqual(['doc', 'fac', 'con', 'img']);
    expect(ids(ITEMS, children, new Set(), 'ener')).toEqual(['doc', 'fac', 'f1']);
    expect(ids(ITEMS, children, new Set(), 'imagenes')).toEqual(['img']);
    expect(ids(ITEMS, children, new Set(), 'nada')).toEqual([]);
  });

  it('marcar una carpeta marca su contenido, salvo lo deshabilitado', () => {
    const checked = toggleChecked(ITEMS[0], children, []);
    expect(checked).toEqual(['f1', 'con']);
    expect(checkState(ITEMS[0], children, new Set(checked))).toBe('mixed');
    expect(toggleChecked(ITEMS[0], children, checked)).toEqual([]);
  });

  it('se maneja con el teclado', async () => {
    const el = await mount<JvTree>('<jv-tree checkable></jv-tree>', { items: ITEMS });
    const [selects, checks] = [listen(el, 'jv-select'), listen(el, 'jv-change')];
    $(el, '.row').focus();
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowDown', ' ', 'Enter', 'ArrowLeft', 'ArrowLeft']) {
      press(el.shadowRoot!.activeElement!, k);
      await settle(el);
    }
    expect(checks).toEqual([{ checked: ['con'] }]);
    expect(selects).toEqual([{ id: 'con', item: ITEMS[0].children![1] }]);
    expect($$(el, '.row')).toHaveLength(2);
    expect($(el, '.row').getAttribute('aria-checked')).toBe('mixed');
  });

  it('pulsar una carpeta la elige y la despliega; con casillas, pulsar un nombre sin hijos lo marca', async () => {
    const el = await mount<JvTree>('<jv-tree></jv-tree>', { items: ITEMS });
    const [selects, toggles] = [listen(el, 'jv-select'), listen(el, 'jv-toggle')];
    $(el, '.row[data-id="doc"]').click();
    await settle(el);
    expect(selects.map((d) => (d as { id: string }).id)).toEqual(['doc']);
    expect(toggles).toMatchObject([{ id: 'doc', open: true }]);
    expect($$(el, '.row')).toHaveLength(4);
    $(el, '.row[data-id="doc"]').click();
    await settle(el);
    expect($$(el, '.row')).toHaveLength(2);

    const box = await mount<JvTree>('<jv-tree checkable></jv-tree>', { items: ITEMS, expanded: ['doc'] });
    const checks = listen(box, 'jv-change');
    $(box, '.row[data-id="con"]').click();
    $(box, '.row[data-id="fac"]').click();
    await settle(box);
    expect(checks).toEqual([{ checked: ['con'] }]);
    expect($$(box, '.row')).toHaveLength(6);
  });

  it('carga los hijos al desplegar y reintenta si falla', async () => {
    const loadChildren = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue([{ id: 'h', label: 'Hijo' }]);
    const el = await mount<JvTree>('<jv-tree></jv-tree>', { items: [{ id: 'x', label: 'X', lazy: true }], loadChildren });
    const open = async () => {
      $(el, '.arrow').click();
      await new Promise((r) => setTimeout(r));
      await settle(el);
    };
    await open();
    expect([el.expanded, $$(el, '.row').length]).toEqual([[], 1]);
    await open();
    expect($$(el, '.row')).toHaveLength(2);
    await open();
    await open();
    expect(loadChildren).toHaveBeenCalledTimes(2);
  });
});

describe('<jv-command>', () => {
  const ITEMS = [
    { id: 'new', label: 'Crear factura', group: 'Acciones' },
    { id: 'go', label: 'Facturas', group: 'Pantallas', keywords: ['cobros'] },
    { id: 'off', label: 'Facturar todo', group: 'Acciones', disabled: true },
  ];

  it('ordena por parecido y busca también en las palabras clave', () => {
    const find = (q: string) => filterCommands(ITEMS, q).map((i) => i.id);
    expect(find('factura')).toEqual(['go', 'off', 'new']);
    expect(find('COBROS')).toEqual(['go']);
    expect(find('factura pantallas')).toEqual(['go']);
    expect(find('xyz')).toEqual([]);
  });

  it('se abre con Ctrl+K, se elige con Enter y se cierra', async () => {
    const el = await mount<JvCommand>('<jv-command></jv-command>', { items: ITEMS });
    const log: string[] = [];
    el.addEventListener('jv-close', () => log.push('close'));
    el.addEventListener('jv-select', (e) => log.push((e as CustomEvent).detail.item.id));
    press(document, 'k', { ctrlKey: true });
    await settle(el);
    const input = $<HTMLInputElement>(el, 'input');
    // De «Crear factura» salta la deshabilitada y pasa a la de otro grupo.
    press(input, 'ArrowDown');
    await settle(el);
    expect($(el, '.option.active').textContent).toContain('Facturas');
    press(input, 'Enter');
    await settle(el);
    expect([el.open, log]).toEqual([false, ['close', 'go']]);
  });

  it('con remote pide los resultados', async () => {
    const el = await mount<JvCommand>('<jv-command remote></jv-command>', { items: ITEMS });
    const log = listen(el, 'jv-search');
    el.show();
    await settle(el);
    const input = $<HTMLInputElement>(el, 'input');
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    await settle(el);
    expect(log).toEqual([{ query: '' }, { query: 'zzz' }]);
    expect($$(el, '.option')).toHaveLength(3);
  });
});
