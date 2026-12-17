import { html, nothing } from 'lit';
import type { JvCarousel } from '../components/carousel/jv-carousel.js';
import type {
  JvSchedulerEvent,
  JvSchedulerField,
  JvSchedulerResource,
  JvSchedulerType,
} from '../components/scheduler/jv-scheduler.js';
import { addDays, todayIso, weekday } from '../utils/dates.js';
import type { ComponentStory } from './types.js';

const monday = addDays(todayIso(), -((weekday(todayIso()) + 6) % 7));
const at = (day: number, time = '') => addDays(monday, day) + (time && `T${time}`);
/** Días del mes actual. */
const on = (day: number) => `${todayIso().slice(0, 8)}${String(day).padStart(2, '0')}`;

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

const SERVICE_FIELDS: ('repeat' | 'description' | JvSchedulerField)[] = [
  'repeat',
  { key: 'plazas', label: 'Personas necesarias', type: 'number' },
  { key: 'modo', label: 'Modo', type: 'select', options: [{ value: 'presencial', label: 'Presencial' }, { value: 'remoto', label: 'En remoto' }] },
  'description',
];

const SHARED_PROPS = [
  { name: 'resources', type: 'JvSchedulerResource[]', defaultVal: '[]', description: 'Filas del cronograma: id, title, subtitle, group, icon o image, color, description y details (su configuración).' },
  { name: 'types', type: 'JvSchedulerType[]', defaultVal: '[]', description: 'Clases de evento: id, label, color e icon. Salen en la leyenda, que también los filtra.' },
  { name: 'fields', type: '(string | JvSchedulerField)[]', defaultVal: '—', description: 'Campos del formulario: repeat, location, description, color o los tuyos. Se guardan en event.data.' },
  { name: 'resource-label / new-label', type: 'string', defaultVal: "'Recurso' / 'Nuevo evento'", description: 'Cómo se llaman las filas y el botón de crear.' },
  { name: 'hidden-types', type: 'string[]', defaultVal: '[]', description: 'Tipos ocultos.' },
  { name: 'event.type / event.resource', type: 'string', defaultVal: '—', description: 'Clase y fila del evento. Sin fila, es de todos.' },
  { name: 'event.repeat', type: '{ every, interval, days, until, except }', defaultVal: '—', description: 'Repetición cada día, semana, mes o año.' },
];

const SHARED_EVENTS = [
  { name: 'jv-event-add / -change / -delete', detail: '{ event, events, previous }', description: 'Al crear, cambiar, mover o eliminar. Cancelables.' },
  { name: 'jv-resource-click', detail: '{ resource }', description: 'Al pulsar una fila. Cancelable, para abrir tu propia pantalla.' },
  { name: 'jv-types-change', detail: '{ hidden: string[] }', description: 'Al filtrar por tipo.' },
];

/** El calendario con filas, tipos y campos propios. */
function story(options: {
  id: string;
  title: string;
  description: string;
  view: string;
  types: JvSchedulerType[];
  resources: JvSchedulerResource[];
  events: JvSchedulerEvent[];
  fields?: typeof SERVICE_FIELDS;
  resourceLabel: string;
  newLabel: string;
  code: string;
}): ComponentStory {
  return {
    id: options.id,
    tag: 'jv-scheduler',
    title: options.title,
    category: 'Feedback y Navegación',
    description: options.description,
    controls: [
      { key: 'view', label: 'View', type: 'select', options: ['timeline-month', 'timeline-week', 'timeline-day', 'month', 'week', 'agenda'] },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'editable', label: 'Editable', type: 'boolean' },
    ],
    defaultArgs: { view: options.view, size: 'md', editable: true, events: options.events },
    renderPreview: (args, updateArg, log) => {
      const changed = (e: CustomEvent<{ events: JvSchedulerEvent[] }>) => {
        updateArg('events', e.detail.events);
        log(e.type, e.detail);
      };
      return html`<jv-scheduler
        style="width:100%;height:560px;"
        view=${args.view as string}
        size=${args.size as string}
        start-hour="6"
        end-hour="22"
        resource-label=${options.resourceLabel}
        new-label=${options.newLabel}
        ?editable=${Boolean(args.editable)}
        .types=${options.types}
        .resources=${options.resources}
        .fields=${options.fields}
        .events=${args.events as JvSchedulerEvent[]}
        @jv-range-change=${(e: CustomEvent<{ view: string }>) => {
          if (e.detail.view !== args.view) updateArg('view', e.detail.view);
        }}
        @jv-resource-click=${(e: CustomEvent) => log('jv-resource-click', e.detail)}
        @jv-types-change=${(e: CustomEvent) => log('jv-types-change', e.detail)}
        @jv-event-add=${changed}
        @jv-event-change=${changed}
        @jv-event-delete=${changed}
      ></jv-scheduler>`;
    },
    getCode: (args, lang) => {
      const attrs = `view="${args.view}" resource-label="${options.resourceLabel}"${args.editable ? ' editable' : ''}`;
      return lang === 'angular'
        ? `<jv-scheduler ${attrs}\n  [resources]="filas" [types]="tipos" [events]="eventos"${options.fields ? ' [fields]="campos"' : ''}\n  (jv-event-add)="crear($any($event).detail.event)"\n  (jv-event-change)="guardar($any($event).detail.event)"></jv-scheduler>`
        : `<jv-scheduler id="calendario" ${attrs}></jv-scheduler>\n\n<script type="module">\n${options.code}\n</script>`;
    },
    props: SHARED_PROPS,
    events: SHARED_EVENTS,
    slots: [{ name: 'actions', description: 'Botones de la cabecera.' }],
  };
}

