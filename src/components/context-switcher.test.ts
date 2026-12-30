// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import './context-switcher/jv-context-switcher.js';
import type { JvContextChangeDetail, JvContextSwitcher } from './context-switcher/jv-context-switcher.js';

const BRANDS = [
  { id: 'zeta', label: 'Zeta Foods' },
  { id: 'iberia', label: 'Ibéria Café', description: 'España' },
  { id: 'nova', label: 'Nova Sport' },
  { id: 'alba', label: 'Alba Moda' },
];

async function mount(attrs = ''): Promise<JvContextSwitcher> {
  document.body.innerHTML = `<jv-context-switcher label="Marca" value="nova" ${attrs}></jv-context-switcher>`;
  const el = document.body.firstElementChild as JvContextSwitcher;
  el.items = BRANDS;
  await el.updateComplete;
  return el;
}
const $ = <T extends HTMLElement = HTMLElement>(el: JvContextSwitcher, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const labels = (el: JvContextSwitcher) =>
  [...el.shadowRoot!.querySelectorAll('.option .title')].map((b) => b.textContent!.trim());
const titles = (el: JvContextSwitcher) => [...el.shadowRoot!.querySelectorAll('.group-title')].map((t) => t.textContent);
const key = async (el: JvContextSwitcher, k: string) => {
  $(el, '.search').dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  await el.updateComplete;
};
const type = async (el: JvContextSwitcher, text: string) => {
  const input = $<HTMLInputElement>(el, '.search');
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await el.updateComplete;
};

afterEach(() => localStorage.clear());

describe('<jv-context-switcher>', () => {
  it('muestra el contexto actual y abre el panel con todos en orden alfabético', async () => {
    const el = await mount();
    expect($(el, '.name').textContent).toBe('Nova Sport');
    expect($(el, '.kind').textContent).toBe('Marca');
    $(el, '.trigger').click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(labels(el)).toEqual(['Alba Moda', 'Ibéria Café', 'Nova Sport', 'Zeta Foods']);
    expect($(el, '.option.selected .title').textContent).toBe('Nova Sport');
    expect($(el, '.option.active')).toBe($(el, '.option.selected')); // empieza en el actual
  });

  it('busca sin distinguir acentos y elige con Enter', async () => {
    const el = await mount();
    const log: JvContextChangeDetail[] = [];
    el.addEventListener('jv-change', (e) => log.push((e as CustomEvent<JvContextChangeDetail>).detail));
    el.show();
    await el.updateComplete;
    await type(el, 'iberia');
    expect(labels(el)).toEqual(['Ibéria Café']);
    await key(el, 'Enter');
    expect(log.map((d) => d.value)).toEqual(['iberia']);
    expect([el.value, el.open]).toEqual(['iberia', false]);
  });

  it('se mueve con las flechas, da la vuelta y avisa si no hay resultados', async () => {
    const el = await mount();
    el.value = '';
    el.show();
    await el.updateComplete;
    await key(el, 'ArrowUp');
    expect($(el, '.option.active').id).toBe('opt-3');
    expect($(el, '.search').getAttribute('aria-activedescendant')).toBe('opt-3');
    await key(el, 'ArrowDown');
    expect($(el, '.option.active').id).toBe('opt-0');
    await type(el, 'xyz');
    expect($(el, '.notice')).not.toBeNull();
    await key(el, 'Escape');
    expect(el.open).toBe(false);
  });

  it('pone primero los recientes y los favoritos, sin repetirlos', async () => {
    const el = await mount('favoritable');
    el.recent = ['zeta'];
    el.favorites = ['alba', 'zeta'];
    el.show();
    await el.updateComplete;
    expect(titles(el)).toEqual(['Recientes', 'Favoritos', 'Todos']);
    expect(labels(el)).toEqual(['Zeta Foods', 'Alba Moda', 'Ibéria Café', 'Nova Sport']);
    // Buscando no hay secciones.
    await type(el, 'a');
    expect(titles(el)).toEqual([]);
  });

  it('al elegir, el nuevo pasa a recientes y se recuerda con storage-key', async () => {
    const el = await mount('storage-key="marcas"');
    el.show();
    await el.updateComplete;
    await type(el, 'zeta');
    await key(el, 'Enter');
    expect(el.recent).toEqual(['zeta']);
    expect(JSON.parse(localStorage.getItem('marcas')!).recent).toEqual(['zeta']);
    const again = await mount('storage-key="marcas"');
    expect(again.recent).toEqual(['zeta']);
  });

  it('la estrella marca favoritos sin elegir el contexto', async () => {
    const el = await mount('favoritable');
    const favs: string[][] = [];
    el.addEventListener('jv-favorites-change', (e) => favs.push((e as CustomEvent<{ favorites: string[] }>).detail.favorites));
    el.show();
    await el.updateComplete;
    $(el, '#opt-0 .star').click();
    await el.updateComplete;
    expect(favs).toEqual([['alba']]);
    expect([el.value, el.open]).toEqual(['nova', true]);
    expect(titles(el)[0]).toBe('Favoritos');
  });

  it('si se cancela jv-change, no cambia: la app decide (cambios sin guardar)', async () => {
    const el = await mount();
    el.addEventListener('jv-change', (e) => e.preventDefault());
    el.show();
    await el.updateComplete;
    await type(el, 'alba');
    await key(el, 'Enter');
    expect([el.value, el.recent, el.open]).toEqual(['nova', [], false]);
  });

  it('se abre con su atajo de teclado y, compacto, solo enseña el logotipo', async () => {
    const el = await mount('hotkey="m" compact');
    expect(el.shadowRoot!.querySelector('.name')).toBeNull();
    expect($(el, '.trigger').getAttribute('aria-label')).toBe('Marca: Nova Sport. Cambiar');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', ctrlKey: true, cancelable: true }));
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect($(el, '.foot').textContent).toContain('M');
  });

  it('compacto, el tooltip dice qué marca es; abierto o normal, no sale', async () => {
    const el = await mount('compact');
    el.value = 'iberia';
    await el.updateComplete;
    const tip = () => $(el, 'jv-tooltip') as HTMLElement & { text: string; disabled: boolean };
    expect([tip().text, tip().disabled]).toEqual(['Marca: Ibéria Café · España', false]);
    el.show();
    await el.updateComplete;
    expect(tip().disabled).toBe(true);
    el.hide();
    el.compact = false;
    await el.updateComplete;
    expect(tip().disabled).toBe(true);
  });
});
