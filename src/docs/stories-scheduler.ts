import { html } from 'lit';
import type { JvSchedulerEvent } from '../components/scheduler/jv-scheduler.js';
import { addDays, todayIso, weekday } from '../utils/dates.js';
import type { ComponentStory } from './types.js';

const monday = addDays(todayIso(), -((weekday(todayIso()) + 6) % 7));
const at = (day: number, time = '') => addDays(monday, day) + (time && `T${time}`);

const EVENTS: JvSchedulerEvent[] = [
  ...[0, 1, 2, 3, 4].map((d) => ({
    id: `diaria-${d}`,
    title: 'Reunión diaria',
    start: at(d, '09:00'),
    end: at(d, '09:30'),
    color: 'info' as const,
  })),
  { id: 'diseno', title: 'Revisión de diseño', start: at(1, '10:30'), end: at(1, '12:00'), location: 'Sala Norte' },
  { id: 'cliente', title: 'Llamada con cliente', start: at(1, '11:00'), end: at(1, '12:00'), color: 'success' },
  { id: 'comida', title: 'Comida de equipo', start: at(3, '14:00'), end: at(3, '15:30'), color: 'secondary', location: 'La Plaza' },
  {
    id: 'demo',
    title: 'Demo del producto',
    start: at(4, '12:00'),
    end: at(4, '13:00'),
    color: 'warning',
    description: 'Enseñar las novedades del mes.\nDejar diez minutos para preguntas.',
  },
  { id: 'feria', title: 'Feria de Barcelona', start: at(2), end: at(4), color: 'danger' },
  { id: 'vacaciones', title: 'Vacaciones de Marta', start: at(7), end: at(11), color: 'neutral' },
];

/** Calendario de eventos. */
export const SCHEDULER_STORIES: ComponentStory[] = [
  {
    id: 'scheduler',
    tag: 'jv-scheduler',
    title: 'Calendario de eventos',
    category: 'Feedback y Navegación',
    description: 'Eventos por mes, semana, día o agenda. Pulsa un hueco para crear uno; arrástralos para moverlos.',
    controls: [
      { key: 'view', label: 'View', type: 'select', options: ['month', 'week', 'workweek', 'day', 'agenda'] },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'editable', label: 'Editable', type: 'boolean' },
    ],
    defaultArgs: { view: 'week', size: 'md', editable: true, events: EVENTS },
    renderPreview: (args, updateArg, log) => {
      const changed = (e: CustomEvent<{ events: JvSchedulerEvent[] }>) => {
        updateArg('events', e.detail.events);
        log(e.type, e.detail);
      };
      return html`<jv-scheduler
        style="width:100%;"
        view=${args.view as string}
        size=${args.size as string}
        ?editable=${Boolean(args.editable)}
        .events=${args.events as JvSchedulerEvent[]}
        @jv-range-change=${(e: CustomEvent<{ view: string }>) => {
          // El usuario también cambia de vista desde el propio calendario.
          if (e.detail.view !== args.view) updateArg('view', e.detail.view);
          log('jv-range-change', e.detail);
        }}
        @jv-slot-click=${(e: CustomEvent) => log('jv-slot-click', e.detail)}
        @jv-event-click=${(e: CustomEvent) => log('jv-event-click', e.detail)}
        @jv-event-add=${changed}
        @jv-event-change=${changed}
        @jv-event-delete=${changed}
      ></jv-scheduler>`;
    },
    renderVariants: () => html`
      <div style="display:flex;flex-wrap:wrap;gap:1.25rem;align-items:flex-start;width:100%;">
        <jv-scheduler view="month" size="sm" style="width:320px;height:340px;" .events=${EVENTS}></jv-scheduler>
        <jv-scheduler view="agenda" size="sm" style="flex:1 1 320px;min-width:0;height:340px;" .events=${EVENTS}></jv-scheduler>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = `view="${args.view}"${args.size === 'md' ? '' : ` size="${args.size}"`}${args.editable ? ' editable' : ''}`;
      return lang === 'angular'
        ? `<jv-scheduler ${attrs} [events]="eventos"\n  (jv-event-add)="crear($any($event).detail.event)"\n  (jv-event-change)="cambiar($any($event).detail.event)"\n  (jv-event-delete)="eliminar($any($event).detail.event)"></jv-scheduler>`
        : `<jv-scheduler id="agenda" ${attrs}></jv-scheduler>\n\n<script type="module">\n  agenda.events = [\n    { id: '1', title: 'Revisión', start: '${at(1, '10:30')}', end: '${at(1, '12:00')}', location: 'Sala Norte' },\n    { id: '2', title: 'Feria', start: '${at(2)}', end: '${at(4)}', color: 'danger' },\n  ];\n  agenda.addEventListener('jv-event-add', (e) => guardar(e.detail.event));\n</script>`;
    },
    props: [
      { name: 'events', type: 'JvSchedulerEvent[]', defaultVal: '[]', description: 'id, title, start, end, type, resource, repeat, color, location, description, readonly y data. Sin hora, duran todo el día.' },
      { name: 'view', type: 'month | week | workweek | day | agenda', defaultVal: 'week', description: 'Vista actual.' },
      { name: 'views', type: 'string[]', defaultVal: 'todas', description: 'Vistas que se pueden elegir (como atributo, separadas por comas).' },
      { name: 'date', type: 'string', defaultVal: 'hoy', description: 'Día de referencia (AAAA-MM-DD).' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Densidad y altura. La altura se puede cambiar con CSS.' },
      { name: 'editable', type: 'boolean', defaultVal: 'false', description: 'Crear, cambiar, mover y eliminar eventos.' },
      { name: 'start-hour / end-hour', type: 'number', defaultVal: '0 / 24', description: 'Horas visibles; se amplían si hay eventos fuera.' },
    ],
    events: [
      { name: 'jv-event-add', detail: '{ event, events }', description: 'Al crear un evento. Cancelable.' },
      { name: 'jv-event-change', detail: '{ event, previous, events }', description: 'Al editar, mover o alargar. Cancelable.' },
      { name: 'jv-event-delete', detail: '{ event, events }', description: 'Al eliminar. Cancelable.' },
      { name: 'jv-range-change', detail: '{ view, start, end }', description: 'Al cambiar los días visibles, y al empezar.' },
      { name: 'jv-slot-click', detail: '{ start, end, allDay }', description: 'Al pulsar un hueco. Cancelable, para usar tu formulario.' },
      { name: 'jv-event-click', detail: '{ event }', description: 'Al pulsar un evento. Cancelable.' },
    ],
    slots: [{ name: 'actions', description: 'Botones de la cabecera.' }],
  },
];