export const SCHEDULE_STORIES: ComponentStory[] = [
  story({
    id: 'scheduler-services',
    title: 'Horarios de servicios',
    description: 'Una fila por servicio, con su horario, sus guardias y su configuración al pulsar el nombre.',
    view: 'timeline-week',
    types: SERVICE_TYPES,
    resources: SERVICES,
    events: SCHEDULES,
    fields: SERVICE_FIELDS,
    resourceLabel: 'Servicio',
    newLabel: 'Añadir horario',
    code: `  calendario.types = [{ id: 'horario', label: 'Horario', color: 'primary' }];\n  calendario.resources = [\n    { id: 'soporte', title: 'Soporte', icon: 'headphones', details: [{ label: 'Responsable', value: 'Ana Ruiz' }] },\n  ];\n  calendario.fields = ['repeat', { key: 'plazas', label: 'Personas necesarias', type: 'number' }];\n  calendario.events = [\n    { id: '1', title: '', type: 'horario', resource: 'soporte', start: '${start}T09:00', end: '${start}T18:00',\n      repeat: { every: 'week', days: [1, 2, 3, 4, 5] }, data: { plazas: 6 } },\n  ];`,
  }),
  story({
    id: 'scheduler-team',
    title: 'Vacaciones y ausencias',
    description: 'Quién está fuera y cuándo, con una fila por persona. Arrastra una ausencia para moverla o alargarla.',
    view: 'timeline-month',
    types: LEAVE_TYPES,
    resources: PEOPLE,
    events: LEAVES,
    resourceLabel: 'Persona',
    newLabel: 'Añadir ausencia',
    code: `  calendario.types = [{ id: 'vacaciones', label: 'Vacaciones', color: 'success' }];\n  calendario.resources = [{ id: 'ana', title: 'Ana Ruiz', group: 'Producto' }];\n  calendario.events = [\n    { id: '1', title: '', type: 'vacaciones', resource: 'ana', start: '${on(3)}', end: '${on(9)}' },\n  ];`,
  }),
];

// ---------- Carrusel ----------

/** Imágenes de ejemplo dibujadas aquí mismo, para no depender de otra web. */
export const picture = (from: string, to: string, shape = 0): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="${600 - shape * 130}" cy="130" r="58" fill="#fff" opacity=".75"/><path d="M0 ${330 - shape * 12} 190 ${190 + shape * 20} 380 350 560 ${230 - shape * 10} 800 ${360 - shape * 15}V450H0z" fill="#0f172a" opacity=".28"/><path d="M0 400 260 300 480 410 690 320 800 380V450H0z" fill="#0f172a" opacity=".35"/></svg>`
  )}`;

const PICTURES = [
  { src: picture('#fbbf24', '#db2777'), alt: 'Montañas al atardecer', name: 'Sierra Norte' },
  { src: picture('#38bdf8', '#4338ca', 1), alt: 'Montañas de día', name: 'Valle Alto' },
  { src: picture('#34d399', '#0f766e', 2), alt: 'Montañas verdes', name: 'Bosque Viejo' },
  { src: picture('#a78bfa', '#1e3a8a', 3), alt: 'Montañas de noche', name: 'Laguna Azul' },
  { src: picture('#fb923c', '#7c2d12', 1), alt: 'Montañas rojizas', name: 'Cerro Rojo' },
];

