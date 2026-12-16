// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { bindJvControlValueAccessor, writeJvControlValue } from '../angular/index.js';
import './autocomplete/jv-autocomplete.js';
import './calendar/jv-calendar.js';
import './checkbox-group/jv-checkbox-group.js';
import './date-picker/jv-date-picker.js';
import './file-upload/jv-file-upload.js';
import './number-input/jv-number-input.js';
import './progress/jv-progress.js';
import type { JvAutocomplete } from './autocomplete/jv-autocomplete.js';
import type { JvCalendar } from './calendar/jv-calendar.js';
import type { JvCheckboxGroup } from './checkbox-group/jv-checkbox-group.js';
import type { JvDatePicker } from './date-picker/jv-date-picker.js';
import type { JvFileUpload } from './file-upload/jv-file-upload.js';
import type { JvNumberInput } from './number-input/jv-number-input.js';
import type { JvProgress } from './progress/jv-progress.js';

async function mount<T extends LitElement>(html: string): Promise<T> {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild as T;
  await el.updateComplete;
  await el.updateComplete;
  return el;
}
const $ = <T extends HTMLElement = HTMLElement>(el: HTMLElement, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const press = (target: EventTarget, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));
const details = (el: HTMLElement, name: string) => {
  const log: Record<string, unknown>[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent).detail));
  return log;
};
async function type(el: LitElement, text: string) {
  const input = $<HTMLInputElement>(el, 'input');
  input.dispatchEvent(new Event('focus'));
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
  return input;
}
async function leave(el: LitElement) {
  $(el, 'input').dispatchEvent(new Event('blur'));
  await el.updateComplete;
}

describe('<jv-number-input>', () => {
  it('se escribe con coma, se guarda un número y se lee con formato', async () => {
    const el = await mount<JvNumberInput>('<jv-number-input format="currency"></jv-number-input>');
    const log = details(el, 'jv-change');
    const input = await type(el, '12345,5');
    expect(el.value).toBe(12345.5);
    expect(input.value).toBe('12345,5'); // no reformatea mientras se escribe
    await leave(el);
    expect(input.value.replace(/\s/g, ' ')).toBe('12.345,50 €');
    expect(log).toEqual([{ value: 12345.5 }]);
  });

  it('en porcentaje el valor es una proporción', async () => {
    const el = await mount<JvNumberInput>('<jv-number-input format="percent"></jv-number-input>');
    await type(el, '12');
    expect(el.value).toBe(0.12);
    press($(el, 'input'), 'ArrowUp');
    expect(el.value).toBe(0.13);
  });

  it('las flechas respetan paso y límites', async () => {
    const el = await mount<JvNumberInput>('<jv-number-input value="9" min="0" max="10" step="0.5"></jv-number-input>');
    const input = $(el, 'input');
    press(input, 'ArrowUp');
    expect(el.value).toBe(9.5);
    press(input, 'PageUp');
    expect(el.value).toBe(10);
    press(input, 'ArrowDown', { shiftKey: true });
    expect(el.value).toBe(5);
  });

  it('vacío es null y un texto que no es número se queda a la vista', async () => {
    const el = await mount<JvNumberInput>('<jv-number-input value="3"></jv-number-input>');
    const input = await type(el, 'abc');
    await leave(el);
    expect(el.value).toBeNull();
    expect(input.value).toBe('abc');
    el.value = 7;
    await el.updateComplete;
    expect(input.value).toBe('7');
  });
});

