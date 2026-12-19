import { html } from 'lit';
import type { JvCommand, JvCommandItem } from '../components/command/jv-command.js';
import type { JvKanbanCard, JvKanbanColumn } from '../components/kanban/jv-kanban.js';
import type { JvOrgNode } from '../components/org-chart/jv-org-chart.js';
import type { JvRelationColumn, JvRelationLink, JvRelationNode } from '../components/relation-map/jv-relation-map.js';
import type { JvPopover } from '../components/popover/jv-popover.js';
import type { JvTreeItem } from '../components/tree/jv-tree.js';
import { addDays, todayIso } from '../utils/dates.js';
import type { ComponentStory } from './types.js';

const attr = (name: string, value: unknown) => (value ? ` ${name}="${value}"` : '');
const flag = (name: string, value: unknown) => (value ? ` ${name}` : '');
const box = (content: unknown, width = '360px') => html`<div style="width:100%;max-width:${width};">${content}</div>`;

const FIELD_PROPS = [
  { name: 'label / hint / error', type: 'string', defaultVal: "''", description: 'Etiqueta, ayuda y error del campo.' },
  { name: 'name / required / disabled', type: 'string / boolean', defaultVal: '—', description: 'Integración con el formulario.' },
];

const PEOPLE: JvOrgNode[] = [
  {
    id: 'ceo', name: 'Lucía Ortega', title: 'Dirección general', color: 'primary',
    children: [
      {
        id: 'cto', name: 'Marcos Peña', title: 'Tecnología',
        children: [
          { id: 'front', name: 'Ana Ruiz', title: 'Front-end' },
          { id: 'back', name: 'Leo Vidal', title: 'Back-end' },
          { id: 'qa', name: 'Sara Méndez', title: 'Calidad' },
        ],
      },
      {
        id: 'cfo', name: 'Elena Soto', title: 'Finanzas',
        children: [
          { id: 'cont', name: 'Pablo Ríos', title: 'Contabilidad' },
          { id: 'comp', name: 'Irene Gil', title: 'Compras' },
        ],
      },
      {
        id: 'coo', name: 'Jorge Lara', title: 'Operaciones',
        children: [
          { id: 'log', name: 'Nora Vega', title: 'Logística' },
          { id: 'at', name: 'Raúl Cano', title: 'Atención al cliente' },
        ],
      },
    ],
  },
];

const UNITS: JvOrgNode[] = [
  {
    id: 'sede', name: 'Sede central', title: 'Madrid', icon: 'building-2', badge: 240, color: 'primary',
    description: 'Dirección, servicios comunes y el área técnica.',
    children: [
      {
        id: 'prod', name: 'Producto', icon: 'layers', badge: 64, color: 'info',
        description: 'Diseño, desarrollo y calidad de la plataforma.',
        children: [
          { id: 'diseno', name: 'Diseño', badge: 9 },
          { id: 'plataforma', name: 'Plataforma', badge: 31 },
          { id: 'datos', name: 'Datos', badge: 12 },
        ],
      },
      {
        id: 'com', name: 'Comercial', icon: 'briefcase', badge: 48, color: 'success',
        description: 'Ventas, preventa y cuentas clave.',
        children: [
          { id: 'norte', name: 'Zona norte', badge: 18 },
          { id: 'sur', name: 'Zona sur', badge: 22 },
        ],
      },
      {
        id: 'sop', name: 'Soporte', icon: 'life-buoy', badge: 35, color: 'warning',
        description: 'Atención a clientes en tres turnos.',
      },
    ],
  },
];

const SERVICES: JvOrgNode[] = [
  {
    id: 'gw', name: 'API Gateway', data: { status: 'ok', latency: 42 },
    children: [
      { id: 'auth', name: 'Autenticación', data: { status: 'ok', latency: 18 } },
      {
        id: 'orders', name: 'Pedidos', data: { status: 'warn', latency: 310 },
        children: [
          { id: 'pay', name: 'Pagos', data: { status: 'ok', latency: 95 } },
          { id: 'stock', name: 'Inventario', data: { status: 'down', latency: 0 } },
        ],
      },
      { id: 'search', name: 'Búsqueda', data: { status: 'ok', latency: 64 } },
    ],
  },
];

const SERVICE_STATUS: Record<string, [string, string]> = {
  ok: ['success', 'En marcha'],
  warn: ['warning', 'Lento'],
  down: ['danger', 'Caído'],
};

const renderService = (node: JvOrgNode) => {
  const { status, latency } = node.data as { status: string; latency: number };
  const [variant, text] = SERVICE_STATUS[status];
  return html`<div style="display:grid;gap:.375rem;padding:.625rem .75rem;">
    <strong style="font-size:.875rem;">${node.name}</strong>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;">
      <jv-badge variant=${variant}>${text}</jv-badge>
      <span style="font-size:.75rem;color:var(--jv-ink-muted);">${latency ? `${latency} ms` : '—'}</span>
    </div>
  </div>`;
};

const ORG_DATA: Record<string, JvOrgNode[]> = { Personas: PEOPLE, Departamentos: UNITS, 'Contenido propio': SERVICES };

const REL_COLUMNS: JvRelationColumn[] = [
  { id: 'sedes', title: 'Sedes' },
  { id: 'plataformas', title: 'Plataformas' },
  { id: 'servicios', title: 'Servicios' },
];

