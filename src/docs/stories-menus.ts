import { html } from 'lit';
import type { JvDropdownItem } from '../components/dropdown/menu-surface.js';
import type { JvSegmentedOption } from '../components/segmented/jv-segmented.js';
import type { JvSelectOption } from '../components/select/jv-select.js';
import type { JvTableColumn } from '../components/table/jv-table.js';
import type { ComponentStory } from './types.js';

const flag = (name: string, on: unknown) => (on ? ` ${name}` : '');
const attr = (name: string, value: unknown, skip: unknown = '') => (value === skip ? '' : ` ${name}="${value}"`);

const SAVE_ITEMS: JvDropdownItem[] = [
  { label: 'Guardar y cerrar', value: 'save-close', icon: 'check' },
  { label: 'Guardar como borrador', value: 'draft', icon: 'file' },
  { label: '', value: '-', divider: true },
  { label: 'Exportar', value: 'export', icon: 'download', children: [
    { label: 'PDF', value: 'export:pdf' },
    { label: 'Excel', value: 'export:xlsx' },
  ] },
];

const VIEWS: JvSegmentedOption[] = [
  { label: 'Lista', value: 'list', icon: 'list' },
  { label: 'Tarjetas', value: 'cards', icon: 'layout-grid' },
  { label: 'Calendario', value: 'calendar', icon: 'calendar' },
  { label: 'Mapa', value: 'map', icon: 'map-pin', disabled: true },
];

const PERMISSIONS: JvSelectOption[] = [
  { label: 'Ver clientes', value: 'clientes.ver', group: 'Clientes' },
  { label: 'Crear y editar clientes', value: 'clientes.editar', group: 'Clientes' },
  { label: 'Eliminar clientes', value: 'clientes.eliminar', group: 'Clientes', description: 'Solo administración' },
  { label: 'Ver facturas', value: 'facturas.ver', group: 'Facturación' },
  { label: 'Emitir facturas', value: 'facturas.emitir', group: 'Facturación' },
  { label: 'Anular facturas', value: 'facturas.anular', group: 'Facturación', disabled: true },
  { label: 'Ver informes', value: 'informes.ver', group: 'Informes' },
  { label: 'Exportar informes', value: 'informes.exportar', group: 'Informes' },
];

const ROW_MENU: JvDropdownItem[] = [
  { label: 'Abrir ficha', value: 'open', icon: 'eye' },
  { label: 'Editar', value: 'edit', icon: 'pencil', shortcut: 'E' },
  { label: 'Cambiar estado', value: 'state', icon: 'refresh-cw', children: [
    { label: 'Activo', value: 'state:Activo' },
    { label: 'En revisión', value: 'state:Revisión' },
    { label: 'De baja', value: 'state:Baja' },
  ] },
  { label: '', value: '-', divider: true },
  { label: 'Eliminar', value: 'delete', icon: 'trash-2', danger: true },
];

const CLIENTS = [
  { id: 1, cliente: 'Ana Ruiz', ciudad: 'Madrid', estado: 'Activo' },
  { id: 2, cliente: 'Leo Vidal', ciudad: 'Sevilla', estado: 'Revisión' },
  { id: 3, cliente: 'Marta Gil', ciudad: 'Bilbao', estado: 'Activo' },
];
const CLIENT_COLUMNS: JvTableColumn[] = [
  { key: 'cliente', label: 'Cliente' },
  { key: 'ciudad', label: 'Ciudad' },
  { key: 'estado', label: 'Estado', type: 'badge', badge: { Activo: 'success', Revisión: 'warning', Baja: 'danger' } },
];

