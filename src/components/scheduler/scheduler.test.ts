// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './jv-scheduler.js';
import type { JvScheduler } from './jv-scheduler.js';
import type { JvSchedulerEditor } from './jv-scheduler-editor.js';
import {
  fromMinutes,
  hourRange,
  layoutDay,
  layoutLanes,
  moveDate,
  toItems,
  toMinutes,
  visibleDays,
  withTimes,
  type JvSchedulerEvent,
} from './scheduler-logic.js';

const event = (id: string, start: string, end?: string, extra: Partial<JvSchedulerEvent> = {}): JvSchedulerEvent => ({
  id,
  title: id,
  start,
  end,
  ...extra,
});

describe('fechas de los eventos', () => {
  it('leen y escriben la hora sin zona horaria', () => {
    expect(fromMinutes(toMinutes('2026-12-24T09:30')!)).toBe('2026-12-24T09:30');
    expect(fromMinutes(toMinutes('2026-12-24T09:30:15.000')!)).toBe('2026-12-24T09:30');
    expect(toMinutes('2026-12-25')! - toMinutes('2026-12-24')!).toBe(1440);
    for (const bad of ['', 'mañana', '2026-02-30', '2026-12-24T25:00', undefined]) expect(toMinutes(bad)).toBeNull();
  });

  it('con zona horaria, pasan a la hora del usuario', () => {
    const d = new Date('2026-12-24T09:30:00Z');
    const local = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    expect(fromMinutes(toMinutes('2026-12-24T09:30:00Z')!).slice(11)).toBe(local);
    expect(toMinutes('2026-12-24T10:30:00+01:00')).toBe(toMinutes('2026-12-24T09:30:00Z'));
  });

  it('completan el final, ordenan y descartan lo que no es una fecha', () => {
    const items = toItems([
      event('b', '2026-12-24T12:00'),
      event('malo', 'ayer'),
      event('a', '2026-12-24'),
      event('al-revés', '2026-12-25T12:00', '2026-12-25T10:00'),
    ]);
    expect(items.map((i) => [i.event.id, i.allDay, i.end - i.start])).toEqual([
      ['a', true, 1440],
      ['b', false, 30],
      ['al-revés', false, 30],
    ]);
  });

  it('al cambiar las fechas, el último día de los de todo el día está incluido', () => {
    const original = event('x', '2026-12-24', '2026-12-26', { data: { sala: 3 } });
    const [item] = toItems([original]);
    expect(withTimes(original, item.start + 1440, item.end + 1440, true)).toEqual({
      ...original,
      start: '2026-12-25',
      end: '2026-12-27',
      allDay: true,
    });
  });
});

