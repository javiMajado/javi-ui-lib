import { html } from 'lit';
import type {
  JvScheduler,
  JvSchedulerEvent,
  JvSchedulerResource,
  JvSchedulerType,
} from '../components/scheduler/jv-scheduler.js';
import { addDays, todayIso, weekday } from '../utils/dates.js';
import type { ComponentStory } from './types.js';

const monday = addDays(todayIso(), -((weekday(todayIso()) + 6) % 7));
const at = (day: number, time = '') => addDays(monday, day) + (time && `T${time}`);
/** Días del mes actual. */
const on = (day: number) => `${todayIso().slice(0, 8)}${String(day).padStart(2, '0')}`;

// ---------- Reuniones ----------

const MEETINGS: JvSchedulerEvent[] = [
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

// ---------- Vacaciones de un equipo ----------

const LEAVE_TYPES: JvSchedulerType[] = [
  { id: 'vacaciones', label: 'Vacaciones', color: 'success', icon: 'palmtree' },
  { id: 'baja', label: 'Baja médica', color: 'danger', icon: 'heart-pulse' },
  { id: 'viaje', label: 'Viaje', color: 'info', icon: 'plane' },
  { id: 'festivo', label: 'Festivo', color: 'warning', icon: 'star' },
];

const PEOPLE: JvSchedulerResource[] = [
  { id: 'ana', title: 'Ana Ruiz', subtitle: 'Diseño', group: 'Producto' },
  { id: 'leo', title: 'Leo Vidal', subtitle: 'Producto', group: 'Producto' },
  { id: 'marta', title: 'Marta Gil', subtitle: 'Backend', group: 'Tecnología', details: [{ label: 'Días disponibles', value: '9 de 23' }] },
  { id: 'hugo', title: 'Hugo Sanz', subtitle: 'Frontend', group: 'Tecnología' },
  { id: 'eva', title: 'Eva Mora', subtitle: 'Datos', group: 'Tecnología' },
];

const LEAVES: JvSchedulerEvent[] = [
  { id: 'v1', title: '', type: 'vacaciones', resource: 'ana', start: on(3), end: on(9) },
  { id: 'v2', title: '', type: 'vacaciones', resource: 'marta', start: on(15), end: on(26) },
  { id: 'v3', title: '', type: 'baja', resource: 'leo', start: on(10), end: on(11) },
  { id: 'v4', title: 'Feria de Lisboa', type: 'viaje', resource: 'hugo', start: on(16), end: on(19) },
  { id: 'v5', title: '', type: 'vacaciones', resource: 'eva', start: on(22), end: on(28) },
  { id: 'f1', title: 'Fiesta local', type: 'festivo', start: on(8) },
];

// ---------- Horarios de servicios ----------

const SERVICE_TYPES: JvSchedulerType[] = [
  { id: 'horario', label: 'Horario', color: 'primary' },
  { id: 'guardia', label: 'Guardia', color: 'secondary', icon: 'phone' },
  { id: 'mantenimiento', label: 'Mantenimiento', color: 'warning', icon: 'wrench' },
  { id: 'cerrado', label: 'Cerrado', color: 'neutral', icon: 'lock' },
];

const SERVICES: JvSchedulerResource[] = [
  {
    id: 'soporte',
    title: 'Soporte',
    subtitle: 'Chat y teléfono',
    icon: 'headphones',
    color: 'primary',
    description: 'Atiende las incidencias de los clientes.',
    details: [
      { label: 'Responsable', value: 'Ana Ruiz' },
      { label: 'Respuesta', value: 'Menos de 30 min' },
      { label: 'Canales', value: 'Chat, teléfono' },
      { label: 'Fuera de horario', value: 'Guardia' },
    ],
  },
  {
    id: 'pagos',
    title: 'Pagos',
    subtitle: 'API · 24 horas',
    icon: 'credit-card',
    color: 'success',
    details: [
      { label: 'Entorno', value: 'Producción' },
      { label: 'Reintentos', value: '3' },
    ],
  },
  { id: 'almacen', title: 'Almacén', subtitle: 'Madrid', icon: 'warehouse', color: 'info', details: [{ label: 'Muelles', value: '4' }] },
  { id: 'copias', title: 'Copias de seguridad', subtitle: 'Automático', icon: 'database', color: 'neutral', details: [{ label: 'Se guardan', value: '30 días' }] },
];

const WEEKDAYS = [1, 2, 3, 4, 5];
const start = addDays(monday, -28);

const SCHEDULES: JvSchedulerEvent[] = [
  { id: 's1', title: '', type: 'horario', resource: 'soporte', start: `${start}T09:00`, end: `${start}T18:00`, repeat: { every: 'week', days: WEEKDAYS }, data: { plazas: 6, modo: 'presencial' } },
  { id: 's2', title: '', type: 'guardia', resource: 'soporte', start: `${start}T18:00`, end: `${start}T22:00`, repeat: { every: 'week', days: WEEKDAYS }, data: { plazas: 1, modo: 'remoto' } },
  { id: 's3', title: 'Servicio activo', type: 'horario', resource: 'pagos', start, repeat: { every: 'day' } },
  { id: 's4', title: 'Cambio de versión', type: 'mantenimiento', resource: 'pagos', start: at(2, '06:00'), end: at(2, '08:00'), data: { modo: 'remoto' } },
  { id: 's5', title: '', type: 'horario', resource: 'almacen', start: `${start}T07:00`, end: `${start}T15:00`, repeat: { every: 'week', days: [1, 2, 3, 4, 5, 6] } },
  { id: 's6', title: 'Inventario', type: 'cerrado', resource: 'almacen', start: at(4) },
  { id: 's7', title: 'Copia completa', type: 'mantenimiento', resource: 'copias', start: `${start}T07:00`, end: `${start}T09:00`, repeat: { every: 'day' } },
];

const SERVICE_FIELDS: JvScheduler['fields'] = [
  'repeat',
  { key: 'plazas', label: 'Personas necesarias', type: 'number' },
  { key: 'modo', label: 'Modo', type: 'select', options: [{ value: 'presencial', label: 'Presencial' }, { value: 'remoto', label: 'En remoto' }] },
  'description',
];

// ---------- Tipos de calendario ----------

interface Kind {
  id: string;
  label: string;
  icon: string;
  description: string;
  view: string;
  views: string[];
  events: JvSchedulerEvent[];
  types?: JvSchedulerType[];
  resources?: JvSchedulerResource[];
  fields?: JvScheduler['fields'];
  resourceLabel?: string;
  newLabel?: string;
  /** Datos del ejemplo en HTML. */
  code: string;
}

const PLAIN_VIEWS = ['month', 'week', 'workweek', 'day', 'agenda'];
const ROW_VIEWS = ['timeline-month', 'timeline-week', 'timeline-day', ...PLAIN_VIEWS];

const KINDS: Kind[] = [
  {
    id: 'reuniones',
    label: 'Reuniones',
    icon: 'calendar',
    description: 'Eventos con hora. Pulsa un hueco para crear uno; arrástralos para moverlos o alargarlos.',
    view: 'week',
    views: PLAIN_VIEWS,
    events: MEETINGS,
    code: `  calendario.events = [\n    { id: '1', title: 'Revisión', start: '${at(1, '10:30')}', end: '${at(1, '12:00')}', location: 'Sala Norte' },\n    { id: '2', title: 'Feria', start: '${at(2)}', end: '${at(4)}', color: 'danger' },\n  ];`,
  },
  {
    id: 'servicios',
    label: 'Horarios de servicios',
    icon: 'headphones',
    description: 'Una fila por servicio, con su horario y sus guardias. Pulsa su nombre para ver su configuración.',
    view: 'timeline-week',
    views: ROW_VIEWS,
    types: SERVICE_TYPES,
    resources: SERVICES,
    events: SCHEDULES,
    fields: SERVICE_FIELDS,
    resourceLabel: 'Servicio',
    newLabel: 'Añadir horario',
    code: `  calendario.types = [{ id: 'horario', label: 'Horario', color: 'primary' }];\n  calendario.resources = [\n    { id: 'soporte', title: 'Soporte', icon: 'headphones', details: [{ label: 'Responsable', value: 'Ana Ruiz' }] },\n  ];\n  calendario.fields = ['repeat', { key: 'plazas', label: 'Personas necesarias', type: 'number' }];\n  calendario.events = [\n    { id: '1', title: '', type: 'horario', resource: 'soporte', start: '${start}T09:00', end: '${start}T18:00',\n      repeat: { every: 'week', days: [1, 2, 3, 4, 5] }, data: { plazas: 6 } },\n  ];`,
  },
  {
    id: 'vacaciones',
    label: 'Vacaciones',
    icon: 'palmtree',
    description: 'Quién está fuera y cuándo, con una fila por persona. Arrastra una ausencia para moverla o alargarla.',
    view: 'timeline-month',
    views: ROW_VIEWS,
    types: LEAVE_TYPES,
    resources: PEOPLE,
    events: LEAVES,
    resourceLabel: 'Persona',
    newLabel: 'Añadir ausencia',
    code: `  calendario.types = [{ id: 'vacaciones', label: 'Vacaciones', color: 'success' }];\n  calendario.resources = [{ id: 'ana', title: 'Ana Ruiz', group: 'Producto' }];\n  calendario.events = [\n    { id: '1', title: '', type: 'vacaciones', resource: 'ana', start: '${on(3)}', end: '${on(9)}' },\n  ];`,
  },
];

const kindOf = (id: unknown) => KINDS.find((k) => k.id === id) ?? KINDS[0];

/** Un calendario, con los tipos que se pueden montar con él. */
export const SCHEDULER_STORIES: ComponentStory[] = [
  {
    id: 'scheduler',
    tag: 'jv-scheduler',
    title: 'Calendario',
    category: 'Feedback y Navegación',
    description: 'El mismo componente para reuniones, horarios de servicios o vacaciones. Elige un tipo para ver cómo se monta.',
    controls: [
      { key: 'view', label: 'View', type: 'select', options: (args) => kindOf(args.kind).views },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'editable', label: 'Editable', type: 'boolean' },
    ],
    defaultArgs: { kind: 'reuniones', view: 'week', size: 'md', editable: true },
    renderPreview: (args, updateArg, log) => {
      const kind = kindOf(args.kind);
      // Cada tipo guarda sus cambios por separado.
      const key = `events-${kind.id}`;
      const changed = (e: CustomEvent<{ events: JvSchedulerEvent[] }>) => {
        updateArg(key, e.detail.events);
        log(e.type, e.detail);
      };
      return html`<div style="display:grid;gap:1rem;width:100%;min-width:0;">
        <jv-tabs
          label="Tipo de calendario"
          .value=${kind.id}
          @jv-change=${(e: CustomEvent<{ value: string }>) => {
            if (e.target !== e.currentTarget) return;
            updateArg('kind', e.detail.value);
            updateArg('view', kindOf(e.detail.value).view);
          }}
        >
          ${KINDS.map((k) => html`<jv-tab slot="tab" name=${k.id}><jv-icon name=${k.icon} size="sm"></jv-icon>${k.label}</jv-tab>`)}
        </jv-tabs>
        <p style="margin:0;font-size:0.875rem;color:var(--jv-ink-muted);">${kind.description}</p>
        <jv-scheduler
          style="height:560px;min-width:0;"
          .view=${args.view as JvScheduler['view']}
          size=${args.size as string}
          .startHour=${kind.resources ? 6 : 0}
          .endHour=${kind.resources ? 22 : 24}
          .resourceLabel=${kind.resourceLabel ?? ''}
          .newLabel=${kind.newLabel ?? ''}
          ?editable=${Boolean(args.editable)}
          .types=${kind.types ?? []}
          .resources=${kind.resources ?? []}
          .fields=${kind.fields}
          .hiddenTypes=${[]}
          .events=${(args[key] ?? kind.events) as JvSchedulerEvent[]}
          @jv-range-change=${(e: CustomEvent<{ view: string }>) => {
            // También se cambia de vista desde el propio calendario.
            if (e.detail.view !== args.view) updateArg('view', e.detail.view);
            log('jv-range-change', e.detail);
          }}
          @jv-slot-click=${(e: CustomEvent) => log('jv-slot-click', e.detail)}
          @jv-event-click=${(e: CustomEvent) => log('jv-event-click', e.detail)}
          @jv-resource-click=${(e: CustomEvent) => log('jv-resource-click', e.detail)}
          @jv-types-change=${(e: CustomEvent) => log('jv-types-change', e.detail)}
          @jv-event-add=${changed}
          @jv-event-change=${changed}
          @jv-event-delete=${changed}
        ></jv-scheduler>
      </div>`;
    },
    renderVariants: () => html`
      <div style="display:flex;flex-wrap:wrap;gap:1.25rem;align-items:flex-start;width:100%;">
        <jv-scheduler view="month" size="sm" style="width:320px;height:340px;" .events=${MEETINGS}></jv-scheduler>
        <jv-scheduler view="agenda" size="sm" style="flex:1 1 320px;min-width:0;height:340px;" .events=${MEETINGS}></jv-scheduler>
      </div>
    `,
    getCode: (args, lang) => {
      const kind = kindOf(args.kind);
      const attrs = `view="${args.view}"${args.size === 'md' ? '' : ` size="${args.size}"`}${kind.resourceLabel ? ` resource-label="${kind.resourceLabel}" new-label="${kind.newLabel}"` : ''}${args.editable ? ' editable' : ''}`;
      const rows = kind.resources ? `[resources]="filas" [types]="tipos"${kind.fields ? ' [fields]="campos"' : ''} ` : '';
      return lang === 'angular'
        ? `<jv-scheduler ${attrs}\n  ${rows}[events]="eventos"\n  (jv-event-add)="crear($any($event).detail.event)"\n  (jv-event-change)="cambiar($any($event).detail.event)"\n  (jv-event-delete)="eliminar($any($event).detail.event)"></jv-scheduler>`
        : `<jv-scheduler id="calendario" ${attrs}></jv-scheduler>\n\n<script type="module">\n${kind.code}\n  calendario.addEventListener('jv-event-add', (e) => guardar(e.detail.event));\n</script>`;
    },
    props: [
      { name: 'events', type: 'JvSchedulerEvent[]', defaultVal: '[]', description: 'id, title, start, end, type, resource, repeat, color, location, description, readonly y data. Sin hora, duran todo el día.' },
      { name: 'view', type: 'month | week | workweek | day | agenda | timeline-month | timeline-week | timeline-day', defaultVal: 'week', description: 'Vista actual. Las timeline necesitan resources.' },
      { name: 'views', type: 'string[]', defaultVal: 'todas', description: 'Vistas que se pueden elegir (como atributo, separadas por comas).' },
      { name: 'date', type: 'string', defaultVal: 'hoy', description: 'Día de referencia (AAAA-MM-DD).' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Densidad y altura. La altura se puede cambiar con CSS.' },
      { name: 'editable', type: 'boolean', defaultVal: 'false', description: 'Crear, cambiar, mover y eliminar eventos.' },
      { name: 'start-hour / end-hour', type: 'number', defaultVal: '0 / 24', description: 'Horas visibles; se amplían si hay eventos fuera.' },
      { name: 'resources', type: 'JvSchedulerResource[]', defaultVal: '[]', description: 'Filas del cronograma: id, title, subtitle, group, icon o image, color, description y details (su configuración).' },
      { name: 'types', type: 'JvSchedulerType[]', defaultVal: '[]', description: 'Clases de evento: id, label, color e icon. Salen en la leyenda, que también los filtra.' },
      { name: 'fields', type: '(string | JvSchedulerField)[]', defaultVal: '—', description: 'Campos del formulario: repeat, location, description, color o los tuyos. Se guardan en event.data.' },
      { name: 'resource-label / new-label', type: 'string', defaultVal: "'Recurso' / 'Nuevo evento'", description: 'Cómo se llaman las filas y el botón de crear.' },
      { name: 'hidden-types', type: 'string[]', defaultVal: '[]', description: 'Tipos ocultos.' },
      { name: 'event.type / event.resource', type: 'string', defaultVal: '—', description: 'Clase y fila del evento. Sin fila, es de todos.' },
      { name: 'event.repeat', type: '{ every, interval, days, until, except }', defaultVal: '—', description: 'Repetición cada día, semana, mes o año.' },
    ],
    events: [
      { name: 'jv-event-add', detail: '{ event, events }', description: 'Al crear un evento. Cancelable.' },
      { name: 'jv-event-change', detail: '{ event, previous, events }', description: 'Al editar, mover o alargar. Cancelable.' },
      { name: 'jv-event-delete', detail: '{ event, events }', description: 'Al eliminar. Cancelable.' },
      { name: 'jv-event-click', detail: '{ event, date }', description: 'Al pulsar un evento. Cancelable. Si se repite, date es el día pulsado.' },
      { name: 'jv-slot-click', detail: '{ start, end, allDay, resource }', description: 'Al pulsar un hueco. Cancelable, para usar tu formulario.' },
      { name: 'jv-resource-click', detail: '{ resource }', description: 'Al pulsar una fila. Cancelable, para abrir tu propia pantalla.' },
      { name: 'jv-types-change', detail: '{ hidden: string[] }', description: 'Al filtrar por tipo.' },
      { name: 'jv-range-change', detail: '{ view, start, end }', description: 'Al cambiar los días visibles, y al empezar.' },
    ],
    slots: [{ name: 'actions', description: 'Botones de la cabecera.' }],
  },
];