export const MENU_STORIES: ComponentStory[] = [
  {
    id: 'split-button',
    tag: 'jv-split-button',
    title: 'Split button',
    category: 'Fundamentos',
    description: 'Una acción principal y una flecha con las alternativas: «Guardar» y, al lado, «Guardar y cerrar» o «Exportar».',
    controls: [
      { key: 'label', label: 'Texto', type: 'text' },
      { key: 'variant', label: 'Variant', type: 'select', options: ['primary', 'secondary', 'neutral', 'outline', 'danger'] },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'icon', label: 'Icon', type: 'text' },
      { key: 'loading', label: 'Loading', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Guardar', variant: 'primary', size: 'md', icon: 'save', loading: false, disabled: false },
    renderPreview: (args, _u, log) => html`
      <div style="min-height:200px;">
        <jv-split-button
          variant=${args.variant as string}
          size=${args.size as string}
          icon=${args.icon as string}
          ?loading=${Boolean(args.loading)}
          ?disabled=${Boolean(args.disabled)}
          .items=${SAVE_ITEMS}
          @jv-click=${() => log('jv-click')}
          @jv-select=${(e: CustomEvent) => log('jv-select', { value: e.detail.value })}
          >${args.label}</jv-split-button
        >
      </div>
    `,
    renderVariants: () => html`
      <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
        <jv-split-button variant="secondary" .items=${SAVE_ITEMS}>Enviar</jv-split-button>
        <jv-split-button variant="neutral" icon="download" .items=${SAVE_ITEMS}>Descargar</jv-split-button>
        <jv-split-button variant="outline" size="sm" .items=${SAVE_ITEMS}>Más pequeño</jv-split-button>
        <jv-split-button variant="danger" .items=${[{ label: 'Eliminar también los adjuntos', value: 'all' }]}>Eliminar</jv-split-button>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = `${attr('variant', args.variant, 'primary')}${attr('size', args.size, 'md')}${attr('icon', args.icon)}${flag('loading', args.loading)}${flag('disabled', args.disabled)}`;
      return lang === 'angular'
        ? `<jv-split-button${attrs} [items]="opcionesGuardar" (jv-click)="guardar()" (jv-select)="onOpcion($any($event).detail.value)">\n  ${args.label}\n</jv-split-button>`
        : `<jv-split-button id="guardar"${attrs}>${args.label}</jv-split-button>\n\n<script type="module">\n  guardar.items = [\n    { label: 'Guardar y cerrar', value: 'save-close' },\n    { label: 'Exportar', value: 'export', children: [{ label: 'PDF', value: 'pdf' }] },\n  ];\n  guardar.addEventListener('jv-click', () => save());\n  guardar.addEventListener('jv-select', (e) => run(e.detail.value));\n</script>`;
    },
    props: [
      { name: 'items', type: 'JvDropdownItem[]', defaultVal: '[]', description: 'Opciones de la flecha, como en jv-dropdown (iconos, atajos y submenús).' },
      { name: 'variant', type: 'primary | secondary | accent | neutral | outline | ghost | danger', defaultVal: 'primary', description: 'Estilo, como en jv-button.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Tamaño.' },
      { name: 'icon', type: 'string', defaultVal: "''", description: 'Icono antes del texto.' },
      { name: 'loading', type: 'boolean', defaultVal: 'false', description: 'Indicador en el botón principal. La flecha sigue disponible.' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', description: 'Deshabilita las dos partes.' },
      { name: 'menu-label', type: 'string', defaultVal: "'Más opciones'", description: 'Nombre de la flecha para lectores de pantalla.' },
    ],
    events: [
      { name: 'jv-click', detail: '{ originalEvent }', description: 'Al pulsar la acción principal.' },
      { name: 'jv-select', detail: '{ value, item }', description: 'Al elegir una opción de la flecha.' },
    ],
    slots: [{ name: '(default)', description: 'Texto del botón principal.' }],
  },
  {
    id: 'segmented',
    tag: 'jv-segmented',
    title: 'Segmented',
    category: 'Formularios',
    description: 'Unas pocas opciones pegadas y siempre a la vista: cambiar de vista, de periodo o filtrar con un toque. Una sola opción o varias.',
    controls: [
      { key: 'multiple', label: 'Multiple', type: 'boolean' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'iconOnly', label: 'Icon only', type: 'boolean' },
      { key: 'fullWidth', label: 'Full width', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    // La selección va en args: la demo se repinta con cada evento y Lit vuelve a asignar las listas.
    defaultArgs: { multiple: false, size: 'md', iconOnly: false, fullWidth: false, disabled: false, value: 'list', values: ['pending', 'doing'] },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:${args.fullWidth ? '520px' : 'none'};">
        <jv-segmented
          label=${args.multiple ? 'Mostrar' : 'Vista'}
          .options=${args.multiple
            ? [
                { label: 'Pendientes', value: 'pending' },
                { label: 'En curso', value: 'doing' },
                { label: 'Hechas', value: 'done' },
              ]
            : VIEWS}
          .value=${args.value as string}
          .values=${args.values as string[]}
          ?multiple=${Boolean(args.multiple)}
          size=${args.size as string}
          ?icon-only=${Boolean(args.iconOnly)}
          ?full-width=${Boolean(args.fullWidth)}
          ?disabled=${Boolean(args.disabled)}
          @jv-change=${(e: CustomEvent) => {
            updateArg(args.multiple ? 'values' : 'value', args.multiple ? e.detail.values : e.detail.value);
            log('jv-change', e.detail);
          }}
        ></jv-segmented>
      </div>
    `,
    renderVariants: () => html`
      <div style="display:flex;flex-direction:column;gap:1rem;align-items:flex-start;">
        <jv-segmented
          aria-label="Periodo"
          size="sm"
          value="week"
          .options=${[
            { label: 'Día', value: 'day' },
            { label: 'Semana', value: 'week' },
            { label: 'Mes', value: 'month' },
          ]}
        ></jv-segmented>
        <jv-segmented
          aria-label="Alineación"
          icon-only
          value="left"
          .options=${[
            { label: 'Izquierda', value: 'left', icon: 'align-left' },
            { label: 'Centro', value: 'center', icon: 'align-center' },
            { label: 'Derecha', value: 'right', icon: 'align-right' },
          ]}
        ></jv-segmented>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = `${flag('multiple', args.multiple)}${attr('size', args.size, 'md')}${flag('icon-only', args.iconOnly)}${flag('full-width', args.fullWidth)}${flag('disabled', args.disabled)}`;
      return lang === 'angular'
        ? `<jv-segmented label="Vista"${attrs} [options]="vistas" [value]="vista" (jv-change)="vista = $any($event).detail.value"></jv-segmented>`
        : `<jv-segmented id="vista" label="Vista" value="list"${attrs}></jv-segmented>\n\n<script type="module">\n  vista.options = [\n    { label: 'Lista', value: 'list', icon: 'list' },\n    { label: 'Tarjetas', value: 'cards', icon: 'layout-grid' },\n  ];\n  vista.addEventListener('jv-change', (e) => mostrar(e.detail.value));\n</script>`;
    },
    props: [
      { name: 'options', type: 'JvSegmentedOption[]', defaultVal: '[]', description: '{ label, value, icon?, disabled? }. Con más de cinco, mejor jv-select.' },
      { name: 'value', type: 'string', defaultVal: "''", description: 'Opción elegida.' },
      { name: 'values', type: 'string[]', defaultVal: '[]', description: 'Opciones elegidas con multiple.' },
      { name: 'multiple', type: 'boolean', defaultVal: 'false', description: 'Cada botón se activa y desactiva por separado.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Tamaño.' },
      { name: 'icon-only', type: 'boolean', defaultVal: 'false', description: 'Solo iconos; el texto queda como nombre accesible y al pasar el ratón.' },
      { name: 'full-width', type: 'boolean', defaultVal: 'false', description: 'Ocupa todo el ancho y reparte el espacio.' },
      { name: 'label / name / required / disabled', type: '—', defaultVal: '—', description: 'Como el resto de controles de formulario.' },
    ],
    events: [{ name: 'jv-change', detail: '{ value, values }', description: 'Al cambiar la selección.' }],
    slots: [],
  },
  {
    id: 'listbox',
    tag: 'jv-listbox',
    title: 'Listbox',
    category: 'Formularios',
    description: 'Lista siempre visible, con buscador y grupos opcionales: asignar permisos o roles viendo todas las opciones a la vez.',
    controls: [
      { key: 'multiple', label: 'Multiple', type: 'boolean' },
      { key: 'searchable', label: 'Searchable', type: 'boolean' },
      { key: 'required', label: 'Required', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { multiple: true, searchable: true, required: false, disabled: false, value: 'clientes.ver', values: ['clientes.ver', 'facturas.ver'] },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:380px;">
        <jv-listbox
          label="Permisos"
          hint="Se aplican al guardar."
          .options=${PERMISSIONS}
          .values=${args.values as string[]}
          .value=${args.value as string}
          ?multiple=${Boolean(args.multiple)}
          ?searchable=${Boolean(args.searchable)}
          ?required=${Boolean(args.required)}
          ?disabled=${Boolean(args.disabled)}
          max-height="260px"
          @jv-change=${(e: CustomEvent) => {
            updateArg(args.multiple ? 'values' : 'value', args.multiple ? e.detail.values : e.detail.value);
            log('jv-change', { value: e.detail.value, values: e.detail.values });
          }}
        ></jv-listbox>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = `${flag('multiple', args.multiple)}${flag('searchable', args.searchable)}${flag('required', args.required)}${flag('disabled', args.disabled)}`;
      return lang === 'angular'
        ? `<jv-listbox label="Permisos" name="permisos"${attrs} [options]="permisos" formControlName="permisos"></jv-listbox>`
        : `<jv-listbox id="permisos" label="Permisos" name="permisos"${attrs}></jv-listbox>\n\n<script type="module">\n  permisos.options = [\n    { label: 'Ver clientes', value: 'clientes.ver', group: 'Clientes' },\n    { label: 'Emitir facturas', value: 'facturas.emitir', group: 'Facturación' },\n  ];\n</script>`;
    },
    props: [
      { name: 'options', type: 'JvSelectOption[]', defaultVal: '[]', description: 'Como en jv-select: { label, value, group?, icon?, description?, disabled? }.' },
      { name: 'value / values', type: 'string / string[]', defaultVal: "'' / []", description: 'Opción elegida, o las elegidas con multiple.' },
      { name: 'multiple', type: 'boolean', defaultVal: 'false', description: 'Casillas: varias opciones.' },
      { name: 'searchable', type: 'boolean', defaultVal: 'false', description: 'Buscador encima de la lista (sin acentos, por todas las palabras).' },
      { name: 'max-height', type: 'string', defaultVal: "'280px'", description: 'Altura máxima de la lista; con más opciones hace scroll.' },
      { name: 'empty-text', type: 'string', defaultVal: "''", description: 'Texto cuando no hay opciones.' },
      { name: 'label / name / hint / error / required / disabled', type: '—', defaultVal: '—', description: 'Como el resto de controles de formulario.' },
    ],
    events: [
      { name: 'jv-change', detail: '{ value, values, option }', description: 'Al elegir o quitar una opción.' },
      { name: 'jv-search', detail: '{ query }', description: 'Al escribir en el buscador.' },
    ],
    slots: [],
  },
  {
    id: 'otp-input',
    tag: 'jv-otp-input',
    title: 'OTP input',
    category: 'Formularios',
    description: 'Código de verificación con una casilla por carácter. Pegar el código lo reparte; en móvil sale el teclado numérico y el autorrelleno del SMS.',
    controls: [
      { key: 'length', label: 'Length', type: 'select', options: ['4', '6', '8'] },
      { key: 'mode', label: 'Mode', type: 'select', options: ['numeric', 'text'] },
      { key: 'mask', label: 'Mask', type: 'boolean' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { length: '6', mode: 'numeric', mask: false, size: 'md', disabled: false },
    renderPreview: (args, _u, log) => html`
      <jv-otp-input
        label="Código de verificación"
        hint="Te lo hemos enviado por SMS."
        length=${Number(args.length)}
        mode=${args.mode as string}
        ?mask=${Boolean(args.mask)}
        size=${args.size as string}
        ?disabled=${Boolean(args.disabled)}
        @jv-input=${(e: CustomEvent) => log('jv-input', e.detail)}
        @jv-complete=${(e: CustomEvent) => log('jv-complete', e.detail)}
      ></jv-otp-input>
    `,
    getCode: (args, lang) => {
      const attrs = `${attr('length', args.length, '6')}${attr('mode', args.mode, 'numeric')}${flag('mask', args.mask)}${attr('size', args.size, 'md')}`;
      return lang === 'angular'
        ? `<jv-otp-input label="Código de verificación" name="codigo"${attrs} required (jv-complete)="verificar($any($event).detail.value)"></jv-otp-input>`
        : `<jv-otp-input id="codigo" label="Código de verificación" name="codigo"${attrs} required></jv-otp-input>\n\n<script type="module">\n  codigo.addEventListener('jv-complete', (e) => verificar(e.detail.value));\n</script>`;
    },
    props: [
      { name: 'value', type: 'string', defaultVal: "''", description: 'Código escrito hasta ahora.' },
      { name: 'length', type: 'number', defaultVal: '6', description: 'Número de casillas.' },
      { name: 'mode', type: 'numeric | text', defaultVal: 'numeric', description: 'Solo cifras, o letras y cifras.' },
      { name: 'mask', type: 'boolean', defaultVal: 'false', description: 'Oculta lo escrito con puntos.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Tamaño de las casillas.' },
      { name: 'label / name / hint / error / required / disabled', type: '—', defaultVal: '—', description: 'Como el resto de controles. Un código a medias no es válido.' },
    ],
    events: [
      { name: 'jv-input', detail: '{ value }', description: 'Cada vez que cambia.' },
      { name: 'jv-complete', detail: '{ value }', description: 'Al rellenar todas las casillas: buen momento para comprobarlo.' },
      { name: 'jv-change', detail: '{ value }', description: 'Al salir de una casilla tras cambiarla.' },
    ],
    slots: [],
  },
  {
    id: 'toolbar',
    tag: 'jv-toolbar',
    title: 'Toolbar',
    category: 'Layout y Superficies',
    description: 'Barra de acciones y filtros encima de una tabla o un formulario, con zonas a la izquierda, al centro y a la derecha.',
    controls: [
      { key: 'variant', label: 'Variant', type: 'select', options: ['surface', 'plain'] },
      { key: 'center', label: 'Zona central', type: 'boolean' },
    ],
    defaultArgs: { variant: 'surface', center: false },
    renderPreview: (args) => html`
      <div style="width:100%;">
        <jv-toolbar variant=${args.variant as string} label="Acciones de clientes">
          <jv-input aria-label="Buscar clientes" placeholder="Buscar…" size="sm" style="width:220px;"
            ><jv-icon slot="prefix" name="search" size="sm"></jv-icon
          ></jv-input>
          <jv-segmented
            aria-label="Estado"
            size="sm"
            value="all"
            .options=${[
              { label: 'Todos', value: 'all' },
              { label: 'Activos', value: 'active' },
              { label: 'De baja', value: 'gone' },
            ]}
          ></jv-segmented>
          ${args.center ? html`<span slot="center" style="font-size:0.85rem;color:var(--jv-ink-muted);">3 seleccionados</span>` : ''}
          <jv-button slot="end" variant="ghost" size="sm"><jv-icon slot="prefix" name="download" size="sm"></jv-icon>Exportar</jv-button>
          <jv-split-button slot="end" size="sm" icon="plus" .items=${[{ label: 'Importar desde Excel', value: 'import' }]}>Nuevo cliente</jv-split-button>
        </jv-toolbar>
      </div>
    `,
    getCode: (args) =>
      `<jv-toolbar label="Acciones de clientes"${attr('variant', args.variant, 'surface')}>\n  <jv-input aria-label="Buscar clientes" placeholder="Buscar…" size="sm"></jv-input>\n  <jv-segmented aria-label="Estado" size="sm" value="all"></jv-segmented>\n${args.center ? '  <span slot="center">3 seleccionados</span>\n' : ''}  <jv-button slot="end" variant="ghost" size="sm">Exportar</jv-button>\n  <jv-button slot="end" size="sm">Nuevo cliente</jv-button>\n</jv-toolbar>`,
    props: [
      { name: 'variant', type: 'surface | plain', defaultVal: 'surface', description: 'Con fondo y borde, o sin ellos (dentro de una tarjeta o panel).' },
      { name: 'sticky', type: 'boolean', defaultVal: 'false', description: 'Se queda pegada arriba al hacer scroll.' },
      { name: 'label', type: 'string', defaultVal: "''", description: 'Nombre del grupo para lectores de pantalla.' },
    ],
    events: [],
    slots: [
      { name: '(default)', description: 'Izquierda: buscador, filtros.' },
      { name: 'center', description: 'Centro: un resumen o un título.' },
      { name: 'end', description: 'Derecha: las acciones.' },
    ],
  },
  {
    id: 'context-menu',
    tag: 'jv-context-menu',
    title: 'Context menu',
    category: 'Feedback y Navegación',
    description: 'Menú con el botón derecho sobre cualquier contenido, con submenús. Sobre una tabla, sabe en qué fila se pulsó.',
    controls: [{ key: 'disabled', label: 'Disabled', type: 'boolean' }],
    defaultArgs: { disabled: false },
    renderPreview: (args, _u, log) => {
      let row: Record<string, unknown> | null = null;
      return html`
        <div style="width:100%;max-width:620px;display:flex;flex-direction:column;gap:0.5rem;">
          <span style="font-size:0.85rem;color:var(--jv-ink-muted);">Pulsa con el botón derecho sobre una fila.</span>
          <jv-context-menu
            .items=${ROW_MENU}
            ?disabled=${Boolean(args.disabled)}
            @jv-row-contextmenu=${(e: CustomEvent) => (row = e.detail.row)}
            @jv-select=${(e: CustomEvent) => log('jv-select', { value: e.detail.value, cliente: row?.cliente })}
          >
            <jv-table .columns=${CLIENT_COLUMNS} .data=${CLIENTS} compact></jv-table>
          </jv-context-menu>
        </div>
      `;
    },
    getCode: (_args, lang) =>
      lang === 'angular'
        ? `<jv-context-menu [items]="accionesFila" (jv-row-contextmenu)="fila = $any($event).detail.row" (jv-select)="ejecutar($any($event).detail.value, fila)">\n  <jv-table [columns]="columnas" [data]="clientes"></jv-table>\n</jv-context-menu>`
        : `<jv-context-menu id="menu">\n  <jv-table id="tabla"></jv-table>\n</jv-context-menu>\n\n<script type="module">\n  let fila;\n  menu.items = [\n    { label: 'Editar', value: 'edit', icon: 'pencil' },\n    { label: 'Cambiar estado', value: 'state', children: [{ label: 'Activo', value: 'state:Activo' }] },\n    { label: 'Eliminar', value: 'delete', danger: true },\n  ];\n  // La tabla avisa antes de qué fila se ha pulsado.\n  tabla.addEventListener('jv-row-contextmenu', (e) => (fila = e.detail.row));\n  menu.addEventListener('jv-select', (e) => ejecutar(e.detail.value, fila));\n</script>`,
    props: [
      { name: 'items', type: 'JvDropdownItem[]', defaultVal: '[]', description: 'Opciones, como en jv-dropdown (iconos, atajos y submenús).' },
      { name: 'label', type: 'string', defaultVal: "'Menú'", description: 'Nombre del menú para lectores de pantalla.' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', description: 'Deja el menú del navegador.' },
    ],
    events: [
      { name: 'jv-open', detail: '{ target }', description: 'Justo antes de abrir: cambia items aquí para adaptarlas a lo pulsado.' },
      { name: 'jv-select', detail: '{ value, item, target }', description: 'Al elegir una opción. target es el elemento pulsado.' },
    ],
    slots: [{ name: '(default)', description: 'Contenido sobre el que se abre el menú.' }],
  },
];
