// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { describe, expect, it } from 'vitest';
import './accordion/jv-accordion.js';
import './button/jv-button.js';
import './card/jv-card.js';
import './empty/jv-empty.js';
import './panel/jv-panel.js';
import './select/jv-select.js';
import './skeleton/jv-skeleton.js';
import './stat/jv-stat.js';
import type { JvAccordionItem } from './accordion/jv-accordion.js';
import type { JvCard } from './card/jv-card.js';
import type { JvPanel } from './panel/jv-panel.js';
import { arrangeOptions, type JvSelect, type JvSelectChangeDetail } from './select/jv-select.js';
import type { JvSkeleton } from './skeleton/jv-skeleton.js';
import { formatStat, type JvStat } from './stat/jv-stat.js';
import { bindJvControlValueAccessor, writeJvControlValue } from '../angular/index.js';

async function mount<T extends LitElement>(html: string): Promise<T> {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild as T;
  await el.updateComplete;
  await el.updateComplete;
  return el;
}
const $ = <T extends Element = HTMLElement>(el: LitElement, sel: string) => el.shadowRoot!.querySelector<T>(sel);
const $$ = (el: LitElement, sel: string) => Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>(sel));
const texts = (els: Element[]) => els.map((e) => e.textContent!.trim());
function listen<T>(el: HTMLElement, name: string): T[] {
  const log: T[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent<T>).detail));
  return log;
}
const press = (target: EventTarget, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
/** Espacios normales: Intl usa espacios duros. */
const plain = (s: string) => s.replace(/\s/g, ' ');

const OPTIONS = [
  { value: 'mad', label: 'Madrid', group: 'España' },
  { value: 'lis', label: 'Lisboa', group: 'Portugal' },
  { value: 'mal', label: 'Málaga', group: 'España', description: 'Costa del Sol' },
  { value: 'opo', label: 'Oporto', group: 'Portugal' },
];

describe('arrangeOptions', () => {
  it('junta los grupos por orden de aparición', () => {
    expect(arrangeOptions(OPTIONS).map((o) => o.value)).toEqual(['mad', 'mal', 'lis', 'opo']);
  });
  it('busca sin acentos en texto, descripción y grupo', () => {
    expect(arrangeOptions(OPTIONS, 'malaga').map((o) => o.value)).toEqual(['mal']);
    expect(arrangeOptions(OPTIONS, 'costa esp').map((o) => o.value)).toEqual(['mal']);
    expect(arrangeOptions(OPTIONS, 'portugal').map((o) => o.value)).toEqual(['lis', 'opo']);
  });
});

describe('<jv-select multiple>', () => {
  async function multi(attrs = '') {
    const el = await mount<JvSelect>(`<jv-select multiple label="Ciudades" ${attrs}></jv-select>`);
    el.options = OPTIONS;
    await el.updateComplete;
    return el;
  }
  const open = async (el: JvSelect) => {
    press($(el, '.trigger')!, 'Enter');
    await el.updateComplete;
  };

  it('añade y quita valores sin cerrar el menú', async () => {
    const el = await multi();
    const log = listen<JvSelectChangeDetail>(el, 'jv-change');
    await open(el);
    $$(el, '.option')[0].click();
    $$(el, '.option')[2].click();
    await el.updateComplete;
    expect(el.values).toEqual(['mad', 'lis']);
    expect($(el, '.menu')).not.toBeNull();
    expect(texts($$(el, '.chip .text'))).toEqual(['Madrid', 'Lisboa']);
    $$(el, '.option')[0].click();
    expect(log.map((d) => d.values)).toEqual([['mad'], ['mad', 'lis'], ['lis']]);
    expect(log[2].option!.value).toBe('mad');
  });

  it('resume las etiquetas que no caben y admite valores por atributo', async () => {
    const el = await multi('values="mad, lis, opo" max-chips="2"');
    expect(texts($$(el, '.chip'))).toEqual(['Madrid', 'Lisboa', '+1']);
  });

  it('Retroceso quita la última y el botón de limpiar vacía todo', async () => {
    const el = await multi('values="mad,lis,opo" clearable');
    press($(el, '.trigger')!, 'Backspace');
    expect(el.values).toEqual(['mad', 'lis']);
    $(el, '.control > .icon-btn')!.click();
    expect(el.values).toEqual([]);
  });

  it('se integra con los formularios de Angular', async () => {
    const el = await multi();
    let received: unknown;
    bindJvControlValueAccessor(el, false, (v) => (received = v), () => {});
    writeJvControlValue(el, false, ['lis']);
    await el.updateComplete;
    await open(el);
    $$(el, '.option')[0].click();
    expect(received).toEqual(['lis', 'mad']);
    writeJvControlValue(el, false, null);
    expect(el.values).toEqual([]);
  });
});

describe('<jv-select searchable>', () => {
  const type = async (el: JvSelect, text: string) => {
    const input = $<HTMLInputElement>(el, '.search input')!;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
  };

  it('filtra al escribir, elige con Enter y avisa si no hay resultados', async () => {
    const el = await mount<JvSelect>('<jv-select searchable></jv-select>');
    el.options = OPTIONS;
    await el.updateComplete;
    press($(el, '.trigger')!, 'Enter');
    await el.updateComplete;
    await type(el, 'zzz');
    expect($(el, '.notice')!.textContent!.trim()).toBe('Sin resultados.');
    await type(el, 'mala');
    expect($$(el, '.option')).toHaveLength(1);
    press($(el, '.search input')!, 'Enter');
    expect(el.value).toBe('mal');
  });

  it('remote: no filtra, emite jv-search y recuerda lo elegido aunque cambien las opciones', async () => {
    const el = await mount<JvSelect>('<jv-select searchable remote></jv-select>');
    const log = listen<{ query: string }>(el, 'jv-search');
    el.options = OPTIONS;
    el.value = 'mad';
    await el.updateComplete;
    press($(el, '.trigger')!, 'Enter');
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 5));
    await type(el, 'zzz');
    expect($$(el, '.option')).toHaveLength(4);
    await new Promise((r) => setTimeout(r, 280));
    expect(log.map((d) => d.query)).toEqual(['', 'zzz']);
    el.options = [{ value: 'par', label: 'París' }];
    await el.updateComplete;
    expect($(el, '.trigger')!.textContent!.trim()).toBe('Madrid');
  });
});