describe('<jv-calendar>', () => {
  const day = (el: JvCalendar, iso: string) => $(el, `[data-date="${iso}"]`);
  const cursor = (el: JvCalendar) => $(el, '.cell[tabindex="0"]').dataset.date;

  it('muestra el mes del valor y elige con clic', async () => {
    const el = await mount<JvCalendar>('<jv-calendar value="2026-12-24"></jv-calendar>');
    const log = details(el, 'jv-change');
    expect($(el, '#title').textContent).toBe('diciembre de 2026');
    expect(el.shadowRoot!.querySelectorAll('.cell[tabindex="0"]').length).toBe(1);
    day(el, '2026-12-10').click();
    expect(log).toEqual([{ value: '2026-12-10', start: '2026-12-10', end: '2026-12-10' }]);
  });

  it('se recorre con el teclado y cambia de mes', async () => {
    const el = await mount<JvCalendar>('<jv-calendar value="2026-12-30"></jv-calendar>');
    for (const [key, expected] of [
      ['ArrowDown', '2027-01-06'],
      ['Home', '2027-01-04'],
      ['End', '2027-01-10'],
      ['PageUp', '2026-12-10'],
    ]) {
      press($(el, '.cell[tabindex="0"]'), key);
      await el.updateComplete;
      expect(cursor(el)).toBe(expected);
    }
  });

  it('un rango se elige en dos clics, en cualquier orden', async () => {
    const el = await mount<JvCalendar>('<jv-calendar range value="2026-12-01/2026-12-02"></jv-calendar>');
    const log = details(el, 'jv-change');
    day(el, '2026-12-20').click();
    expect(log).toEqual([]);
    await el.updateComplete;
    day(el, '2026-12-15').click();
    await el.updateComplete;
    expect(el.value).toBe('2026-12-15/2026-12-20');
    expect(el.shadowRoot!.querySelectorAll('td.between').length).toBe(4);
  });

  it('no deja elegir fuera de los límites ni los días vetados', async () => {
    const el = await mount<JvCalendar>('<jv-calendar value="2026-12-15" min="2026-12-10" max="2026-12-20"></jv-calendar>');
    el.isDateDisabled = (d) => d === '2026-12-16';
    await el.updateComplete;
    for (const d of ['2026-12-09', '2026-12-16', '2026-12-21']) day(el, d).click();
    expect(el.value).toBe('2026-12-15');
    expect(el.shadowRoot!.querySelectorAll('.nav:disabled').length).toBe(2);
    press($(el, '.cell'), 'PageDown');
    await el.updateComplete;
    expect(cursor(el)).toBe('2026-12-20');
  });

  it('del título se pasa a meses y a años, y se vuelve eligiendo', async () => {
    const el = await mount<JvCalendar>('<jv-calendar value="2026-12-24"></jv-calendar>');
    $(el, '.title').click();
    await el.updateComplete;
    $(el, '.title').click();
    await el.updateComplete;
    $(el, '[aria-label="2024"]').click();
    await el.updateComplete;
    $(el, '[aria-label="febrero de 2024"]').click();
    await el.updateComplete;
    expect(cursor(el)).toBe('2024-02-24');
    expect(el.value).toBe('2026-12-24');
  });
});

describe('<jv-date-picker>', () => {
  it('lee lo escrito y lo guarda en ISO', async () => {
    const el = await mount<JvDatePicker>('<jv-date-picker></jv-date-picker>');
    const log = details(el, 'jv-change');
    const input = await type(el, '24/12/26');
    expect(el.value).toBe('');
    await leave(el);
    expect(el.value).toBe('2026-12-24');
    expect(input.value).toBe('24/12/2026');
    expect(input.placeholder).toBe('dd/mm/aaaa');
    expect(log).toHaveLength(1);
  });

  it('una fecha imposible vacía el valor, pero conserva el texto', async () => {
    const el = await mount<JvDatePicker>('<jv-date-picker value="2026-12-24"></jv-date-picker>');
    const input = await type(el, '31/02/2026');
    await leave(el);
    expect(el.value).toBe('');
    expect(input.value).toBe('31/02/2026');
  });

  it('elegir en el calendario emite un solo jv-change y cierra', async () => {
    const el = await mount<JvDatePicker>('<jv-date-picker range value="2026-12-01/2026-12-05"></jv-date-picker>');
    const log = details(el, 'jv-change');
    expect($<HTMLInputElement>(el, 'input').value).toBe('01/12/2026 – 05/12/2026');
    press($(el, 'input'), 'ArrowDown');
    await el.updateComplete;
    const calendar = $<JvCalendar>(el, 'jv-calendar');
    await calendar.updateComplete;
    $(calendar, '[data-date="2026-12-08"]').click();
    await calendar.updateComplete;
    $(calendar, '[data-date="2026-12-10"]').click();
    await el.updateComplete;
    expect(log).toEqual([{ value: '2026-12-08/2026-12-10', start: '2026-12-08', end: '2026-12-10' }]);
    expect($(el, '.menu')).toBeNull();
  });

  it('los accesos rápidos rellenan el valor', async () => {
    const el = await mount<JvDatePicker>('<jv-date-picker range></jv-date-picker>');
    el.presets = [{ label: 'Diciembre', value: '2026-12-01/2026-12-31' }];
    await el.updateComplete;
    press($(el, 'input'), 'ArrowDown');
    await el.updateComplete;
    $(el, '.presets .preset').click();
    expect(el.value).toBe('2026-12-01/2026-12-31');
  });
});

