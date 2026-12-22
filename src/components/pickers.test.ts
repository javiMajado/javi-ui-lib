// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import './color-picker/jv-color-picker.js';
import './tree-select/jv-tree-select.js';
import type { JvColorPicker } from './color-picker/jv-color-picker.js';
import { hexToHsv, hsvToHex, normalizeHex, prefersLightText } from './color-picker/color-logic.js';
import { treePath, type JvTreeSelect } from './tree-select/jv-tree-select.js';
import type { JvTreeItem } from './tree/jv-tree.js';

async function settle(el: LitElement) {
  for (let i = 0; i < 4; i++) await el.updateComplete;
}
async function mount<T extends LitElement>(markup: string): Promise<T> {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as T;
  await settle(el);
  return el;
}
const press = (target: EventTarget, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));
const details = (el: HTMLElement, name: string) => {
  const log: Record<string, unknown>[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent).detail));
  return log;
};
const $ = <T extends HTMLElement>(el: HTMLElement, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement = HTMLElement>(el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll<T>(sel)];
/** happy-dom no implementa ElementInternals: se mira lo que el control entregaría al formulario. */
const formValue = (el: HTMLElement) => (el as unknown as { formValue(): unknown }).formValue();
const invalidMessage = (el: HTMLElement) => (el as unknown as { computeValidity(): { message: string } }).computeValidity().message;
const type = (input: HTMLInputElement, value: string, commit = false) => {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  if (commit) input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('lógica de color', () => {
  it('normaliza lo escrito a #rrggbb', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(normalizeHex(' 4338CA ')).toBe('#4338ca');
    expect(normalizeHex('#12345')).toBeNull();
    expect(normalizeHex('rojo')).toBeNull();
  });

  it('pasa de hexadecimal a HSV y vuelve sin perder el color', () => {
    for (const hex of ['#4338ca', '#0f766e', '#ffffff', '#000000', '#f59e0b', '#808080']) {
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
    }
    expect(hexToHsv('#ff0000')).toEqual({ h: 0, s: 1, v: 1 });
    expect(hsvToHex({ h: 120, s: 1, v: 1 })).toBe('#00ff00');
  });

  it('elige texto claro sobre colores oscuros', () => {
    expect(prefersLightText('#4338ca')).toBe(true);
    expect(prefersLightText('#facc15')).toBe(false);
  });
});

describe('<jv-color-picker>', () => {
  it('acepta lo escrito si es un color y avisa si no', async () => {
    const el = await mount<JvColorPicker>('<jv-color-picker name="color" value="#4338CA"></jv-color-picker>');
    expect(el.value).toBe('#4338ca');
    const input = $<HTMLInputElement>(el, '.hex');
    const changes = details(el, 'jv-change');
    type(input, '#0f0', true);
    await settle(el);
    expect(el.value).toBe('#00ff00');
    expect(input.value).toBe('#00ff00');
    expect(changes).toEqual([{ value: '#00ff00' }]);
    type(input, 'zz', true);
    await settle(el);
    expect(el.value).toBe('#00ff00');
    expect(invalidMessage(el)).toBe('Escribe un color como #4338ca.');
    expect(formValue(el)).toBe('#00ff00');
  });

  it('el panel cambia el color con el teclado y con los colores predefinidos', async () => {
    const el = await mount<JvColorPicker>('<jv-color-picker value="#ff0000" swatches="#0f766e, #ABC, nada"></jv-color-picker>');
    const inputs = details(el, 'jv-input');
    const changes = details(el, 'jv-change');
    $(el, '.swatch-btn').click();
    await settle(el);
    expect($(el, '.swatch-btn').getAttribute('aria-expanded')).toBe('true');
    const area = $(el, '.area');
    press(area, 'ArrowDown', { shiftKey: true }); // brillo -10 %
    await settle(el);
    expect(el.value).toBe(hsvToHex({ h: 0, s: 1, v: 0.9 }));
    expect(area.getAttribute('aria-valuetext')).toBe('Saturación 100 %, brillo 90 %');
    const swatches = $$<HTMLButtonElement>(el, '.swatch');
    expect(swatches.map((s) => s.title)).toEqual(['#0f766e', '#aabbcc']);
    swatches[0].click();
    await settle(el);
    expect(el.value).toBe('#0f766e');
    expect($(el, '.swatch[aria-pressed="true"]').title).toBe('#0f766e');
    expect(inputs[inputs.length - 1]).toEqual({ value: '#0f766e' });
    expect(changes.map((c) => c.value)).toEqual([hsvToHex({ h: 0, s: 1, v: 0.9 }), '#0f766e']);
    press($(el, '.panel'), 'Escape');
    await settle(el);
    expect($(el, '.panel')).toBeNull();
  });

  it('el tono se conserva aunque el color quede en gris', async () => {
    const el = await mount<JvColorPicker>('<jv-color-picker value="#4338ca"></jv-color-picker>');
    $(el, '.swatch-btn').click();
    await settle(el);
    const hue = $<HTMLInputElement>(el, '.hue').value;
    for (let i = 0; i < 12; i++) press($(el, '.area'), 'ArrowLeft', { shiftKey: true });
    await settle(el);
    expect(hexToHsv(el.value).s).toBe(0);
    expect($<HTMLInputElement>(el, '.hue').value).toBe(hue);
  });

  it('obligatorio y con botón para quitarlo', async () => {
    const el = await mount<JvColorPicker>('<jv-color-picker required clearable value="#123456"></jv-color-picker>');
    expect(invalidMessage(el)).toBe('');
    $(el, '.icon-btn').click();
    await settle(el);
    expect(el.value).toBe('');
    expect(invalidMessage(el)).toBe('Este campo es obligatorio.');
  });
});

const ORG: JvTreeItem[] = [
  {
    id: 'ventas',
    label: 'Ventas',
    icon: 'map-pin',
    children: [
      { id: 'ventas.madrid', label: 'Madrid' },
      { id: 'ventas.sevilla', label: 'Sevilla' },
    ],
  },
  { id: 'it', label: 'Tecnología', children: [{ id: 'it.soporte', label: 'Soporte' }] },
  { id: 'rrhh', label: 'Personas' },
];

describe('<jv-tree-select>', () => {
  const tree = (el: JvTreeSelect) => $(el, 'jv-tree') as unknown as LitElement & HTMLElement;
  const row = async (el: JvTreeSelect, id: string) => {
    await settle(tree(el));
    return tree(el).shadowRoot!.querySelector<HTMLElement>(`.row[data-id="${id}"]`)!;
  };
  async function mountSelect(attrs = '') {
    const el = await mount<JvTreeSelect>(`<jv-tree-select label="Departamento" ${attrs}></jv-tree-select>`);
    el.items = ORG;
    await settle(el);
    return el;
  }

  it('encuentra el camino de un elemento', () => {
    expect(treePath(ORG, 'ventas.sevilla').map((i) => i.label)).toEqual(['Ventas', 'Sevilla']);
    expect(treePath(ORG, 'nada')).toEqual([]);
  });

  it('elige un elemento, cierra y solo emite su propio jv-change', async () => {
    const el = await mountSelect('show-path');
    const changes = details(el, 'jv-change');
    const selects = details(el, 'jv-select');
    $(el, '.control').click();
    await settle(el);
    expect($(el, '.trigger').getAttribute('aria-expanded')).toBe('true');
    (await row(el, 'ventas')).querySelector<HTMLElement>('.arrow')!.click();
    (await row(el, 'ventas.sevilla')).click();
    await settle(el);
    expect(el.value).toBe('ventas.sevilla');
    expect($(el, '.trigger .text').textContent).toBe('Ventas / Sevilla');
    expect($(el, '.menu')).toBeNull();
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ value: 'ventas.sevilla', values: ['ventas.sevilla'] });
    expect(selects).toHaveLength(0);
    expect(formValue(el)).toBe('ventas.sevilla');
  });

  it('al abrir despliega las carpetas de lo elegido', async () => {
    const el = await mountSelect('value="it.soporte"');
    expect($(el, '.trigger .text').textContent).toBe('Soporte');
    $(el, '.control').click();
    await settle(el);
    expect(await row(el, 'it.soporte')).not.toBeNull();
    expect((await row(el, 'it.soporte')).getAttribute('aria-selected')).toBe('true');
  });

  it('pulsar una carpeta la elige y la despliega sin cerrar el menú', async () => {
    const el = await mountSelect();
    const changes = details(el, 'jv-change');
    $(el, '.control').click();
    await settle(el);
    (await row(el, 'ventas')).click();
    await settle(el);
    expect(el.value).toBe('ventas');
    expect(changes).toHaveLength(1);
    expect($(el, '.menu')).not.toBeNull();
    (await row(el, 'ventas.madrid')).click();
    await settle(el);
    expect(el.value).toBe('ventas.madrid');
    expect($(el, '.menu')).toBeNull();
  });

  it('con leaf-only, pulsar una carpeta la despliega en vez de elegirla', async () => {
    const el = await mountSelect('leaf-only');
    $(el, '.control').click();
    await settle(el);
    (await row(el, 'ventas')).click();
    await settle(el);
    expect(el.value).toBe('');
    expect($(el, '.menu')).not.toBeNull();
    expect(await row(el, 'ventas.madrid')).not.toBeNull();
  });

  it('con multiple marca carpetas enteras, muestra etiquetas y se envía con el formulario', async () => {
    const el = await mountSelect('multiple name="areas" required');
    expect(invalidMessage(el)).toBe('Selecciona una opción.');
    $(el, '.control').click();
    await settle(el);
    (await row(el, 'ventas')).querySelector<HTMLElement>('.box')!.click();
    await settle(el);
    expect(el.values).toEqual(['ventas.madrid', 'ventas.sevilla']);
    expect($(el, '.menu')).not.toBeNull(); // sigue abierto para marcar más
    expect($$(el, '.chip .text').map((c) => c.textContent)).toEqual(['Madrid', 'Sevilla']);
    expect((formValue(el) as FormData).getAll('areas')).toEqual(['ventas.madrid', 'ventas.sevilla']);
    expect(invalidMessage(el)).toBe('');
    $<HTMLButtonElement>(el, '.chip .icon-btn').click();
    await settle(el);
    expect(el.values).toEqual(['ventas.sevilla']);
  });

  it('el buscador filtra el árbol y Escape cierra', async () => {
    const el = await mountSelect('searchable');
    $(el, '.control').click();
    await settle(el);
    const search = $<HTMLInputElement>(el, '.search input');
    type(search, 'sopor');
    await settle(el);
    await settle(tree(el));
    const rows = [...tree(el).shadowRoot!.querySelectorAll('.row')].map((r) => (r as HTMLElement).dataset.id);
    expect(rows).toEqual(['it', 'it.soporte']);
    press(search, 'Escape');
    await settle(el);
    expect($(el, '.menu')).toBeNull();
  });
});
