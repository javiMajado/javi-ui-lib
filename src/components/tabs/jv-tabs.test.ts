// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './jv-tabs.js';
import type { JvTab, JvTabPanel, JvTabs } from './jv-tabs.js';

async function mount(attrs = '', extra = ''): Promise<JvTabs> {
  document.body.innerHTML = `
    <jv-tabs ${attrs}>
      <jv-tab name="a">A</jv-tab>
      <jv-tab name="b">B</jv-tab>
      <jv-tab name="c" disabled>C</jv-tab>
      <jv-tab name="d" closable>D</jv-tab>
      <jv-tab-panel name="a">Panel A</jv-tab-panel>
      <jv-tab-panel name="b">Panel B</jv-tab-panel>
      <jv-tab-panel name="c">Panel C</jv-tab-panel>
      <jv-tab-panel name="d">${extra || 'Panel D'}</jv-tab-panel>
    </jv-tabs>`;
  const el = document.querySelector('jv-tabs') as JvTabs;
  await el.updateComplete;
  await settle(el);
  return el;
}
const settle = async (el: JvTabs) => {
  await new Promise((r) => setTimeout(r));
  await el.updateComplete;
  await Promise.all([...el.querySelectorAll('jv-tab, jv-tab-panel')].map((c) => (c as JvTab).updateComplete));
};
const tab = (n: string) => document.querySelector(`jv-tab[name="${n}"]`) as JvTab;
const panel = (n: string) => document.querySelector(`jv-tab-panel[name="${n}"]`) as JvTabPanel;
const key = (target: Element, k: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, composed: true }));

describe('<jv-tabs> v2', () => {
  it('activa la primera pestaña y enlaza pestañas y paneles con ARIA', async () => {
    const el = await mount();
    expect(el.value).toBe('a');
    expect(tab('a').getAttribute('role')).toBe('tab');
    expect(tab('a').getAttribute('aria-selected')).toBe('true');
    expect(tab('a').getAttribute('aria-controls')).toBe(panel('a').id);
    expect(panel('a').getAttribute('role')).toBe('tabpanel');
    expect(panel('a').getAttribute('aria-labelledby')).toBe(tab('a').id);
    expect(tab('c').getAttribute('aria-disabled')).toBe('true');
    expect(panel('a').active).toBe(true);
    expect(panel('b').active).toBe(false);
  });

  it('foco itinerante: solo la pestaña activa está en el orden de tabulación', async () => {
    await mount();
    expect(['a', 'b', 'c', 'd'].map((n) => tab(n).getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1']);
  });

  it('flechas, Inicio y Fin cambian de pestaña saltando las deshabilitadas', async () => {
    const el = await mount();
    const changes: unknown[] = [];
    el.addEventListener('jv-change', (e) => changes.push((e as CustomEvent).detail));
    key(tab('a'), 'ArrowRight');
    await settle(el);
    expect(el.value).toBe('b');
    key(tab('b'), 'ArrowRight');
    await settle(el);
    expect(el.value).toBe('d'); // c está deshabilitada
    key(tab('d'), 'ArrowRight');
    await settle(el);
    expect(el.value).toBe('a'); // vuelve al principio
    key(tab('a'), 'End');
    await settle(el);
    expect(el.value).toBe('d');
    expect(changes[0]).toEqual({ value: 'b', previousValue: 'a' });
    expect(tab('d').getAttribute('tabindex')).toBe('0');
  });

  it('activación manual: las flechas mueven el foco y Intro activa', async () => {
    const el = await mount('activation="manual"');
    key(tab('a'), 'ArrowRight');
    await settle(el);
    expect(el.value).toBe('a');
    expect(tab('b').getAttribute('tabindex')).toBe('0');
    key(tab('b'), 'Enter');
    await settle(el);
    expect(el.value).toBe('b');
  });

  it('vertical usa flechas arriba y abajo', async () => {
    const el = await mount('orientation="vertical"');
    key(tab('a'), 'ArrowRight');
    await settle(el);
    expect(el.value).toBe('a');
    key(tab('a'), 'ArrowDown');
    await settle(el);
    expect(el.value).toBe('b');
  });

  it('clic cambia de pestaña y no hace nada en una deshabilitada', async () => {
    const el = await mount();
    tab('c').click();
    await settle(el);
    expect(el.value).toBe('a');
    tab('b').click();
    await settle(el);
    expect(el.value).toBe('b');
    expect(el.select('zzz')).toBe(false);
  });

  it('cerrar emite jv-tab-close cancelable y, si era la activa, activa la vecina', async () => {
    const el = await mount('value="d"');
    await settle(el);
    const closed: string[] = [];
    el.addEventListener('jv-tab-close', (e) => closed.push((e as CustomEvent).detail.name));
    key(tab('d'), 'Delete');
    await settle(el);
    expect(closed).toEqual(['d']);
    expect(el.value).toBe('b');

    el.addEventListener('jv-tab-close', (e) => e.preventDefault());
    el.select('d');
    await settle(el);
    (tab('d').shadowRoot!.querySelector('.close') as HTMLButtonElement).click();
    await settle(el);
    expect(el.value).toBe('d');
  });

  it('al cerrar la activa elige la vecina aunque el elemento se quite en el propio evento', async () => {
    const el = await mount('value="b"');
    el.addEventListener('jv-tab-close', (e) => {
      const name = (e as CustomEvent).detail.name;
      el.querySelectorAll(`[name="${name}"]`).forEach((n) => n.remove());
    });
    tab('b').closable = true;
    await settle(el);
    key(tab('b'), 'Delete');
    await settle(el);
    expect(el.value).toBe('d');
    expect(el.querySelectorAll('jv-tab')).toHaveLength(3);
  });

  it('lazy: el <template> del panel se pinta la primera vez que se abre', async () => {
    const el = await mount('lazy', '<template><p class="heavy">Contenido pesado</p></template>');
    expect(panel('d').querySelector('.heavy')).toBeNull();
    let shown: unknown;
    el.addEventListener('jv-tab-show', (e) => (shown = (e as CustomEvent).detail));
    el.select('d');
    await settle(el);
    expect(panel('d').querySelector('.heavy')).not.toBeNull();
    expect(shown).toEqual({ name: 'd', first: true });
    el.select('a');
    await settle(el);
    el.select('d');
    await settle(el);
    expect(panel('d').querySelectorAll('.heavy')).toHaveLength(1);
  });

  it('pasa la variante a pestañas y paneles', async () => {
    const el = await mount('variant="underline"');
    expect(tab('a').getAttribute('variant')).toBe('underline');
    expect(panel('a').getAttribute('variant')).toBe('underline');
    el.variant = 'pills';
    await settle(el);
    expect(tab('b').getAttribute('variant')).toBe('pills');
  });

  it('se reajusta si la pestaña activa pasa a estar deshabilitada', async () => {
    const el = await mount();
    tab('a').disabled = true;
    await settle(el);
    await settle(el);
    expect(el.value).toBe('b');
  });
});