describe('<jv-autocomplete>', () => {
  async function mountCities(attrs = '') {
    const el = await mount<JvAutocomplete>(`<jv-autocomplete ${attrs}></jv-autocomplete>`);
    el.options = ['Madrid', 'Málaga', { label: 'Sevilla', value: 'sev' }];
    await el.updateComplete;
    return el;
  }
  const shown = (el: JvAutocomplete) => [...el.shadowRoot!.querySelectorAll('.option')].map((o) => o.textContent!.trim());

  it('sugiere sin distinguir tildes y admite texto libre', async () => {
    const el = await mountCities();
    const log = details(el, 'jv-change');
    const input = await type(el, 'mal');
    expect(shown(el)).toEqual(['Málaga']);
    press(input, 'Enter'); // sin sugerencia activa, vale lo escrito
    expect(log).toEqual([{ value: 'mal', option: undefined }]);
  });

  it('elegir con el teclado entrega la opción', async () => {
    const el = await mountCities();
    const log = details(el, 'jv-change');
    const input = await type(el, 'sev');
    press(input, 'ArrowDown');
    await el.updateComplete;
    press(input, 'Enter');
    await leave(el);
    expect(log).toEqual([{ value: 'Sevilla', option: { label: 'Sevilla', value: 'sev' } }]);
    expect(shown(el)).toEqual([]);
  });

  it('remoto: espera a que se deje de escribir y no filtra', async () => {
    const el = await mountCities('remote min-chars="2"');
    const log = details(el, 'jv-search');
    vi.useFakeTimers();
    await type(el, 'x');
    await type(el, 'xy');
    await type(el, 'xyz');
    vi.advanceTimersByTime(300);
    vi.useRealTimers();
    expect(log).toEqual([{ query: 'xyz' }]);
    expect(shown(el)).toHaveLength(3);
  });
});

describe('<jv-checkbox-group>', () => {
  const html = (attrs = '') => `<jv-checkbox-group ${attrs}>
    <jv-checkbox value="a"></jv-checkbox><jv-checkbox value="b"></jv-checkbox><jv-checkbox value="c"></jv-checkbox>
  </jv-checkbox-group>`;
  const boxes = (el: JvCheckboxGroup) => [...el.querySelectorAll('jv-checkbox')];
  const toggle = async (el: JvCheckboxGroup, i: number) => {
    const box = boxes(el)[i];
    box.checked = !box.checked;
    box.dispatchEvent(new CustomEvent('jv-change', { detail: { checked: box.checked }, bubbles: true, composed: true }));
    await el.updateComplete;
  };

  it('reúne los valores y solo emite el cambio del grupo', async () => {
    const el = await mount<JvCheckboxGroup>(html('values="c"'));
    const log = details(el, 'jv-change');
    expect(boxes(el).map((b) => b.checked)).toEqual([false, false, true]);
    await toggle(el, 0);
    expect(log).toEqual([{ values: ['a', 'c'] }]);
  });

  it('al llegar al máximo bloquea las demás, sin tocar su disabled', async () => {
    const el = await mount<JvCheckboxGroup>(html('max="2" values="a"'));
    await toggle(el, 1);
    expect(boxes(el).map((b) => b.groupDisabled)).toEqual([false, false, true]);
    expect(boxes(el)[2].disabled).toBe(false);
    await toggle(el, 0);
    expect(boxes(el)[2].groupDisabled).toBe(false);
  });
});