const REL_NODES: JvRelationNode[] = [
  { id: 'mad', column: 'sedes', name: 'Madrid', title: 'Sede central', icon: 'building-2', badge: 240 },
  { id: 'bcn', column: 'sedes', name: 'Barcelona', title: 'Oficina', icon: 'building-2', badge: 85 },
  { id: 'svq', column: 'sedes', name: 'Sevilla', title: 'Oficina', icon: 'building-2', badge: 40 },
  { id: 'aws', column: 'plataformas', name: 'AWS', title: 'eu-west-1', icon: 'cloud', color: 'warning' },
  { id: 'azure', column: 'plataformas', name: 'Azure', title: 'West Europe', icon: 'cloud', color: 'info' },
  { id: 'cpd', column: 'plataformas', name: 'CPD propio', title: 'Madrid', icon: 'server', color: 'neutral' },
  { id: 'crm', column: 'servicios', name: 'CRM', title: 'Ventas y clientes' },
  { id: 'erp', column: 'servicios', name: 'ERP', title: 'Finanzas y compras' },
  { id: 'web', column: 'servicios', name: 'Web pública', title: 'Marketing' },
  { id: 'bi', column: 'servicios', name: 'Analítica', title: 'Informes y datos' },
  { id: 'mail', column: 'servicios', name: 'Correo', title: 'Toda la empresa' },
];

const REL_LINKS: JvRelationLink[] = [
  { from: 'mad', to: 'aws' },
  { from: 'mad', to: 'cpd' },
  { from: 'mad', to: 'azure' },
  { from: 'bcn', to: 'aws' },
  { from: 'bcn', to: 'azure' },
  { from: 'svq', to: 'azure' },
  { from: 'aws', to: 'crm' },
  { from: 'aws', to: 'web' },
  { from: 'aws', to: 'bi' },
  { from: 'azure', to: 'mail' },
  { from: 'azure', to: 'bi', dashed: true, label: 'réplica' },
  { from: 'cpd', to: 'erp' },
  { from: 'cpd', to: 'crm', dashed: true, label: 'respaldo' },
];

/** Fijos: un array nuevo en cada render devolvería los tiradores a su sitio. */
const RANGE = { amount: [1000, 3500], percent: [0.2, 0.7] };

const COLUMNS: JvKanbanColumn[] = [
  { id: 'todo', title: 'Pendiente' },
  { id: 'doing', title: 'En curso', color: 'primary', limit: 2 },
  { id: 'done', title: 'Hecho', color: 'success' },
];

const CARDS: JvKanbanCard[] = [
  { id: '1', column: 'todo', title: 'Preparar la demo', description: 'Con los datos de prueba del cliente.', tags: ['Ventas'], assignee: 'Ana Ruiz', meta: '20 dic' },
  { id: '2', column: 'todo', title: 'Revisar las tarifas', tags: ['Finanzas', 'Urgente'], assignee: 'Leo Vidal' },
  { id: '3', column: 'doing', title: 'Migrar la base de datos', tags: ['Técnico'], assignee: 'Marta Gil', meta: '3 de 5' },
  { id: '4', column: 'doing', title: 'Textos de la web', assignee: 'Ana Ruiz' },
  { id: '5', column: 'done', title: 'Contrato firmado', tags: ['Ventas'], locked: true },
];

const TREE: JvTreeItem[] = [
  {
    id: 'clientes',
    label: 'Clientes',
    children: [
      { id: 'clientes.ver', label: 'Ver' },
      { id: 'clientes.editar', label: 'Crear y editar' },
      { id: 'clientes.eliminar', label: 'Eliminar' },
    ],
  },
  {
    id: 'facturas',
    label: 'Facturación',
    children: [
      { id: 'facturas.ver', label: 'Ver facturas' },
      { id: 'facturas.emitir', label: 'Emitir' },
      { id: 'informes', label: 'Informes', children: [{ id: 'informes.ver', label: 'Ver' }, { id: 'informes.exportar', label: 'Exportar' }] },
    ],
  },
  { id: 'ajustes', label: 'Ajustes de la cuenta', disabled: true },
];

const COMMANDS: JvCommandItem[] = [
  { id: 'inicio', label: 'Ir a inicio', icon: 'menu', group: 'Pantallas' },
  { id: 'calendario', label: 'Ir al calendario', icon: 'calendar', group: 'Pantallas', keywords: ['reuniones', 'agenda'] },
  { id: 'nuevo', label: 'Crear un evento', icon: 'plus', group: 'Acciones', shortcut: 'Ctrl+N' },
  { id: 'subir', label: 'Subir un archivo', icon: 'upload', group: 'Acciones', description: 'PDF o imágenes' },
  { id: 'cerrar', label: 'Cerrar el trimestre', icon: 'check', group: 'Acciones', disabled: true },
];

