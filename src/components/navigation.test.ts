// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { describe, expect, it } from 'vitest';
import './breadcrumb/jv-breadcrumb.js';
import './nav/jv-app-shell.js';
import './splitter/jv-splitter.js';
import type { JvBreadcrumb } from './breadcrumb/jv-breadcrumb.js';
import type { JvNavItem } from './nav/jv-nav-item.js';
import { activeKey, type JvSidebar } from './nav/jv-sidebar.js';
import type { JvSplitter } from './splitter/jv-splitter.js';

async function mount<T extends LitElement>(html: string): Promise<T> {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild as T;
  await settle(el);
  return el;
}
async function settle(el: LitElement) {
  for (let i = 0; i < 3; i++) {
    await el.updateComplete;
    for (const item of el.querySelectorAll<LitElement>('jv-nav-item')) await item.updateComplete;
  }
}
const $ = <T extends HTMLElement = HTMLElement>(el: HTMLElement, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const details = (el: HTMLElement, name: string) => {
  const log: Record<string, unknown>[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent).detail));
  return log;
};

const SIDEBAR = `<jv-sidebar value="/ventas/facturas" breakpoint="0" collapsible>
  <jv-nav-item id="inicio" label="Inicio" href="/inicio"></jv-nav-item>
  <jv-nav-item id="ventas" label="Ventas">
    <jv-nav-item id="facturas" label="Facturas" href="/ventas/facturas"></jv-nav-item>
  </jv-nav-item>
</jv-sidebar>`;
const item = (id: string) => document.getElementById(id) as JvNavItem;

describe('<jv-sidebar>', () => {
  it('marca la página actual y despliega su apartado', async () => {
    await mount<JvSidebar>(SIDEBAR);
    expect([item('inicio').active, item('facturas').active]).toEqual([false, true]);
    expect(item('ventas').open).toBe(true);
    expect($(item('facturas'), 'a').getAttribute('aria-current')).toBe('page');
  });

  it('al pulsar cambia la activa y deja que la app use su router', async () => {
    const el = await mount<JvSidebar>(SIDEBAR);
    const log = details(el, 'jv-navigate');
    el.addEventListener('jv-navigate', (e) => e.preventDefault());
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });
    $(item('inicio'), 'a').dispatchEvent(click);
    await settle(el);
    expect(click.defaultPrevented).toBe(true);
    expect(log).toEqual([{ value: '/inicio', href: '/inicio', label: 'Inicio' }]);
    expect([item('inicio').active, item('facturas').active]).toEqual([true, false]);
  });

  it('con Ctrl no interviene: el navegador abre otra pestaña', async () => {
    const el = await mount<JvSidebar>(SIDEBAR);
    const log = details(el, 'jv-navigate');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
    $(item('inicio'), 'a').dispatchEvent(click);
    expect(log).toEqual([]);
    expect(el.value).toBe('/ventas/facturas');
  });

  it('contraída, un apartado abre sus páginas en un menú flotante', async () => {
    const el = await mount<JvSidebar>(SIDEBAR);
    $(el, '.collapse').click();
    await settle(el);
    expect([el.collapsed, item('ventas').rail, item('facturas').rail]).toEqual([true, true, false]);
    const row = $(item('ventas'), 'button');
    expect(row.classList.contains('active')).toBe(true); // contiene la actual
    expect($(item('ventas'), '.children').hidden).toBe(true);
    row.click();
    await settle(el);
    const menu = $(item('ventas'), '.children');
    expect([el.collapsed, menu.hidden, menu.classList.contains('flyout'), row.getAttribute('aria-expanded')]).toEqual([
      true,
      false,
      true,
      'true',
    ]);
    expect(menu.getAttribute('popover')).toBe('manual');
    // Elegir una página lo cierra, y la barra sigue contraída.
    el.addEventListener('jv-navigate', (e) => e.preventDefault());
    $(item('facturas'), 'a').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true }));
    await settle(el);
    expect([el.collapsed, $(item('ventas'), '.children').hidden]).toEqual([true, true]);
  });

  it('el menú flotante se cierra con Escape, al pulsar fuera o al expandir la barra', async () => {
    const el = await mount<JvSidebar>(SIDEBAR);
    $(el, '.collapse').click();
    await settle(el);
    const open = async () => {
      $(item('ventas'), 'button').click();
      await settle(el);
      expect($(item('ventas'), '.children').hidden).toBe(false);
    };
    await open();
    $(item('ventas'), '.wrap').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await settle(el);
    expect($(item('ventas'), '.children').hidden).toBe(true);
    await open();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle(el);
    expect($(item('ventas'), '.children').hidden).toBe(true);
    await open();
    $(el, '.collapse').click();
    await settle(el);
    const menu = $(item('ventas'), '.children');
    expect([el.collapsed, menu.classList.contains('flyout'), menu.hidden]).toEqual([false, false, false]);
  });

  it('con la URL completa marca la entrada cuya ruta es su comienzo', async () => {
    const el = await mount<JvSidebar>(SIDEBAR.replace('value="/ventas/facturas"', 'value="/ventas/facturas/2026-001"'));
    expect(item('facturas').active).toBe(true);
    el.value = '/inicio?tab=2';
    await settle(el);
    expect([item('inicio').active, item('facturas').active]).toEqual([true, false]);
  });

  it('elige la ruta exacta o el tramo más largo, nunca medio tramo', () => {
    const keys = ['/', '/usuarios', '/usuarios/roles', 'clientes'];
    expect(activeKey('/usuarios/roles/7', keys)).toBe('/usuarios/roles');
    expect(activeKey('/usuarios/listado', keys)).toBe('/usuarios');
    expect(activeKey('/usuarios-baja', keys)).toBe('');
    expect(activeKey('/otra', keys)).toBe('');
    expect(activeKey('/', keys)).toBe('/');
    expect(activeKey('clientes', keys)).toBe('clientes');
  });

  it('las entradas añadidas después también se sincronizan', async () => {
    const el = await mount<JvSidebar>(SIDEBAR);
    el.value = '/nuevo';
    const added = document.createElement('jv-nav-item');
    added.href = '/nuevo';
    el.append(added);
    await new Promise((r) => setTimeout(r));
    await settle(el);
    expect(added.active).toBe(true);
  });
});

