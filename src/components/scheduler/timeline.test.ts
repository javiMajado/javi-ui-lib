// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { es } from '../../i18n/es.js';
import { addDays } from '../../utils/dates.js';
import './jv-scheduler.js';
import type { JvScheduler } from './jv-scheduler.js';
import type { JvSchedulerEditor } from './jv-scheduler-editor.js';
import { moveDate, repeatsOn, toItems, visibleDays, type JvSchedulerEvent, type JvSchedulerRepeat } from './scheduler-logic.js';
import { repeatText } from './scheduler-shared.js';

const days = (from: string, count: number) => Array.from({ length: count }, (_, i) => addDays(from, i));

describe('repeticiones', () => {
  const on = (repeat: JvSchedulerRepeat, first: string, count = 31) =>
    days(first, count).filter((d) => repeatsOn(repeat, first, d)).map((d) => d.slice(5));

  it('cada pocos días, con final y excepciones', () => {
    expect(on({ every: 'day', interval: 3, until: '2026-12-10' }, '2026-12-01')).toEqual(['12-01', '12-04', '12-07', '12-10']);
    expect(on({ every: 'day', except: ['2026-12-02'] }, '2026-12-01', 3)).toEqual(['12-01', '12-03']);
  });

  it('por semanas, en los días elegidos', () => {
    expect(on({ every: 'week' }, '2026-12-02', 15)).toEqual(['12-02', '12-09', '12-16']);
    // Empieza en miércoles: el lunes de esa semana ya ha pasado.
    expect(on({ every: 'week', interval: 2, days: [1, 3] }, '2026-12-02', 20)).toEqual(['12-02', '12-14', '12-16']);
  });

  it('por meses y años, el último día si el mes es más corto', () => {
    expect(on({ every: 'month' }, '2027-01-31', 95)).toEqual(['01-31', '02-28', '03-31', '04-30']);
    expect(repeatsOn({ every: 'year' }, '2024-02-29', '2027-02-28')).toBe(true);
    expect(repeatsOn({ every: 'year' }, '2024-02-29', '2027-03-29')).toBe(false);
  });

  it('solo salen las que se ven, también la que viene de antes', () => {
    const guard: JvSchedulerEvent = { id: 'g', title: 'Guardia', start: '2020-01-06', end: '2020-01-08', repeat: { every: 'week' } };
    const items = toItems([guard], days('2026-12-16', 7)); // de miércoles a martes
    expect(items.map((i) => i.date)).toEqual(['2026-12-14', '2026-12-21']);
    expect(items[0].end - items[0].start).toBe(3 * 1440);
    expect(new Set(items.map((i) => i.key)).size).toBe(2);
  });

  it('se leen en una frase', () => {
    const text = (repeat: JvSchedulerRepeat) => repeatText({ id: '', title: '', start: '2026-12-02', repeat }, 'es-ES', es.scheduler);
    expect(text({ every: 'week', days: [0, 1] })).toBe('Cada semana: lun, dom');
    expect(text({ every: 'month', interval: 2, until: '2026-12-24' })).toBe('Cada 2 meses, hasta el 24 dic 2026');
  });
});

