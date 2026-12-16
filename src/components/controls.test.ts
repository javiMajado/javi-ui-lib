// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { describe, expect, it } from 'vitest';
import './alert/jv-alert.js';
import './card/jv-card.js';
import './drawer/jv-drawer.js';
import './dropdown/jv-dropdown.js';
import './modal/jv-modal.js';
import './radio/jv-radio.js';
import './select/jv-select.js';
import './table/jv-table.js';
import type { JvDrawer } from './drawer/jv-drawer.js';
import type { JvDropdown } from './dropdown/jv-dropdown.js';
import type { JvModal } from './modal/jv-modal.js';
import type { JvRadioGroup } from './radio/jv-radio.js';
import type { JvSelect } from './select/jv-select.js';

async function mount<T extends LitElement>(html: string): Promise<T> {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild as T;
  await el.updateComplete;
  await el.updateComplete;
  return el;
}
const press = (target: EventTarget, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
const details = (el: HTMLElement, name: string) => {
  const log: Record<string, unknown>[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent).detail));
  return log;
};

describe('<jv-select>', () => {
  // Por propiedad: happy-dom no lanza slotchange con las <option> iniciales.
  async function mountSelect() {
    const el = await mount<JvSelect>('<jv-select label="Ciudad" value="b"></jv-select>');
    el.options = [
      { value: 'a', label: 'Madrid' },
      { value: 'b', label: 'Barcelona' },
      { value: 'c', label: 'Sevilla', disabled: true },
      { value: 'd', label: 'Málaga' },
    ];
    await el.updateComplete;
    return el;
  }
  const trigger = (el: JvSelect) => el.shadowRoot!.querySelector('.trigger')!;
  const active = (el: JvSelect) => el.shadowRoot!.querySelector('.option.active')?.textContent?.trim();

  it('se abre en la opción elegida y se recorre saltando las deshabilitadas', async () => {
    const el = await mountSelect();
    press(trigger(el), 'Enter');
    await el.updateComplete;
    expect(active(el)).toBe('Barcelona');
    press(trigger(el), 'ArrowDown');
    await el.updateComplete;
    expect(active(el)).toBe('Málaga');
    const id = trigger(el).getAttribute('aria-activedescendant')!;
    expect(el.shadowRoot!.getElementById(id)!.textContent!.trim()).toBe('Málaga');
  });

  it('Inicio, Fin y Enter eligen; volver a elegir lo mismo no emite', async () => {
    const el = await mountSelect();
    const log = details(el, 'jv-change');
    for (const key of ['Enter', 'Home', 'Enter']) press(trigger(el), key);
    expect(el.value).toBe('a');
    for (const key of ['Enter', 'Enter']) press(trigger(el), key);
    expect(log.map((d) => d.value)).toEqual(['a']);
  });

  it('teclear busca y Escape cierra sin elegir', async () => {
    const el = await mountSelect();
    press(trigger(el), 'm');
    press(trigger(el), 'a');
    press(trigger(el), 'l');
    await el.updateComplete;
    expect(active(el)).toBe('Málaga');
    press(trigger(el), 'Escape');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.menu')).toBeNull();
    expect(el.value).toBe('b');
  });

  it('la etiqueta nombra el control', async () => {
    const el = await mountSelect();
    const id = trigger(el).getAttribute('aria-labelledby')!;
    expect(el.shadowRoot!.getElementById(id)!.textContent).toContain('Ciudad');
  });
});