describe('<jv-breadcrumb>', () => {
  const items = ['Inicio', 'Clientes', 'Iberia Tech', 'Facturas', '2026-001'].map((label) => ({ label, href: `#${label}` }));
  const texts = (el: JvBreadcrumb) => [...el.shadowRoot!.querySelectorAll('.step')].map((s) => s.textContent!.trim());

  it('el último es la página actual y no es un enlace', async () => {
    const el = await mount<JvBreadcrumb>('<jv-breadcrumb></jv-breadcrumb>');
    el.items = items;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('a').length).toBe(4);
    expect($(el, '[aria-current=page]').textContent!.trim()).toBe('2026-001');
  });

  it('agrupa los del medio y los muestra al pulsar', async () => {
    const el = await mount<JvBreadcrumb>('<jv-breadcrumb max="4"></jv-breadcrumb>');
    el.items = items;
    await el.updateComplete;
    expect(texts(el)).toEqual(['Inicio', '…', 'Facturas', '2026-001']);
    $(el, 'button').click();
    await el.updateComplete;
    expect(texts(el)).toHaveLength(5);
  });
});

describe('<jv-splitter>', () => {
  it('se mueve con el teclado dentro de sus límites', async () => {
    const el = await mount<JvSplitter>('<jv-splitter position="30" min="20" max="80"></jv-splitter>');
    const log = details(el, 'jv-resize');
    const press = (key: string, shiftKey = false) =>
      $(el, '.bar').dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, cancelable: true }));
    press('ArrowRight');
    press('ArrowLeft', true);
    press('ArrowLeft', true);
    press('End');
    press('ArrowUp'); // no es su eje
    expect(log.map((d) => d.position)).toEqual([32, 22, 20, 80]);
    $(el, '.bar').dispatchEvent(new MouseEvent('dblclick'));
    expect(el.position).toBe(30);
  });
});