describe('<jv-file-upload>', () => {
  const file = (name: string, size = 10, type = '') => new File(['x'.repeat(size)], name, { type, lastModified: 1 });

  it('acepta lo permitido y explica lo rechazado', async () => {
    const el = await mount<JvFileUpload>('<jv-file-upload multiple accept=".pdf" max-size="1KB" max-files="2"></jv-file-upload>');
    const log = details(el, 'jv-change');
    el.addFiles([file('a.pdf'), file('b.txt'), file('c.pdf', 2000), file('d.pdf'), file('e.pdf')]);
    await el.updateComplete;
    expect(el.files.map((f) => f.name)).toEqual(['a.pdf', 'd.pdf']);
    expect((log[0].rejected as { reason: string }[]).map((r) => r.reason)).toEqual(['type', 'size', 'count']);
    expect(el.shadowRoot!.querySelectorAll('.problems .error-msg').length).toBe(3);
    el.addFiles([file('a.pdf')]); // repetido
    expect(log).toHaveLength(1);
  });

  it('con un solo archivo, el nuevo sustituye al anterior salvo que no valga', async () => {
    const el = await mount<JvFileUpload>('<jv-file-upload accept=".pdf"></jv-file-upload>');
    el.addFiles([file('a.pdf')]);
    el.addFiles([file('b.txt')]);
    expect(el.files.map((f) => f.name)).toEqual(['a.pdf']);
    el.addFiles([file('c.pdf')]);
    expect(el.files.map((f) => f.name)).toEqual(['c.pdf']);
  });

  it('muestra el progreso y el error de cada archivo', async () => {
    const el = await mount<JvFileUpload>('<jv-file-upload></jv-file-upload>');
    const f = file('a.pdf');
    el.addFiles([f]);
    el.setProgress(f, 40);
    await el.updateComplete;
    expect($<JvProgress>(el, 'jv-progress').value).toBe(40);
    el.setFileError(f, 'Sin conexión');
    await el.updateComplete;
    expect($(el, 'jv-progress')).toBeNull();
    expect($(el, '.meta').textContent).toBe('Sin conexión');
  });

  it('libera las vistas previas', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const el = await mount<JvFileUpload>('<jv-file-upload></jv-file-upload>');
    const f = file('a.png', 10, 'image/png');
    el.addFiles([f]);
    await el.updateComplete;
    expect($(el, 'img')).not.toBeNull();
    el.removeFile(f);
    await el.updateComplete;
    expect(revoke).toHaveBeenCalledTimes(1);
    revoke.mockRestore();
  });
});

describe('<jv-progress>', () => {
  it('anuncia el porcentaje, o nada si no se conoce', async () => {
    const el = await mount<JvProgress>('<jv-progress value="3" max="4"></jv-progress>');
    expect($(el, '[role=progressbar]').getAttribute('aria-valuenow')).toBe('75');
    el.value = undefined;
    await el.updateComplete;
    expect($(el, '[role=progressbar]').hasAttribute('aria-valuenow')).toBe(false);
  });
});

describe('Angular', () => {
  it('cada control recibe y entrega su tipo', async () => {
    const number = document.createElement('jv-number-input');
    const group = document.createElement('jv-checkbox-group');
    const upload = document.createElement('jv-file-upload');
    writeJvControlValue(number, false, 0);
    writeJvControlValue(group, false, ['a']);
    writeJvControlValue(upload, false, null);
    expect([number.value, group.values, upload.files]).toEqual([0, ['a'], []]);

    const got: unknown[] = [];
    bindJvControlValueAccessor(number, false, (v) => got.push(v), () => {});
    number.dispatchEvent(new CustomEvent('jv-change', { detail: { value: null } }));
    bindJvControlValueAccessor(group, false, (v) => got.push(v), () => {});
    group.dispatchEvent(new CustomEvent('jv-change', { detail: { values: ['b'] } }));
    expect(got).toEqual([null, ['b']]);
  });
});