describe('<jv-radio-group>', () => {
  const html = `<jv-radio-group value="1" label="Plan"><jv-radio value="1" label="Uno"></jv-radio>
    <jv-radio value="2" label="Dos" disabled></jv-radio><jv-radio value="3" label="Tres"></jv-radio></jv-radio-group>`;

  it('las flechas cambian la opción, saltan las deshabilitadas y emiten jv-change', async () => {
    const el = await mount<JvRadioGroup>(html);
    const radios = el.querySelectorAll('jv-radio');
    const log = details(el, 'jv-change');
    press(radios[0], 'ArrowDown');
    expect(el.value).toBe('3');
    expect(Array.from(radios, (r) => r.tabbable)).toEqual([false, false, true]);
    press(radios[2], 'ArrowRight');
    expect(log.map((d) => d.value)).toEqual(['3', '1']);
  });

  it('reactivar el grupo recupera las opciones, salvo la que estaba deshabilitada', async () => {
    const el = await mount<JvRadioGroup>(html);
    const inactive = () => Array.from(el.querySelectorAll('jv-radio'), (r) => r.inactive);
    el.disabled = true;
    await el.updateComplete;
    expect(inactive()).toEqual([true, true, true]);
    el.disabled = false;
    await el.updateComplete;
    expect(inactive()).toEqual([false, true, false]);
  });
});

describe('<jv-dropdown>', () => {
  async function openDropdown() {
    const el = await mount<JvDropdown>('<jv-dropdown label="Acciones"></jv-dropdown>');
    el.items = [
      { label: 'Editar', value: 'edit' },
      { label: '', value: '-', divider: true },
      { label: 'Eliminar', value: 'delete' },
    ];
    await el.updateComplete;
    const trigger = el.shadowRoot!.querySelector<HTMLElement>('.default-trigger')!;
    press(trigger, 'ArrowDown');
    await el.updateComplete;
    return { el, trigger, focused: () => el.shadowRoot!.activeElement as HTMLElement };
  }

  it('flecha abajo abre en la primera acción y las flechas la recorren', async () => {
    const { trigger, focused } = await openDropdown();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(focused().textContent!.trim()).toBe('Editar');
    press(focused(), 'ArrowDown');
    expect(focused().textContent!.trim()).toBe('Eliminar');
    press(focused(), 'ArrowDown');
    expect(focused().textContent!.trim()).toBe('Editar');
  });

  it('Escape cierra y devuelve el foco al disparador', async () => {
    const { el, trigger, focused } = await openDropdown();
    press(focused(), 'Escape');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.menu')).toBeNull();
    expect(focused()).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('modales y paneles', () => {
  it('Escape cierra solo la capa de arriba', async () => {
    document.body.innerHTML = '<jv-drawer title="Ficha"></jv-drawer><jv-modal title="Aviso"></jv-modal>';
    const drawer = document.querySelector('jv-drawer') as JvDrawer;
    const modal = document.querySelector('jv-modal') as JvModal;
    drawer.open = true;
    await drawer.updateComplete;
    modal.open = true;
    await modal.updateComplete;
    expect(document.documentElement.style.overflow).toBe('hidden');

    press(document, 'Escape');
    expect([drawer.open, modal.open]).toEqual([true, false]);
    await modal.updateComplete;
    expect(document.documentElement.style.overflow).toBe('hidden');
    press(document, 'Escape');
    await drawer.updateComplete;
    expect(drawer.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('quitarlo del DOM abierto desbloquea la página', async () => {
    const drawer = await mount<JvDrawer>('<jv-drawer open></jv-drawer>');
    expect(document.documentElement.style.overflow).toBe('hidden');
    drawer.remove();
    expect(document.documentElement.style.overflow).toBe('');
  });
});

describe('atributos booleanos que valen true por defecto', () => {
  it.each([
    ['jv-modal', 'close-on-backdrop', 'closeOnBackdrop'],
    ['jv-modal', 'close-on-escape', 'closeOnEscape'],
    ['jv-drawer', 'close-on-backdrop', 'closeOnBackdrop'],
    ['jv-table', 'striped', 'striped'],
    ['jv-alert', 'open', 'open'],
  ])('<%s %s="false">', async (tag, attr, prop) => {
    const off = await mount(`<${tag} ${attr}="false"></${tag}>`);
    expect((off as unknown as Record<string, unknown>)[prop]).toBe(false);
    const byDefault = await mount(`<${tag}></${tag}>`);
    expect((byDefault as unknown as Record<string, unknown>)[prop]).toBe(true);
  });
});
