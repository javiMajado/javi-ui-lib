// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { describe, expect, it } from 'vitest';
import './page/jv-page.js';
import './page/jv-form-section.js';
import './page/jv-grid.js';
import './page/jv-stack.js';
import './page/jv-action-bar.js';
import type { JvActionBar } from './page/jv-action-bar.js';
import type { JvStack } from './page/jv-stack.js';
import type { JvPage, JvPageSection } from './page/jv-page.js';
import type { JvFormSection } from './page/jv-form-section.js';
import type { JvGrid } from './page/jv-grid.js';

const $ = <T extends Element = HTMLElement>(el: LitElement, sel: string) => el.shadowRoot!.querySelector<T>(sel);
const $$ = (el: LitElement, sel: string) => Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>(sel));
function listen<T>(el: HTMLElement, name: string): T[] {
  const log: T[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent<T>).detail));
  return log;
}

async function mountPage(html: string): Promise<JvPage> {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild as JvPage;
  await el.updateComplete;
  // happy-dom no siempre avisa de lo que entra en un slot.
  el.shadowRoot!.querySelectorAll('slot').forEach((s) => s.dispatchEvent(new Event('slotchange')));
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

const sections = (el: JvPage) => [...el.querySelectorAll<JvPageSection>('jv-page-section')];
const tabs = (el: JvPage) => $$(el, '.tab');

const USERS = `<jv-page title="Usuarios" description="Accesos y permisos">
  <jv-page-section name="listado" label="Listado" badge="12">A</jv-page-section>
  <jv-page-section name="roles" label="Roles" icon="shield">B</jv-page-section>
  <jv-page-section name="auditoria" label="Auditoría" disabled>C</jv-page-section>
</jv-page>`;

describe('<jv-page>', () => {
  it('pinta la cabecera y una pestaña por sección, con la primera activa', async () => {
    const el = await mountPage(USERS);
    expect($(el, 'h1')!.textContent).toBe('Usuarios');
    expect($(el, '.description')!.textContent).toBe('Accesos y permisos');
    expect($(el, 'nav')!.getAttribute('aria-label')).toBe('Secciones de Usuarios');
    expect(tabs(el).map((t) => t.textContent!.replace(/\s+/g, ' ').trim())).toEqual(['Listado12', 'Roles', 'Auditoría']);
    expect(tabs(el)[0].getAttribute('aria-current')).toBe('page');
    expect(sections(el).map((s) => s.active)).toEqual([true, false, false]);
  });

  it('cambia de sección al pulsar y avisa; si se cancela, no cambia', async () => {
    const el = await mountPage(USERS);
    const log = listen(el, 'jv-section-change');
    tabs(el)[1].click();
    await el.updateComplete;
    expect(el.value).toBe('roles');
    expect(sections(el)[1].active).toBe(true);
    expect(log).toEqual([{ name: 'roles', href: '' }]);

    el.addEventListener('jv-section-change', (e) => e.preventDefault(), { once: true });
    tabs(el)[0].click();
    await el.updateComplete;
    expect(el.value).toBe('roles');

    tabs(el)[2].click(); // deshabilitada
    await el.updateComplete;
    expect(el.value).toBe('roles');
    expect(log).toHaveLength(2);
  });

  it('value elige la sección (la de la URL); con href las pestañas son enlaces', async () => {
    const el = await mountPage(`<jv-page title="Servicios" value="b">
      <jv-page-section name="a" label="A" href="/servicios/a"></jv-page-section>
      <jv-page-section name="b" label="B" href="/servicios/b"></jv-page-section>
    </jv-page>`);
    const links = $$(el, 'a.tab');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/servicios/a', '/servicios/b']);
    expect(links[1].getAttribute('aria-current')).toBe('page');
    expect(sections(el)[1].active).toBe(true);
    el.value = 'nada';
    await el.updateComplete;
    expect(sections(el)[0].active).toBe(true);
  });

  it('repinta la pestaña si cambia la sección', async () => {
    const el = await mountPage(USERS);
    sections(el)[1].label = 'Perfiles';
    await sections(el)[1].updateComplete;
    await el.updateComplete;
    expect(tabs(el)[1].textContent).toContain('Perfiles');
  });

  it('«Volver» emite jv-navigate, cancelable para el router', async () => {
    const el = await mountPage('<jv-page title="Cliente" back-href="/clientes"></jv-page>');
    const log = listen<{ href: string }>(el, 'jv-navigate');
    el.addEventListener('jv-navigate', (e) => e.preventDefault());
    const back = $<HTMLAnchorElement>(el, 'a.back')!;
    expect(back.textContent!.trim()).toBe('Volver');
    back.click();
    expect(log.map((d) => d.href)).toEqual(['/clientes']);
    expect($(el, 'nav')).toBeNull();
  });
});

describe('<jv-form-section> y <jv-grid>', () => {
  it('bloque de ajustes con título como encabezado', async () => {
    document.body.innerHTML = '<jv-form-section title="Seguridad" description="Contraseña y acceso">x</jv-form-section>';
    const el = document.body.firstElementChild as JvFormSection;
    await el.updateComplete;
    expect($(el, 'h2')!.textContent).toBe('Seguridad');
    expect($(el, 'section')!.getAttribute('aria-labelledby')).toBe('title');
    expect(el.variant).toBe('card');
  });

  it('la rejilla usa el ancho mínimo pedido', async () => {
    document.body.innerHTML = '<jv-grid min="200px"><div></div></jv-grid>';
    const el = document.body.firstElementChild as JvGrid;
    await el.updateComplete;
    expect($(el, '.grid')!.getAttribute('style')).toContain('--min:200px');
  });
});

describe('<jv-stack> y <jv-action-bar>', () => {
  it('la pila usa la separación de página por defecto', async () => {
    document.body.innerHTML = '<jv-stack><div></div></jv-stack>';
    const el = document.body.firstElementChild as JvStack;
    await el.updateComplete;
    expect(el.getAttribute('gap')).toBe('page');
  });

  it('la barra separa texto y botones y se puede despegar', async () => {
    document.body.innerHTML = '<jv-action-bar><span slot="start">Aviso</span><button>Guardar</button></jv-action-bar>';
    const el = document.body.firstElementChild as JvActionBar;
    await el.updateComplete;
    expect(el.hasAttribute('sticky')).toBe(true);
    expect($(el, '.start slot[name="start"]')).not.toBeNull();
    expect($(el, '.end slot:not([name])')).not.toBeNull();
    el.sticky = false;
    await el.updateComplete;
    expect(el.hasAttribute('sticky')).toBe(false);
  });
});