describe('<jv-card>', () => {
  it('interactive: se pulsa desde el título y desde el cuerpo, una sola vez', async () => {
    const el = await mount<JvCard>('<jv-card title="Cliente" interactive><p>Texto</p></jv-card>');
    const own = listen(el, 'jv-card-click');
    const native: Event[] = [];
    el.addEventListener('click', (e) => native.push(e));
    $(el, 'button.action')!.click();
    $(el, '.card-body')!.click();
    expect(own).toHaveLength(2);
    expect(native).toHaveLength(2);
  });

  it('sin título, la propia tarjeta atiende al teclado', async () => {
    const el = await mount<JvCard>('<jv-card interactive aria-label="Abrir">Texto</jv-card>');
    const own = listen(el, 'jv-card-click');
    const article = $(el, 'article')!;
    expect([article.getAttribute('role'), article.getAttribute('tabindex')]).toEqual(['button', '0']);
    press(article, 'Enter');
    expect(own).toHaveLength(1);
  });

  it('selectable alterna y se puede impedir; disabled no hace nada', async () => {
    const el = await mount<JvCard>('<jv-card title="Pro" selectable></jv-card>');
    const log = listen<{ selected: boolean }>(el, 'jv-card-select');
    $(el, '.action')!.click();
    await el.updateComplete;
    expect($(el, '.action')!.getAttribute('aria-pressed')).toBe('true');
    el.addEventListener('jv-card-click', (e) => e.preventDefault(), { once: true });
    $(el, '.action')!.click();
    expect(log).toEqual([{ selected: true }]);
    el.disabled = true;
    await el.updateComplete;
    $(el, 'article')!.click();
    expect(el.selected).toBe(true);
  });

  it('href pinta un enlace real', async () => {
    const el = await mount<JvCard>('<jv-card title="Docs" href="/docs" target="_blank"></jv-card>');
    const link = $<HTMLAnchorElement>(el, 'a.action')!;
    expect([link.getAttribute('href'), link.getAttribute('rel')]).toEqual(['/docs', 'noopener']);
  });

  it('cabecera con imagen a la derecha, que vuelve al icono si no carga', async () => {
    const el = await mount<JvCard>(
      '<jv-card title="Acme" icon="building-2" header-image="logo.png" header-image-alt="Logo de Acme" icon-position="end"></jv-card>'
    );
    const header = $(el, '.card-header')!;
    expect(header.classList.contains('lead-end')).toBe(true);
    expect($<HTMLImageElement>(el, '.head-image')!.alt).toBe('Logo de Acme');
    expect($(el, '.lead')).toBeNull();
    $(el, '.head-image')!.dispatchEvent(new Event('error'));
    await el.updateComplete;
    expect($(el, '.head-image')).toBeNull();
    expect($(el, 'jv-icon.lead')!.getAttribute('name')).toBe('building-2');
  });

  it('los botones de acciones van en su propia fila y no pulsan la tarjeta', async () => {
    const el = await mount<JvCard>(
      '<jv-card title="Plan" interactive actions-align="between">Texto<jv-button slot="actions">Cancelar</jv-button><jv-button slot="actions">Guardar</jv-button></jv-card>'
    );
    const own = listen(el, 'jv-card-click');
    const wrap = $(el, '.actions-wrap')!;
    expect(wrap.classList.contains('align-between')).toBe(true);
    (wrap.querySelector('slot') as HTMLSlotElement).dispatchEvent(new Event('slotchange'));
    await el.updateComplete;
    expect(wrap.hidden).toBe(false);
    el.querySelector('jv-button')!.click();
    expect(own).toHaveLength(0);
  });
});