describe('<jv-scheduler> con recursos', () => {
  const TYPES = [
    { id: 'horario', label: 'Horario', color: 'primary' as const },
    { id: 'cierre', label: 'Cierre', color: 'danger' as const, icon: 'x' },
  ];
  const RESOURCES = [
    { id: 'soporte', title: 'Soporte', group: 'Atención', details: [{ label: 'Responsable', value: 'Ana' }] },
    { id: 'pagos', title: 'Pagos', group: 'Sistemas' },
    { id: 'tienda', title: 'Tienda', group: 'Atención' },
  ];
  const EVENTS: JvSchedulerEvent[] = [
    { id: 'h', title: '', type: 'horario', resource: 'soporte', start: '2026-12-01T09:00', end: '2026-12-01T18:00', repeat: { every: 'week', days: [1, 2, 3, 4, 5] }, data: { plazas: 6, interno: 'x' } },
    { id: 'c', title: 'Obras', type: 'cierre', resource: 'pagos', start: '2026-12-15', end: '2026-12-17' },
    { id: 'f', title: 'Festivo', type: 'cierre', start: '2026-12-18' },
  ];

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 17, 12, 10));
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  async function settle(el: LitElement) {
    for (let i = 0; i < 4; i++) await el.updateComplete;
  }
  async function mount(props: Partial<JvScheduler> = {}) {
    const el = document.createElement('jv-scheduler');
    Object.assign(el, { events: EVENTS, types: TYPES, resources: RESOURCES, editable: true, view: 'timeline-week' }, props);
    document.body.append(el);
    await settle(el);
    return el;
  }
  const all = (el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)];
  const row = (el: HTMLElement, name: string) => all(el, '.tl-row').find((r) => r.getAttribute('aria-label') === name)!;
  const editor = (el: HTMLElement) => el.shadowRoot!.querySelector('jv-scheduler-editor') as JvSchedulerEditor;
  const inEditor = <T extends HTMLElement>(el: HTMLElement, sel: string) => editor(el).shadowRoot!.querySelector<T>(sel)!;
  const change = async (el: JvScheduler, sel: string, detail: unknown, name = 'jv-change') => {
    inEditor(el, sel).dispatchEvent(new CustomEvent(name, { detail }));
    await settle(editor(el));
  };
  const submit = async (el: JvScheduler) => {
    inEditor(el, 'form').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle(el);
  };

  it('el mes del cronograma tiene solo sus días', () => {
    expect(visibleDays('timeline-month', '2026-12-17', 1)).toHaveLength(31);
    expect(visibleDays('timeline-month', '2027-02-17', 1)).toEqual(days('2027-02-01', 28));
    expect(visibleDays('timeline-week', '2026-12-17', 1)[0]).toBe('2026-12-14');
    expect([moveDate('timeline-month', '2026-12-17', 1), moveDate('timeline-day', '2026-12-17', 1)]).toEqual(['2027-01-17', '2026-12-18']);
  });

  it('agrupa las filas y pone primero lo que es de todos', async () => {
    const el = await mount();
    expect(all(el, '.tl-row, .tl-group').map((r) => r.getAttribute('aria-label') ?? r.textContent)).toEqual([
      'General', 'Atención', 'Soporte', 'Tienda', 'Sistemas', 'Pagos',
    ]);
    expect(row(el, 'Soporte').querySelectorAll('.event')).toHaveLength(5);
    expect(row(el, 'Tienda').querySelectorAll('.event')).toHaveLength(0);
    const [first] = row(el, 'Soporte').querySelectorAll('.event');
    expect(first.getAttribute('aria-label')).toBe('Horario, Soporte, lunes, 14 de diciembre, 9:00 – 18:00');
    expect(row(el, 'Pagos').querySelector('.event')!.getAttribute('style')).toContain('grid-column:2 / span 3');
  });

  it('las vistas de cronograma solo se ofrecen si hay recursos', async () => {
    const el = await mount({ view: 'week' });
    const options = () => (all(el, '.view')[0] as HTMLElement & { options: { value: string }[] }).options.map((o) => o.value);
    expect(options()).toContain('timeline-month');
    expect(all(el, '.bar').map((b) => b.textContent!.trim())).toContain('Pagos · Obras');
    el.resources = [];
    await settle(el);
    expect(options()).toEqual(['month', 'week', 'workweek', 'day', 'agenda']);
    el.view = 'timeline-week';
    await settle(el);
    expect(all(el, 'jv-empty')).toHaveLength(1);
  });

  it('la leyenda oculta y muestra cada tipo', async () => {
    const el = await mount();
    const seen: unknown[] = [];
    el.addEventListener('jv-types-change', (e) => seen.push((e as CustomEvent).detail));
    const chip = all(el, '.type')[1];
    chip.click();
    await settle(el);
    expect([chip.getAttribute('aria-pressed'), all(el, '.event').length]).toEqual(['false', 5]);
    chip.click();
    await settle(el);
    expect(all(el, '.event')).toHaveLength(7);
    expect(seen).toEqual([{ hidden: ['cierre'] }, { hidden: [] }]);
  });

  it('crea en la fila pulsada, sin título si el tipo ya lo dice', async () => {
    const el = await mount();
    const slots: unknown[] = [];
    el.addEventListener('jv-slot-click', (e) => slots.push((e as CustomEvent).detail));
    row(el, 'Tienda').querySelector<HTMLElement>('[data-day="2026-12-16"]')!.click();
    await settle(el);
    expect(slots).toEqual([{ start: '2026-12-16', end: '2026-12-16', allDay: true, resource: 'tienda' }]);
    await change(el, '.type', { value: 'cierre' });
    await submit(el);
    expect(el.events[3]).toEqual({ id: expect.any(String), title: '', type: 'cierre', resource: 'tienda', start: '2026-12-16', end: '2026-12-16', allDay: true });
  });

  it('el horario se repite los días que se elijan', async () => {
    const el = await mount({ events: [] });
    el.create('2026-12-16T09:00', '2026-12-16T14:00');
    await settle(el);
    await change(el, '.repeat', { value: 'week' });
    const boxes = () => [...editor(el).shadowRoot!.querySelectorAll<HTMLInputElement>('.days input')];
    expect(boxes().map((b) => b.checked)).toEqual([false, false, true, false, false, false, false]);
    boxes()[4].checked = true;
    boxes()[4].dispatchEvent(new Event('change'));
    await settle(editor(el));
    await change(el, '.until', { value: '2026-12-31' });
    await submit(el);
    expect(el.events[0].repeat).toEqual({ every: 'week', days: [3, 5], until: '2026-12-31' });
    expect(all(el, '.event')).toHaveLength(2);
  });

  it('quita un solo día de los que se repiten', async () => {
    const el = await mount();
    const changes: { previous: JvSchedulerEvent }[] = [];
    el.addEventListener('jv-event-change', (e) => changes.push((e as CustomEvent).detail));
    row(el, 'Soporte').querySelectorAll<HTMLElement>('.event')[2].click();
    await settle(el);
    expect(inEditor(el, '.skip').textContent!.trim()).toBe('Quitar solo el 16 dic');
    inEditor(el, '.skip').dispatchEvent(new CustomEvent('jv-click'));
    await settle(el);
    expect(el.events[0].repeat!.except).toEqual(['2026-12-16']);
    expect(changes[0].previous).toBe(EVENTS[0]);
    expect(row(el, 'Soporte').querySelectorAll('.event')).toHaveLength(4);
    expect(inEditor(el, 'jv-modal')).toBeNull();
  });

  it('los campos propios se guardan en data sin perder lo que hubiera', async () => {
    const el = await mount({
      fields: [
        { key: 'plazas', label: 'Plazas', type: 'number' },
        { key: 'modo', label: 'Modo', type: 'select', options: [{ value: 'r', label: 'En remoto' }] },
      ],
    });
    row(el, 'Soporte').querySelector<HTMLElement>('.event')!.click();
    await settle(el);
    expect(inEditor(el, 'jv-textarea')).toBeNull();
    expect((inEditor(el, '[data-key=plazas]') as HTMLElement & { value: number }).value).toBe(6);
    await change(el, '[data-key=plazas]', { value: null });
    await change(el, '[data-key=modo]', { value: 'r' });
    await submit(el);
    expect(el.events[0]).toEqual({ ...EVENTS[0], data: { interno: 'x', modo: 'r' } });
    el.editable = false;
    await settle(el);
    row(el, 'Soporte').querySelectorAll<HTMLElement>('.event')[1].click();
    await settle(el);
    const text = inEditor(el, 'dl').textContent!;
    expect(text).toContain('En remoto');
    expect(text).toContain('martes, 15 de diciembre'); // el día pulsado, no el primero de la serie
    expect(text).toContain('Cada semana: lun, mar, mié, jue, vie');
  });

  it('al pulsar una fila se ve su configuración y sus eventos, cada uno una vez', async () => {
    const el = await mount();
    const log: string[] = [];
    for (const name of ['jv-resource-click', 'jv-close', 'jv-click']) document.body.addEventListener(name, () => log.push(name));
    all(el, '.tl-side[data-resource=soporte]')[0].click();
    await settle(el);
    const sheet = all(el, '.sheet')[0];
    expect(sheet.querySelector('jv-description')!.getAttribute('label')).toBe('Responsable');
    expect(sheet.querySelectorAll('.entry')).toHaveLength(1);
    expect(sheet.querySelector('.entry')!.textContent).toContain('Cada semana: lun, mar, mié, jue, vie · 9:00 – 18:00');
    all(el, 'jv-modal.card')[0].dispatchEvent(new CustomEvent('jv-close', { bubbles: true, composed: true }));
    await settle(el);
    expect(all(el, '.sheet')).toHaveLength(0);
    expect(log).toEqual(['jv-resource-click']);
  });

  it('el día reparte por horas y solo avanza un día', async () => {
    const el = await mount({ view: 'timeline-day', startHour: 8, endHour: 20 });
    expect(all(el, '.tl-cell')).toHaveLength(12);
    const piece = row(el, 'Soporte').querySelector<HTMLElement>('.piece')!;
    expect(parseFloat(piece.style.left)).toBeCloseTo(100 / 12);
    expect(parseFloat(piece.style.width)).toBeCloseTo((100 * 9) / 12);
    expect(row(el, 'Pagos').querySelector<HTMLElement>('.piece')!.style.width).toBe('100%');
  });
});