export const CAROUSEL_STORIES: ComponentStory[] = [
  {
    id: 'carousel',
    tag: 'jv-carousel',
    title: 'Carrusel',
    category: 'Layout y Superficies',
    description: 'Imágenes, tarjetas o cualquier contenido en fila. Se pasa con el dedo, las flechas o los puntos.',
    controls: [
      { key: 'content', label: 'Contenido', type: 'select', options: ['imágenes', 'tarjetas'] },
      { key: 'perView', label: 'Per view', type: 'select', options: ['1', '2', '3'] },
      { key: 'controls', label: 'Controls', type: 'select', options: ['auto', 'overlay', 'outside', 'none'] },
      { key: 'loop', label: 'Loop', type: 'boolean' },
      { key: 'autoplay', label: 'Autoplay (5 s)', type: 'boolean' },
    ],
    defaultArgs: { content: 'imágenes', perView: '1', controls: 'auto', loop: false, autoplay: false },
    renderPreview: (args, _updateArg, log) => {
      const cards = args.content === 'tarjetas';
      return html`<jv-carousel
        style="width:100%;max-width:${cards || args.perView !== '1' ? '860px' : '620px'};border-radius:12px;"
        label="Rutas"
        ratio=${cards ? '' : '16/9'}
        .perView=${Number(args.perView)}
        controls=${args.controls as JvCarousel['controls']}
        ?loop=${Boolean(args.loop)}
        .autoplay=${args.autoplay ? 5 : 0}
        @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
      >
        ${PICTURES.map((p) =>
          cards
            ? html`<jv-card title=${p.name} image=${p.src} image-alt=${p.alt} variant="outline">Ruta circular de media jornada.</jv-card>`
            : html`<img src=${p.src} alt=${p.alt} />`
        )}
      </jv-carousel>`;
    },
    renderVariants: () => html`
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1.25rem;width:100%;">
        <jv-card title="Varias fotos en una tarjeta" subtitle="jv-carousel en el slot media">
          <jv-carousel slot="media" ratio="16/9" label="Fotos">
            ${PICTURES.slice(0, 3).map((p) => html`<img src=${p.src} alt=${p.alt} />`)}
          </jv-carousel>
          La tarjeta sigue siendo una tarjeta normal.
        </jv-card>
        <jv-card title="Imagen a un lado" image=${PICTURES[1].src} image-position="start" interactive>
          Con image-position="start", la imagen ocupa todo el alto.
        </jv-card>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = `${args.perView === '1' ? '' : ` per-view="${args.perView}"`}${args.controls === 'auto' ? '' : ` controls="${args.controls}"`}${args.loop ? ' loop' : ''}${args.autoplay ? ' autoplay="5"' : ''}`;
      const angular = lang === 'angular';
      return args.content === 'tarjetas'
        ? `<jv-carousel label="Rutas"${attrs}>\n  ${angular ? '@for (ruta of rutas; track ruta.id) {\n    <jv-card [title]="ruta.nombre" [image]="ruta.foto"></jv-card>\n  }' : '<jv-card title="Sierra Norte" image="norte.jpg"></jv-card>\n  <jv-card title="Valle Alto" image="valle.jpg"></jv-card>'}\n</jv-carousel>`
        : `<jv-carousel label="Fotos" ratio="16/9"${attrs}>\n  ${angular ? '@for (foto of fotos; track foto.url) {\n    <img [src]="foto.url" [alt]="foto.texto" />\n  }' : '<img src="1.jpg" alt="Entrada" />\n  <img src="2.jpg" alt="Terraza" />'}\n</jv-carousel>`;
    },
    props: [
      { name: 'per-view', type: 'number', defaultVal: '1', description: 'Cuántas se ven a la vez, como máximo.' },
      { name: 'min-width', type: 'number', defaultVal: '220', description: 'Ancho mínimo de cada una: si no caben, se ven menos.' },
      { name: 'gap', type: 'number', defaultVal: '16', description: 'Separación en píxeles.' },
      { name: 'ratio', type: 'string', defaultVal: "''", description: 'Proporción, como 16/9. Vacía, la altura del contenido.' },
      { name: 'controls', type: 'auto | overlay | outside | none', defaultVal: 'auto', description: 'Flechas y puntos: encima, debajo o sin ellos. Con auto, encima de las imágenes y debajo de lo demás.' },
      { name: 'loop', type: 'boolean', defaultVal: 'false', description: 'De la última pasa a la primera.' },
      { name: 'autoplay', type: 'number', defaultVal: '0', description: 'Segundos entre una y otra. Incluye botón de pausa.' },
      { name: 'index', type: 'number', defaultVal: '0', description: 'Posición actual. También next(), previous() y goTo(i).' },
    ],
    events: [{ name: 'jv-change', detail: '{ index: number }', description: 'Al cambiar de posición.' }],
    slots: [{ name: '(default)', description: 'Cada hijo es una diapositiva.' }],
  },
];

/** Para la ficha de `jv-card`. */
export const CARD_IMAGE = (on: unknown) => (on ? PICTURES[0].src : nothing);