describe('<jv-panel>', () => {
  it('pliega y despliega emitiendo jv-toggle', async () => {
    const el = await mount<JvPanel>('<jv-panel title="Datos" collapsible open="false">x</jv-panel>');
    const log = listen<{ open: boolean }>(el, 'jv-toggle');
    const toggle = $(el, '.toggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    await el.updateComplete;
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(log).toEqual([{ open: true }]);
  });

  it('dentro de un acordeón no cierra las secciones', async () => {
    await mount(
      '<jv-accordion><jv-accordion-item open title="A"><jv-panel title="P" collapsible open="false"></jv-panel></jv-accordion-item></jv-accordion>'
    );
    document.querySelector<JvPanel>('jv-panel')!.toggle();
    expect(document.querySelector<JvAccordionItem>('jv-accordion-item')!.open).toBe(true);
  });
});

describe('<jv-stat>', () => {
  it('formatStat', () => {
    expect(plain(formatStat(48250, 'currency', 'es-ES'))).toBe('48.250 €');
    expect(plain(formatStat('12.5', 'currency', 'es-ES'))).toBe('12,50 €');
    expect(plain(formatStat(0.124, 'percent', 'es-ES'))).toBe('12,4 %');
    expect(formatStat('3 h 20 min', 'number', 'es-ES')).toBe('3 h 20 min');
    expect(formatStat('007', '', 'es-ES')).toBe('007');
    expect(formatStat('', 'number', 'es-ES')).toBe('');
  });

  it.each([
    ['trend="12.4"', 'good', 'Sube 12,4 %'],
    ['trend="-3"', 'bad', 'Baja 3 %'],
    ['trend="-3" invert-trend', 'good', 'Baja 3 %'],
  ])('%s', async (attrs, tone, spoken) => {
    const el = await mount<JvStat>(`<jv-stat label="X" value="1" ${attrs}></jv-stat>`);
    expect($(el, '.delta')!.classList.contains(tone)).toBe(true);
    expect(plain($(el, '.delta .jv-sr-only')!.textContent!)).toBe(spoken);
  });

  it('sin variación no pinta tendencia', async () => {
    const el = await mount<JvStat>('<jv-stat label="X" value="1"></jv-stat>');
    expect($(el, '.trend')).toBeNull();
  });
});

describe('<jv-skeleton>', () => {
  it('pinta las líneas pedidas, con la última más corta', async () => {
    const el = await mount<JvSkeleton>('<jv-skeleton lines="3"></jv-skeleton>');
    expect($$(el, '.bone').map((b) => b.style.width)).toEqual(['100%', '100%', '65%']);
  });
});