/** Campos que completan los formularios: hora, deslizador y valoración. */
const FIELDS: ComponentStory[] = [
  {
    id: 'time-picker',
    tag: 'jv-time-picker',
    title: 'Selector de hora',
    category: 'Formularios',
    description: 'Una hora: se escribe («930», «9:30 pm») o se elige en la lista.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'step', label: 'Minutos entre horas', type: 'select', options: ['5', '15', '30', '60'] },
      { key: 'limits', label: 'De 8:00 a 20:00', type: 'boolean' },
      { key: 'clearable', label: 'Clearable', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Hora de la cita', step: '15', limits: false, clearable: true, disabled: false },
    renderPreview: (args, _updateArg, log) =>
      box(
        html`<jv-time-picker
          label=${args.label as string}
          value="09:30"
          .step=${Number(args.step)}
          .min=${args.limits ? '08:00' : ''}
          .max=${args.limits ? '20:00' : ''}
          ?clearable=${Boolean(args.clearable)}
          ?disabled=${Boolean(args.disabled)}
          @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
        ></jv-time-picker>`,
        '240px'
      ),
    getCode: (args, lang) =>
      `<jv-time-picker label="${args.label}"${args.step === '15' ? '' : attr('step', args.step)}${args.limits ? ' min="08:00" max="20:00"' : ''}${flag('clearable', args.clearable)}${
        lang === 'angular' ? ' [value]="hora" (jv-change)="hora = $any($event).detail.value"' : ' value="09:30"'
      }></jv-time-picker>`,
    props: [
      { name: 'value', type: 'string', defaultVal: "''", description: 'HH:mm, de 24 horas y sin zona horaria.' },
      { name: 'min / max', type: 'string', defaultVal: "''", description: 'Primera y última hora permitidas.' },
      { name: 'step', type: 'number', defaultVal: '15', description: 'Minutos entre las horas de la lista.' },
      { name: 'clearable / readonly / size / placeholder', type: 'boolean / string', defaultVal: '—', description: 'Aspecto y comportamiento.' },
      ...FIELD_PROPS,
    ],
    events: [{ name: 'jv-change', detail: '{ value: string }', description: 'Al elegir o terminar de escribir.' }],
    slots: [],
  },
  {
    id: 'slider',
    tag: 'jv-slider',
    title: 'Deslizador',
    category: 'Formularios',
    description: 'Un número o un intervalo, para filtros y valores aproximados.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'range', label: 'Range', type: 'boolean' },
      { key: 'format', label: 'Format', type: 'select', options: ['number', 'currency', 'percent'] },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Presupuesto', range: true, format: 'currency', disabled: false },
    renderPreview: (args, _updateArg, log) => {
      const top = args.format === 'percent' ? 1 : 5000;
      return box(html`<jv-slider
        label=${args.label as string}
        .range=${Boolean(args.range)}
        .format=${args.format as 'number'}
        .max=${top}
        .step=${top / 100}
        .value=${top * 0.4}
        .values=${args.format === 'percent' ? RANGE.percent : RANGE.amount}
        ?disabled=${Boolean(args.disabled)}
        @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
      ></jv-slider>`);
    },
    getCode: (args, lang) =>
      `<jv-slider label="${args.label}"${flag('range', args.range)}${args.format === 'number' ? '' : attr('format', args.format)}${args.format === 'percent' ? '' : ' max="5000" step="50"'}${
        lang === 'angular'
          ? args.range
            ? ' [values]="rango" (jv-change)="rango = $any($event).detail.values"'
            : ' [value]="valor" (jv-change)="valor = $any($event).detail.value"'
          : args.range
            ? args.format === 'percent' ? ' values="0.2,0.7"' : ' values="1000,3500"'
            : args.format === 'percent' ? ' value="0.4"' : ' value="2000"'
      }></jv-slider>`,
    props: [
      { name: 'value', type: 'number', defaultVal: '0', description: 'Valor, con un solo tirador.' },
      { name: 'range / values', type: 'boolean / number[]', defaultVal: 'false / []', description: 'Intervalo: menor y mayor.' },
      { name: 'min / max / step', type: 'number', defaultVal: '0 / 100 / 1', description: 'En porcentajes, de 0 a 1 y de 0.01 en 0.01.' },
      { name: 'format / currency', type: 'string', defaultVal: "'number' / 'EUR'", description: 'Cómo se escribe el valor.' },
      { name: 'show-value', type: 'boolean', defaultVal: 'true', description: 'Muestra el valor junto a la etiqueta.' },
      ...FIELD_PROPS,
    ],
    events: [
      { name: 'jv-input', detail: '{ value, values }', description: 'Mientras se mueve.' },
      { name: 'jv-change', detail: '{ value, values }', description: 'Al soltarlo.' },
    ],
    slots: [],
  },
  {
    id: 'rating',
    tag: 'jv-rating',
    title: 'Valoración',
    category: 'Formularios',
    description: 'Estrellas para valorar o, en solo lectura, para mostrar una media.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'half', label: 'Half', type: 'boolean' },
      { key: 'readonly', label: 'Readonly', type: 'boolean' },
      { key: 'showValue', label: 'Show value', type: 'boolean' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
    ],
    defaultArgs: { label: 'Servicio', half: false, readonly: false, showValue: true, size: 'md' },
    renderPreview: (args, _updateArg, log) => html`<jv-rating
      label=${args.label as string}
      .value=${args.readonly ? 4.3 : 4}
      size=${args.size as string}
      ?half=${Boolean(args.half)}
      ?readonly=${Boolean(args.readonly)}
      ?show-value=${Boolean(args.showValue)}
      @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
    ></jv-rating>`,
    getCode: (args, lang) =>
      `<jv-rating label="${args.label}"${args.size === 'md' ? '' : attr('size', args.size)}${flag('half', args.half)}${flag('readonly', args.readonly)}${flag('show-value', args.showValue)}${
        lang === 'angular' ? ' [value]="nota" (jv-change)="nota = $any($event).detail.value"' : ` value="${args.readonly ? 4.3 : 4}"`
      }></jv-rating>`,
    props: [
      { name: 'value', type: 'number | null', defaultVal: 'null', description: 'Estrellas elegidas. En solo lectura admite decimales.' },
      { name: 'max', type: 'number', defaultVal: '5', description: 'Número de estrellas.' },
      { name: 'half / readonly / show-value', type: 'boolean', defaultVal: 'false', description: 'Medias estrellas, solo lectura y cifra al lado.' },
      ...FIELD_PROPS,
    ],
    events: [{ name: 'jv-change', detail: '{ value: number | null }', description: 'Al valorar. null si se quita.' }],
    slots: [],
  },
];

/** Fichas, historial, tablero, árbol, panel flotante y buscador. */
const REST: ComponentStory[] = [
  {
    id: 'descriptions',
    tag: 'jv-descriptions',
    title: 'Ficha de datos',
    category: 'Layout y Superficies',
    description: 'Pares de etiqueta y valor para las pantallas de detalle.',
    controls: [
      { key: 'columns', label: 'Columns', type: 'select', options: ['1', '2', '3', '4'] },
      { key: 'layout', label: 'Layout', type: 'select', options: ['vertical', 'horizontal'] },
      { key: 'divided', label: 'Divided', type: 'boolean' },
    ],
    defaultArgs: { columns: '3', layout: 'vertical', divided: false },
    renderPreview: (args) => html`<jv-card title="Iberia Tech S.L." style="width:100%;">
      <jv-descriptions .columns=${Number(args.columns)} layout=${args.layout as string} ?divided=${Boolean(args.divided)}>
        <jv-description label="NIF">B12345678</jv-description>
        <jv-description label="Estado"><jv-badge variant="success">Activo</jv-badge></jv-description>
        <jv-description label="Alta" icon="calendar">12/03/2024</jv-description>
        <jv-description label="Ciudad" icon="map-pin">Madrid</jv-description>
        <jv-description label="Teléfono"></jv-description>
        <jv-description label="Notas" full>Prefiere que le llamen por la mañana. Paga a 30 días.</jv-description>
      </jv-descriptions>
    </jv-card>`,
    getCode: (args) =>
      `<jv-descriptions columns="${args.columns}"${args.layout === 'vertical' ? '' : attr('layout', args.layout)}${flag('divided', args.divided)}>\n  <jv-description label="NIF">B12345678</jv-description>\n  <jv-description label="Estado"><jv-badge variant="success">Activo</jv-badge></jv-description>\n  <jv-description label="Notas" full>Prefiere que le llamen por la mañana.</jv-description>\n</jv-descriptions>`,
    props: [
      { name: 'columns', type: 'number', defaultVal: '2', description: 'Columnas como máximo; se reducen si no caben.' },
      { name: 'layout', type: 'vertical | horizontal', defaultVal: 'vertical', description: 'Etiqueta encima o a la izquierda.' },
      { name: 'divided', type: 'boolean', defaultVal: 'false', description: 'Líneas entre los datos.' },
      { name: 'jv-description: label / icon / full', type: 'string / boolean', defaultVal: '—', description: 'Etiqueta, icono y ocupar toda la fila.' },
    ],
    events: [],
    slots: [{ name: '(default)', description: 'Los jv-description. En cada uno, su valor; vacío se muestra «—».' }],
  },
  {
    id: 'timeline',
    tag: 'jv-timeline',
    title: 'Línea de tiempo',
    category: 'Feedback y Navegación',
    description: 'Historial de actividad, con fechas relativas que se actualizan solas.',
    controls: [],
    defaultArgs: {},
    renderPreview: () =>
      box(
        html`<jv-timeline>
          <jv-timeline-item title="Factura pagada" date=${new Date(Date.now() - 5 * 60_000).toISOString()} icon="check" tone="success"></jv-timeline-item>
          <jv-timeline-item title="Ana Ruiz añadió un comentario" date=${new Date(Date.now() - 3 * 3_600_000).toISOString()}>
            <jv-avatar slot="marker" size="sm" shape="circle" name="Ana Ruiz"></jv-avatar>
            «El cliente confirma que paga esta semana.»
          </jv-timeline-item>
          <jv-timeline-item title="Pago rechazado" date=${addDays(todayIso(), -2)} icon="triangle-alert" tone="danger">El banco devolvió el recibo.</jv-timeline-item>
          <jv-timeline-item title="Factura creada" date=${addDays(todayIso(), -20)} tone="primary"></jv-timeline-item>
        </jv-timeline>`,
        '460px'
      ),
    getCode: () =>
      `<jv-timeline>\n  <jv-timeline-item title="Factura pagada" date="2026-12-17T10:30" icon="check" tone="success"></jv-timeline-item>\n  <jv-timeline-item title="Ana añadió un comentario" date="2026-12-16">\n    <jv-avatar slot="marker" size="sm" shape="circle" name="Ana Ruiz"></jv-avatar>\n    El cliente confirma el pago.\n  </jv-timeline-item>\n</jv-timeline>`,
    props: [
      { name: 'jv-timeline-item: title', type: 'string', defaultVal: "''", description: 'Qué ha pasado.' },
      { name: 'jv-timeline-item: date', type: 'string', defaultVal: "''", description: 'Fecha ISO, que se lee «hace 2 horas», o cualquier texto.' },
      { name: 'jv-timeline-item: icon / tone', type: 'string', defaultVal: "'' / neutral", description: 'Icono y color del punto.' },
    ],
    events: [],
    slots: [
      { name: '(default)', description: 'En cada entrada, el detalle.' },
      { name: 'marker', description: 'En cada entrada, lo que sustituye al punto.' },
    ],
  },
  {
    id: 'kanban',
    tag: 'jv-kanban',
    title: 'Tablero',
    category: 'Feedback y Navegación',
    description: 'Columnas con tarjetas que se arrastran con ratón o dedo, o se mueven con el teclado.',
    controls: [
      { key: 'addable', label: 'Addable', type: 'boolean' },
      { key: 'readonly', label: 'Readonly', type: 'boolean' },
    ],
    defaultArgs: { addable: true, readonly: false, cards: CARDS },
    renderPreview: (args, updateArg, log) => html`<jv-kanban
      style="width:100%;height:460px;"
      .columns=${COLUMNS}
      .cards=${args.cards as JvKanbanCard[]}
      ?addable=${Boolean(args.addable)}
      ?readonly=${Boolean(args.readonly)}
      @jv-card-move=${(e: CustomEvent<{ cards: JvKanbanCard[] }>) => {
        updateArg('cards', e.detail.cards);
        log('jv-card-move', e.detail);
      }}
      @jv-card-click=${(e: CustomEvent) => log('jv-card-click', e.detail)}
      @jv-card-add=${(e: CustomEvent<{ column: string }>) => {
        const card = { id: String(Date.now()), column: e.detail.column, title: 'Tarjeta nueva' };
        updateArg('cards', [...(args.cards as JvKanbanCard[]), card]);
        log('jv-card-add', e.detail);
      }}
    ></jv-kanban>`,
    getCode: (args, lang) => {
      const attrs = `${flag('addable', args.addable)}${flag('readonly', args.readonly)}`;
      return lang === 'angular'
        ? `<jv-kanban${attrs} [columns]="columnas" [cards]="tarjetas"\n  (jv-card-move)="mover($any($event).detail)"></jv-kanban>`
        : `<jv-kanban id="tablero"${attrs}></jv-kanban>\n\n<script type="module">\n  tablero.columns = [{ id: 'todo', title: 'Pendiente' }, { id: 'done', title: 'Hecho', color: 'success' }];\n  tablero.cards = [{ id: '1', column: 'todo', title: 'Preparar la demo', assignee: 'Ana Ruiz' }];\n  tablero.addEventListener('jv-card-move', (e) => guardar(e.detail));\n</script>`;
    },
    props: [
      { name: 'columns', type: 'JvKanbanColumn[]', defaultVal: '[]', description: 'id, title, color y limit (avisa si se supera).' },
      { name: 'cards', type: 'JvKanbanCard[]', defaultVal: '[]', description: 'id, column, title, description, tags, assignee, meta, locked y data.' },
      { name: 'renderCard', type: '(card) => contenido', defaultVal: '—', description: 'Contenido propio de cada tarjeta.' },
      { name: 'addable / readonly', type: 'boolean', defaultVal: 'false', description: 'Botón «Añadir» y sin movimientos.' },
    ],
    events: [
      { name: 'jv-card-move', detail: '{ card, from, to, index, cards }', description: 'Al soltar una tarjeta. Cancelable.' },
      { name: 'jv-card-click', detail: '{ card }', description: 'Al pulsar una tarjeta.' },
      { name: 'jv-card-add', detail: '{ column }', description: 'Al pulsar «Añadir».' },
    ],
    slots: [],
  },
  {
    id: 'tree',
    tag: 'jv-tree',
    title: 'Árbol',
    category: 'Feedback y Navegación',
    description: 'Elementos anidados con selección, casillas, filtro y carga bajo demanda.',
    controls: [
      { key: 'checkable', label: 'Checkable', type: 'boolean' },
      { key: 'filter', label: 'Filter', type: 'text' },
    ],
    defaultArgs: { checkable: true, filter: '' },
    renderPreview: (args, _updateArg, log) =>
      box(html`<jv-tree
        label="Permisos"
        .items=${TREE}
        expanded="clientes,facturas"
        checked="clientes.ver,clientes.editar"
        ?checkable=${Boolean(args.checkable)}
        filter=${args.filter as string}
        @jv-select=${(e: CustomEvent) => log('jv-select', e.detail)}
        @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
        @jv-toggle=${(e: CustomEvent) => log('jv-toggle', e.detail)}
      ></jv-tree>`),
    getCode: (args, lang) =>
      lang === 'angular'
        ? `<jv-tree${flag('checkable', args.checkable)} [items]="permisos" [checked]="marcados"\n  (jv-change)="marcados = $any($event).detail.checked"></jv-tree>`
        : `<jv-tree id="permisos"${flag('checkable', args.checkable)}${attr('filter', args.filter)}></jv-tree>\n\n<script type="module">\n  permisos.items = [\n    { id: 'clientes', label: 'Clientes', children: [{ id: 'clientes.ver', label: 'Ver' }] },\n  ];\n</script>`,
    props: [
      { name: 'items', type: 'JvTreeItem[]', defaultVal: '[]', description: 'id, label, icon, children, disabled, badge, lazy y data.' },
      { name: 'selected / expanded', type: 'string / string[]', defaultVal: "'' / []", description: 'Elegido y desplegados.' },
      { name: 'checkable / checked', type: 'boolean / string[]', defaultVal: 'false / []', description: 'Casillas. checked guarda solo los del último nivel.' },
      { name: 'filter', type: 'string', defaultVal: "''", description: 'Deja a la vista lo que coincide.' },
      { name: 'loadChildren', type: '(item) => Promise<JvTreeItem[]>', defaultVal: '—', description: 'Pide los hijos de los elementos lazy.' },
    ],
    events: [
      { name: 'jv-select', detail: '{ id, item }', description: 'Al elegir.' },
      { name: 'jv-change', detail: '{ checked }', description: 'Al marcar o desmarcar.' },
      { name: 'jv-toggle', detail: '{ id, open, item }', description: 'Al desplegar o plegar.' },
    ],
    slots: [],
  },
  {
    id: 'org-chart',
    tag: 'jv-org-chart',
    title: 'Organigrama',
    category: 'Feedback y Navegación',
    description: 'Cualquier jerarquía con líneas, de arriba abajo o de izquierda a derecha: personas, sedes, plataformas, servicios… o tarjetas con tu propio contenido.',
    controls: [
      { key: 'data', label: 'Ejemplo', type: 'select', options: Object.keys(ORG_DATA) },
      { key: 'orientation', label: 'Orientation', type: 'select', options: ['vertical', 'horizontal'] },
      { key: 'collapsible', label: 'Collapsible', type: 'boolean' },
      { key: 'stackLeaves', label: 'Stack leaves', type: 'boolean' },
      { key: 'compact', label: 'Compact', type: 'boolean' },
      { key: 'controls', label: 'Controls', type: 'boolean' },
    ],
    defaultArgs: { data: 'Personas', orientation: 'vertical', collapsible: true, stackLeaves: false, compact: false, controls: true },
    renderPreview: (args, updateArg, log) =>
      html`<div style="width:100%;">
        <jv-org-chart
          style="--jv-org-chart-height:460px;"
          .nodes=${ORG_DATA[args.data as string] ?? PEOPLE}
          .renderNode=${args.data === 'Contenido propio' ? renderService : undefined}
          ?avatars=${args.data === 'Personas'}
          orientation=${args.orientation as string}
          ?collapsible=${Boolean(args.collapsible)}
          ?stack-leaves=${Boolean(args.stackLeaves)}
          ?compact=${Boolean(args.compact)}
          ?controls=${Boolean(args.controls)}
          selected=${(args.selected as string) ?? ''}
          @jv-select=${(e: CustomEvent) => {
            updateArg('selected', e.detail.id);
            log('jv-select', { id: e.detail.id });
          }}
          @jv-toggle=${(e: CustomEvent) => log('jv-toggle', { id: e.detail.id, open: e.detail.open })}
        ></jv-org-chart>
      </div>`,
    getCode: (args, lang) => {
      const flags = `${args.orientation === 'horizontal' ? ' orientation="horizontal"' : ''}${flag('collapsible', args.collapsible)}${flag('stack-leaves', args.stackLeaves)}${flag('compact', args.compact)}${flag('controls', args.controls)}`;
      return lang === 'angular'
        ? `<jv-org-chart${flags} [nodes]="equipo" [selected]="elegido"\n  (jv-select)="elegido = $any($event).detail.id"></jv-org-chart>`
        : `<jv-org-chart id="equipo"${flags}></jv-org-chart>\n\n<script type="module">\n  equipo.nodes = [\n    { id: 'sede', name: 'Sede central', title: 'Madrid', icon: 'building-2', badge: 240,\n      description: 'Dirección y servicios comunes.', children: [\n        { id: 'producto', name: 'Producto', badge: 64 },\n        { id: 'comercial', name: 'Comercial', badge: 48 },\n      ] },\n  ];\n  // Contenido propio en cada tarjeta:\n  // equipo.renderNode = (node) => miElemento(node);\n</script>`;
    },
    props: [
      { name: 'nodes', type: 'JvOrgNode[]', defaultVal: '[]', description: 'id, name, title, description, avatar, icon, badge, color, children y data.' },
      { name: 'renderNode', type: '(node) => contenido', defaultVal: '—', description: 'Contenido propio de cada tarjeta: un nodo del DOM o una plantilla.' },
      { name: 'avatars', type: 'boolean', defaultVal: 'false', description: 'Iniciales en los nodos sin foto ni icono.' },
      { name: 'selected', type: 'string', defaultVal: "''", description: 'Tarjeta elegida.' },
      { name: 'collapsible / collapsed / depth', type: 'boolean / string[] / number', defaultVal: 'false / [] / 0', description: 'Plegar ramas, las plegadas y niveles visibles al cargar.' },
      { name: 'orientation', type: "'vertical' | 'horizontal'", defaultVal: "'vertical'", description: 'De arriba abajo o de izquierda a derecha.' },
      { name: 'stack-leaves', type: 'boolean', defaultVal: 'false', description: 'En vertical: el último nivel en columna, para ocupar menos ancho.' },
      { name: 'compact / controls / zoom', type: 'boolean / boolean / number', defaultVal: 'false / false / 1', description: 'Tarjetas pequeñas, botones de zoom y escala (0.5–1.25).' },
    ],
    events: [
      { name: 'jv-select', detail: '{ id, node }', description: 'Al elegir una tarjeta.' },
      { name: 'jv-toggle', detail: '{ id, open, node }', description: 'Al plegar o desplegar una rama.' },
      { name: 'jv-zoom', detail: '{ zoom }', description: 'Al cambiar la escala.' },
    ],
    slots: [],
  },
  {
    id: 'relation-map',
    tag: 'jv-relation-map',
    title: 'Mapa de relaciones',
    category: 'Feedback y Navegación',
    description: 'Elementos en columnas con relaciones n-n (sedes, plataformas, servicios…): resalta los caminos de cada uno y ordena las columnas para que se crucen menos líneas.',
    controls: [
      { key: 'ordering', label: 'Ordering', type: 'select', options: ['auto', 'none'] },
      { key: 'isolate', label: 'Isolate', type: 'boolean' },
      { key: 'compact', label: 'Compact', type: 'boolean' },
    ],
    defaultArgs: { ordering: 'auto', isolate: false, compact: false },
    renderPreview: (args, updateArg, log) =>
      html`<div style="width:100%;">
        <jv-relation-map
          label="Infraestructura"
          .columns=${REL_COLUMNS}
          .nodes=${REL_NODES}
          .links=${REL_LINKS}
          ordering=${args.ordering as string}
          ?isolate=${Boolean(args.isolate)}
          ?compact=${Boolean(args.compact)}
          selected=${(args.selected as string) ?? ''}
          @jv-select=${(e: CustomEvent) => {
            updateArg('selected', e.detail.id);
            log('jv-select', { id: e.detail.id, upstream: e.detail.upstream, downstream: e.detail.downstream });
          }}
          @jv-link-click=${(e: CustomEvent) => log('jv-link-click', { from: e.detail.link.from, to: e.detail.link.to })}
        ></jv-relation-map>
      </div>`,
    getCode: (args, lang) => {
      const flags = `${args.ordering === 'none' ? ' ordering="none"' : ''}${flag('isolate', args.isolate)}${flag('compact', args.compact)}`;
      return lang === 'angular'
        ? `<jv-relation-map${flags} [columns]="columnas" [nodes]="elementos" [links]="relaciones"\n  [selected]="elegido" (jv-select)="elegido = $any($event).detail.id"></jv-relation-map>`
        : `<jv-relation-map id="mapa"${flags}></jv-relation-map>\n\n<script type="module">\n  mapa.columns = [\n    { id: 'sedes', title: 'Sedes' },\n    { id: 'plataformas', title: 'Plataformas' },\n    { id: 'servicios', title: 'Servicios' },\n  ];\n  mapa.nodes = [\n    { id: 'mad', column: 'sedes', name: 'Madrid', icon: 'building-2' },\n    { id: 'aws', column: 'plataformas', name: 'AWS' },\n    { id: 'azure', column: 'plataformas', name: 'Azure' },\n    { id: 'crm', column: 'servicios', name: 'CRM' },\n  ];\n  mapa.links = [\n    { from: 'mad', to: 'aws' },\n    { from: 'mad', to: 'azure' },\n    { from: 'aws', to: 'crm' },\n    { from: 'azure', to: 'crm', dashed: true, label: 'respaldo' },\n  ];\n  mapa.addEventListener('jv-select', (e) => console.log(e.detail.downstream));\n</script>`;
    },
    props: [
      { name: 'columns', type: 'JvRelationColumn[]', defaultVal: '[]', description: 'id y title, de izquierda a derecha.' },
      { name: 'nodes', type: 'JvRelationNode[]', defaultVal: '[]', description: 'id, column y los campos de tarjeta de jv-org-chart (name, title, description, icon, badge, color…).' },
      { name: 'links', type: 'JvRelationLink[]', defaultVal: '[]', description: 'from, to, label, color, dashed y data. Pueden saltarse columnas.' },
      { name: 'selected', type: 'string', defaultVal: "''", description: 'Elemento elegido: resalta sus caminos.' },
      { name: 'ordering', type: "'auto' | 'none'", defaultVal: "'auto'", description: 'Reordenar para cruzar menos líneas o respetar el orden de nodes.' },
      { name: 'isolate', type: 'boolean', defaultVal: 'false', description: 'Con un elemento elegido, oculta lo que no tiene que ver.' },
      { name: 'renderNode / avatars / compact', type: 'función / boolean / boolean', defaultVal: '— / false / false', description: 'Como en jv-org-chart.' },
    ],
    events: [
      { name: 'jv-select', detail: '{ id, node, upstream, downstream }', description: 'Al elegir o quitar la elección (id vacío). upstream y downstream: ids relacionados.' },
      { name: 'jv-link-click', detail: '{ link, index }', description: 'Al pulsar una línea.' },
    ],
    slots: [],
  },
  {
    id: 'popover',
    tag: 'jv-popover',
    title: 'Popover',
    category: 'Feedback y Navegación',
    description: 'Panel flotante con cualquier contenido, como unos filtros.',
    controls: [
      { key: 'placement', label: 'Placement', type: 'select', options: ['bottom-start', 'bottom-end'] },
      { key: 'width', label: 'Width', type: 'text' },
    ],
    defaultArgs: { placement: 'bottom-start', width: '280px' },
    renderPreview: (args, _updateArg, log) => html`<jv-popover
      label="Filtros"
      placement=${args.placement as string}
      width=${args.width as string}
      @jv-toggle=${(e: CustomEvent) => {
        // El jv-toggle de lo que haya dentro también burbujea hasta aquí.
        if (e.target === e.currentTarget) log('jv-toggle', e.detail);
      }}
    >
      <jv-button slot="trigger" variant="neutral">Filtros</jv-button>
      <div style="display:grid;gap:1rem;">
        <jv-select label="Estado" .options=${[{ value: 'a', label: 'Activo' }, { value: 'b', label: 'Inactivo' }]}></jv-select>
        <jv-slider label="Importe" range max="5000" step="50" format="currency"></jv-slider>
        <jv-button size="sm" @jv-click=${(e: Event) => (e.target as HTMLElement).closest<JvPopover>('jv-popover')?.hide()}>Aplicar</jv-button>
      </div>
    </jv-popover>`,
    getCode: (args) =>
      `<jv-popover label="Filtros"${args.placement === 'bottom-start' ? '' : attr('placement', args.placement)}${attr('width', args.width)}>\n  <jv-button slot="trigger" variant="neutral">Filtros</jv-button>\n  <jv-select label="Estado"></jv-select>\n</jv-popover>`,
    props: [
      { name: 'open', type: 'boolean', defaultVal: 'false', description: 'Abierto. También show() y hide().' },
      { name: 'label', type: 'string', defaultVal: "''", description: 'Nombre para lectores de pantalla.' },
      { name: 'placement', type: 'bottom-start | bottom-end', defaultVal: 'bottom-start', description: 'Borde con el que se alinea.' },
      { name: 'width / flush', type: 'string / boolean', defaultVal: "'' / false", description: 'Ancho y sin relleno.' },
    ],
    events: [{ name: 'jv-toggle', detail: '{ open: boolean }', description: 'Al abrirse o cerrarse.' }],
    slots: [
      { name: 'trigger', description: 'Lo que lo abre.' },
      { name: '(default)', description: 'Contenido.' },
    ],
  },
  {
    id: 'command',
    tag: 'jv-command',
    title: 'Buscador de comandos',
    category: 'Feedback y Navegación',
    description: 'Busca pantallas y acciones desde cualquier sitio con Ctrl+K.',
    controls: [{ key: 'placeholder', label: 'Placeholder', type: 'text' }],
    defaultArgs: { placeholder: '' },
    renderPreview: (args, _updateArg, log) => html`
      <jv-button
        variant="neutral"
        @jv-click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as JvCommand).show()}
      >Buscar… (Ctrl+K)</jv-button>
      <jv-command
        .items=${COMMANDS}
        placeholder=${args.placeholder as string}
        @jv-select=${(e: CustomEvent) => log('jv-select', e.detail)}
      ></jv-command>
    `,
    getCode: (args, lang) =>
      lang === 'angular'
        ? `<jv-command${attr('placeholder', args.placeholder)} [items]="comandos" (jv-select)="ir($any($event).detail.item)"></jv-command>`
        : `<jv-command id="buscador"${attr('placeholder', args.placeholder)}></jv-command>\n\n<script type="module">\n  buscador.items = [{ id: 'facturas', label: 'Ir a facturas', group: 'Pantallas', data: '/facturas' }];\n  buscador.addEventListener('jv-select', (e) => location.assign(e.detail.item.data));\n</script>`,
    props: [
      { name: 'items', type: 'JvCommandItem[]', defaultVal: '[]', description: 'id, label, description, icon, group, shortcut, keywords, disabled y data.' },
      { name: 'open', type: 'boolean', defaultVal: 'false', description: 'Abierto. También show() y hide().' },
      { name: 'hotkey', type: 'string', defaultVal: "'k'", description: 'Letra que lo abre con Ctrl o ⌘.' },
      { name: 'remote / loading', type: 'boolean', defaultVal: 'false', description: 'Resultados del servidor.' },
    ],
    events: [
      { name: 'jv-select', detail: '{ item }', description: 'Al elegir.' },
      { name: 'jv-search', detail: '{ query }', description: 'Al escribir, con remote.' },
      { name: 'jv-close', detail: '—', description: 'Al cerrarse.' },
    ],
    slots: [],
  },
  {
    id: 'avatar-group',
    tag: 'jv-avatar-group',
    title: 'Grupo de avatares',
    category: 'Fundamentos',
    description: 'Avatares superpuestos, con «+N» para los que no caben.',
    controls: [
      { key: 'max', label: 'Max', type: 'select', options: ['0', '2', '3', '4'] },
      { key: 'size', label: 'Size', type: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
      { key: 'shape', label: 'Shape', type: 'select', options: ['circle', 'rounded', 'square'] },
    ],
    defaultArgs: { max: '3', size: 'md', shape: 'circle' },
    renderPreview: (args) => html`<jv-avatar-group .max=${Number(args.max)} size=${args.size as string} shape=${args.shape as string}>
      ${['Ana Ruiz', 'Leo Vidal', 'Marta Gil', 'Hugo Sanz', 'Eva Mora'].map((name) => html`<jv-avatar name=${name}></jv-avatar>`)}
    </jv-avatar-group>`,
    getCode: (args) =>
      `<jv-avatar-group${args.max === '0' ? '' : attr('max', args.max)}${args.size === 'md' ? '' : attr('size', args.size)}${args.shape === 'circle' ? '' : attr('shape', args.shape)}>\n  <jv-avatar name="Ana Ruiz"></jv-avatar>\n  <jv-avatar name="Leo Vidal"></jv-avatar>\n</jv-avatar-group>`,
    props: [
      { name: 'max', type: 'number', defaultVal: '0', description: 'Avatares visibles (0 = todos).' },
      { name: 'total', type: 'number', defaultVal: '0', description: 'Personas en total, si no las pones todas.' },
      { name: 'size / shape', type: 'string', defaultVal: "'md' / 'circle'", description: 'Se aplican a todos.' },
    ],
    events: [],
    slots: [{ name: '(default)', description: 'Los jv-avatar.' }],
  },
];

export const COLLECTION_STORIES: ComponentStory[] = [...FIELDS, ...REST];