describe('días visibles', () => {
  it('cada vista enseña los suyos', () => {
    expect(visibleDays('week', '2026-12-17', 1)).toEqual(expect.arrayContaining(['2026-12-14', '2026-12-20']));
    expect(visibleDays('week', '2026-12-17', 0)[0]).toBe('2026-12-13');
    for (const first of [0, 1]) {
      const days = visibleDays('workweek', '2026-12-17', first);
      expect([days[0], days[4], days.length]).toEqual(['2026-12-14', '2026-12-18', 5]);
    }
    expect(visibleDays('day', '2026-12-17', 1)).toEqual(['2026-12-17']);
  });

  it('el mes solo tiene las semanas que necesita', () => {
    expect(visibleDays('month', '2026-12-17', 1)).toHaveLength(35);
    expect(visibleDays('month', '2027-02-10', 1)).toHaveLength(28);
    expect(visibleDays('month', '2026-08-10', 1)).toHaveLength(42);
  });

  it('avanza lo que se ve', () => {
    expect(moveDate('month', '2026-01-31', 1)).toBe('2026-02-28');
    expect(moveDate('workweek', '2026-12-17', -1)).toBe('2026-12-10');
    expect(moveDate('day', '2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('colocación', () => {
  it('reparte el ancho solo entre los que coinciden', () => {
    const items = toItems([
      event('a', '2026-12-17T09:00', '2026-12-17T11:00'),
      event('b', '2026-12-17T09:30', '2026-12-17T10:00'),
      event('c', '2026-12-17T10:00', '2026-12-17T10:30'),
      event('d', '2026-12-17T11:00', '2026-12-17T12:00'),
    ]);
    expect(layoutDay(items, '2026-12-17').map((s) => [s.item.event.id, s.column, s.columns])).toEqual([
      ['a', 0, 2],
      ['b', 1, 2],
      ['c', 1, 2],
      ['d', 0, 1],
    ]);
  });

  it('parte en dos el evento que pasa de medianoche', () => {
    const items = toItems([event('guardia', '2026-12-17T22:00', '2026-12-18T06:00')]);
    expect(layoutDay(items, '2026-12-17')[0]).toMatchObject({ start: 1320, end: 1440, before: false, after: true });
    expect(layoutDay(items, '2026-12-18')[0]).toMatchObject({ start: 0, end: 360, before: true, after: false });
  });

  it('las barras de varios días no se pisan y se cortan en cada semana', () => {
    const week = visibleDays('week', '2026-12-17', 1);
    const lanes = layoutLanes(
      toItems([
        event('viaje', '2026-12-11', '2026-12-15'),
        event('feria', '2026-12-15', '2026-12-22'),
        event('cita', '2026-12-16T09:00'),
        event('cena', '2026-12-14T21:00'),
      ]),
      week
    );
    expect(lanes.map((s) => [s.item.event.id, s.column, s.span, s.lane, s.before, s.after])).toEqual([
      ['viaje', 0, 2, 0, true, false],
      ['cena', 0, 1, 1, false, false],
      ['feria', 1, 6, 1, false, true],
      ['cita', 2, 1, 0, false, false],
    ]);
  });

  it('las horas visibles se amplían si hay eventos fuera', () => {
    const items = toItems([event('temprano', '2026-12-17T06:30', '2026-12-17T07:00')]);
    expect(hourRange(items, ['2026-12-17'], 8, 18)).toEqual({ from: 6, to: 18 });
    expect(hourRange(items, ['2026-12-18'], 8, 18)).toEqual({ from: 8, to: 18 });
    expect(hourRange([], ['2026-12-18'], 20, 8)).toEqual({ from: 0, to: 24 });
  });
});

describe('<jv-scheduler>', () => {
  const EVENTS = [
    event('reunion', '2026-12-17T10:00', '2026-12-17T11:00', { title: 'Reunión', location: 'Sala 2' }),
    event('feria', '2026-12-15', '2026-12-16', { title: 'Feria' }),
    event('fijo', '2026-12-18T09:00', '2026-12-18T10:00', { title: 'Fijo', readonly: true }),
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
    Object.assign(el, { events: EVENTS, editable: true }, props);
    const log: [string, Record<string, unknown>][] = [];
    for (const name of ['range-change', 'slot-click', 'event-click', 'event-add', 'event-change', 'event-delete', 'change', 'input', 'click', 'close', 'cancel'])
      document.body.addEventListener(`jv-${name}`, (e) => log.push([e.type, (e as CustomEvent).detail]));
    document.body.append(el);
    await settle(el);
    return { el, log };
  }
  const all = (el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)];
  const byName = (el: HTMLElement, name: string) => all(el, '.event').find((b) => b.textContent!.includes(name))!;
  const editorOf = (el: HTMLElement) => el.shadowRoot!.querySelector('jv-scheduler-editor') as JvSchedulerEditor;
  const inEditor = <T extends HTMLElement>(el: HTMLElement, sel: string) => editorOf(el).shadowRoot!.querySelector<T>(sel)!;
  const submit = async (el: JvScheduler) => {
    inEditor(el, 'form').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle(el);
  };
  const write = async (el: JvScheduler, text: string) => {
    inEditor(el, 'jv-input').dispatchEvent(new CustomEvent('jv-input', { detail: { value: text }, bubbles: true, composed: true }));
    await settle(editorOf(el));
  };

  it('avisa de los días visibles al empezar y al navegar', async () => {
    const { el, log } = await mount();
    all(el, '.arrow')[1].click();
    await settle(el);
    el.view = 'month';
    await settle(el);
    expect(log).toEqual([
      ['jv-range-change', { view: 'week', start: '2026-12-14', end: '2026-12-20' }],
      ['jv-range-change', { view: 'week', start: '2026-12-21', end: '2026-12-27' }],
      ['jv-range-change', { view: 'month', start: '2026-11-30', end: '2027-01-03' }],
    ]);
  });

  it('en la semana separa los de todo el día y describe cada evento', async () => {
    const { el } = await mount();
    expect(all(el, '.all-day .event').map((b) => b.textContent!.trim())).toEqual(['Feria']);
    expect(all(el, '.column .event')).toHaveLength(2);
    expect(byName(el, 'Reunión').getAttribute('aria-label')).toBe('Reunión, jueves, 17 de diciembre, 10:00 – 11:00, Sala 2');
    expect(all(el, '.now')).toHaveLength(1);
  });

  it('crea un evento desde el formulario, con todos los campos y sin que salgan sus eventos internos', async () => {
    const { el, log } = await mount();
    log.length = 0;
    el.create('2026-12-18T16:00', '2026-12-18T17:00');
    await settle(el);
    await write(el, '  Demo  ');
    await submit(el);
    expect(log.map(([name]) => name)).toEqual(['jv-event-add']);
    const { event: added, events } = log[0][1] as { event: JvSchedulerEvent; events: JvSchedulerEvent[] };
    expect(added).toEqual({
      id: expect.stringMatching(/.{8,}/),
      title: 'Demo',
      start: '2026-12-18T16:00',
      end: '2026-12-18T17:00',
      color: 'primary',
    });
    expect(el.events).toBe(events);
    expect(el.events).toHaveLength(4);
    expect(inEditor(el, 'jv-modal')).toBeNull();
    expect(EVENTS).toHaveLength(3);
  });

  it('propone la próxima media hora', async () => {
    const { el } = await mount();
    el.create();
    await settle(el);
    expect(editorOf(el).event).toMatchObject({ start: '2026-12-17T12:30', end: '2026-12-17T13:00' });
  });

  it('no guarda sin título ni si termina antes de empezar', async () => {
    const { el } = await mount();
    el.create('2026-12-18T16:00');
    await settle(el);
    await write(el, '   ');
    await submit(el);
    expect(el.events).toHaveLength(3);
    await write(el, 'Demo');
    const end = all(editorOf(el), 'jv-time-picker')[1];
    end.dispatchEvent(new CustomEvent('jv-change', { detail: { value: '15:00' } }));
    await submit(el);
    expect(el.events).toHaveLength(3);
    expect(all(editorOf(el), 'jv-time-picker')[1].getAttribute('error')).toBe('Debe terminar después de empezar.');
  });

  it('al cambiar el inicio se mantiene la duración', async () => {
    const { el, log } = await mount();
    byName(el, 'Reunión').click();
    await settle(el);
    all(editorOf(el), 'jv-time-picker')[0].dispatchEvent(new CustomEvent('jv-change', { detail: { value: '15:30' } }));
    await submit(el);
    const [name, detail] = log[log.length - 1];
    expect(name).toBe('jv-event-change');
    expect(detail).toMatchObject({
      previous: EVENTS[0],
      event: { id: 'reunion', start: '2026-12-17T15:30', end: '2026-12-17T16:30', location: 'Sala 2' },
    });
    expect(el.events.find((e) => e.id === 'reunion')!.start).toBe('2026-12-17T15:30');
  });

  it('pasa a todo el día y lo quita', async () => {
    const { el } = await mount();
    byName(el, 'Feria').click();
    await settle(el);
    const toggle = (checked: boolean) =>
      inEditor(el, 'jv-switch').dispatchEvent(new CustomEvent('jv-change', { detail: { checked } }));
    toggle(false);
    await submit(el);
    expect(el.events[1]).toEqual({ ...EVENTS[1], start: '2026-12-15T09:00', end: '2026-12-16T09:30', color: 'primary' });
  });

  it('elimina, y si se cancela el evento no cambia nada', async () => {
    const { el, log } = await mount();
    const cancel = (e: Event) => e.preventDefault();
    el.addEventListener('jv-event-delete', cancel);
    const remove = async () => {
      byName(el, 'Reunión').click();
      await settle(el);
      inEditor(el, '.remove').dispatchEvent(new CustomEvent('jv-click'));
      await settle(el);
    };
    await remove();
    expect(el.events).toHaveLength(3);
    el.removeEventListener('jv-event-delete', cancel);
    await remove();
    expect(el.events.map((e) => e.id)).toEqual(['feria', 'fijo']);
    expect(log[log.length - 1][0]).toBe('jv-event-delete');
  });

  it('permite usar un formulario propio', async () => {
    const { el } = await mount({ view: 'month' });
    const seen: unknown[] = [];
    for (const name of ['jv-slot-click', 'jv-event-click'])
      el.addEventListener(name, (e) => {
        e.preventDefault();
        seen.push((e as CustomEvent).detail);
      });
    all(el, '.cell[data-day="2026-12-22"]')[0].click();
    byName(el, 'Reunión').click();
    await settle(el);
    expect(seen).toEqual([{ start: '2026-12-22T09:00', end: '2026-12-22T09:30', allDay: false }, { event: EVENTS[0] }]);
    expect(editorOf(el).event).toBeNull();
  });

  it('sin permiso de edición solo se consulta', async () => {
    const { el, log } = await mount({ editable: false });
    expect(all(el, '.new')).toHaveLength(0);
    all(el, '.all-day .cell')[0].click();
    expect(log.some(([name]) => name === 'jv-slot-click')).toBe(false);
    byName(el, 'Reunión').click();
    await settle(el);
    expect(inEditor(el, 'form')).toBeNull();
    expect(inEditor(el, 'dl').textContent).toContain('Sala 2');
  });

  it('un evento de solo lectura se respeta aunque el calendario sea editable', async () => {
    const { el } = await mount();
    byName(el, 'Fijo').click();
    await settle(el);
    expect(inEditor(el, 'form')).toBeNull();
  });

  it('en el mes resume los que no caben y en pequeño enseña puntos', async () => {
    const many = Array.from({ length: 6 }, (_, i) => event(`e${i}`, `2026-12-17T1${i}:00`));
    const { el } = await mount({ view: 'month', events: many });
    expect(all(el, '.bar')).toHaveLength(2);
    expect(all(el, '.more').map((b) => b.textContent)).toEqual(['+4 más']);
    el.size = 'sm';
    await settle(el);
    expect(all(el, '.bar')).toHaveLength(0);
    const day = all(el, '.cell[data-day="2026-12-17"] .number')[0];
    expect(day.querySelectorAll('.dot')).toHaveLength(3);
    expect(day.getAttribute('aria-label')).toContain('6 eventos');
    day.click();
    await settle(el);
    expect([el.view, el.date]).toEqual(['day', '2026-12-17']);
  });

  it('la agenda agrupa por días y avisa si no hay nada', async () => {
    const { el } = await mount({ view: 'agenda', date: '2026-12-14' });
    expect(all(el, 'section section').map((s) => s.querySelectorAll('.entry').length)).toEqual([1, 1, 1, 1]);
    el.date = '2027-06-01';
    await settle(el);
    expect(all(el, 'jv-empty')).toHaveLength(1);
  });

  it('las vistas se pueden limitar desde HTML', async () => {
    document.body.innerHTML = '<jv-scheduler views="week, day"></jv-scheduler>';
    const el = document.body.firstElementChild as JvScheduler;
    await settle(el);
    const select = all(el, '.view')[0] as HTMLElement & { options: { value: string }[] };
    expect(select.options.map((o) => o.value)).toEqual(['week', 'day']);
    el.views = ['week'];
    await settle(el);
    expect(all(el, '.view')).toHaveLength(0);
    expect(all(el, 'button.day-head')).toHaveLength(0);
  });
});
