import { html } from 'lit';
import type { JvTreeItem } from '../components/tree/jv-tree.js';
import type { ComponentStory } from './types.js';

const flag = (name: string, on: unknown) => (on ? ` ${name}` : '');

const DEPARTMENTS: JvTreeItem[] = [
  {
    id: 'ventas',
    label: 'Ventas',
    icon: 'briefcase',
    children: [
      { id: 'ventas.norte', label: 'Zona norte', children: [
        { id: 'ventas.bilbao', label: 'Bilbao' },
        { id: 'ventas.santander', label: 'Santander' },
      ] },
      { id: 'ventas.sur', label: 'Zona sur', children: [
        { id: 'ventas.sevilla', label: 'Sevilla' },
        { id: 'ventas.malaga', label: 'Málaga' },
      ] },
    ],
  },
  {
    id: 'tecnologia',
    label: 'Tecnología',
    icon: 'cpu',
    children: [
      { id: 'tecnologia.desarrollo', label: 'Desarrollo' },
      { id: 'tecnologia.sistemas', label: 'Sistemas' },
      { id: 'tecnologia.soporte', label: 'Soporte', badge: 12 },
    ],
  },
  {
    id: 'personas',
    label: 'Personas',
    icon: 'users',
    children: [
      { id: 'personas.seleccion', label: 'Selección' },
      { id: 'personas.formacion', label: 'Formación', disabled: true },
    ],
  },
  { id: 'direccion', label: 'Dirección', icon: 'building-2' },
];

const BRAND = ['#4338ca', '#2563eb', '#0891b2', '#0f766e', '#16a34a', '#ca8a04', '#ea580c', '#dc2626', '#db2777', '#9333ea', '#475569', '#0f172a'];

export const PICKER_STORIES: ComponentStory[] = [
  {
    id: 'tree-select',
    tag: 'jv-tree-select',
    title: 'Selector en árbol',
    category: 'Formularios',
    description: 'Un desplegable cuyas opciones forman un árbol: departamentos, categorías o ubicaciones. Uno o varios, con buscador.',
    controls: [
      { key: 'multiple', label: 'Multiple', type: 'boolean' },
      { key: 'searchable', label: 'Searchable', type: 'boolean' },
      { key: 'leafOnly', label: 'Leaf only', type: 'boolean' },
      { key: 'showPath', label: 'Show path', type: 'boolean' },
      { key: 'clearable', label: 'Clearable', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    // La selección va en args: la demo se repinta con cada evento y Lit vuelve a asignar las listas.
    defaultArgs: { multiple: false, searchable: true, leafOnly: false, showPath: true, clearable: true, disabled: false, value: 'ventas.sevilla', values: ['tecnologia.desarrollo', 'tecnologia.sistemas'] },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:380px;min-height:${args.multiple ? 120 : 90}px;">
        <jv-tree-select
          label=${args.multiple ? 'Equipos' : 'Departamento'}
          .items=${DEPARTMENTS}
          .value=${args.value as string}
          .values=${args.values as string[]}
          ?multiple=${Boolean(args.multiple)}
          ?searchable=${Boolean(args.searchable)}
          ?leaf-only=${Boolean(args.leafOnly)}
          ?show-path=${Boolean(args.showPath)}
          ?clearable=${Boolean(args.clearable)}
          ?disabled=${Boolean(args.disabled)}
          @jv-change=${(e: CustomEvent) => {
            updateArg(args.multiple ? 'values' : 'value', args.multiple ? e.detail.values : e.detail.value);
            log('jv-change', { value: e.detail.value, values: e.detail.values });
          }}
        ></jv-tree-select>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = `${flag('multiple', args.multiple)}${flag('searchable', args.searchable)}${flag('leaf-only', args.leafOnly)}${flag('show-path', args.showPath)}${flag('clearable', args.clearable)}${flag('disabled', args.disabled)}`;
      return lang === 'angular'
        ? `<jv-tree-select label="Departamento" name="departamento"${attrs} [items]="departamentos" formControlName="departamento"></jv-tree-select>`
        : `<jv-tree-select id="departamento" label="Departamento" name="departamento"${attrs}></jv-tree-select>\n\n<script type="module">\n  departamento.items = [\n    { id: 'ventas', label: 'Ventas', children: [\n      { id: 'ventas.sevilla', label: 'Sevilla' },\n      { id: 'ventas.malaga', label: 'Málaga' },\n    ] },\n    { id: 'direccion', label: 'Dirección' },\n  ];\n  departamento.addEventListener('jv-change', (e) => console.log(e.detail.value));\n</script>`;
    },
    props: [
      { name: 'items', type: 'JvTreeItem[]', defaultVal: '[]', description: 'Como en jv-tree: { id, label, icon?, children?, disabled?, badge?, lazy? }.' },
      { name: 'value', type: 'string', defaultVal: "''", description: 'id elegido.' },
      { name: 'values', type: 'string[]', defaultVal: '[]', description: 'Con multiple, los id marcados del último nivel.' },
      { name: 'multiple', type: 'boolean', defaultVal: 'false', description: 'Casillas: marcar una carpeta marca todo lo de dentro.' },
      { name: 'searchable', type: 'boolean', defaultVal: 'false', description: 'Buscador: deja a la vista lo que coincide y sus carpetas.' },
      { name: 'leaf-only', type: 'boolean', defaultVal: 'false', description: 'Solo se eligen elementos sin hijos; pulsar una carpeta la despliega.' },
      { name: 'show-path', type: 'boolean', defaultVal: 'false', description: 'Muestra «Ventas / Zona sur / Sevilla» en vez de «Sevilla».' },
      { name: 'clearable', type: 'boolean', defaultVal: 'false', description: 'Botón para vaciar la selección.' },
      { name: 'max-chips', type: 'number', defaultVal: '3', description: 'Con multiple, etiquetas antes de resumir en «+N».' },
      { name: 'loadChildren', type: '(item) => Promise<JvTreeItem[]>', defaultVal: '—', description: 'Carga los hijos de los elementos lazy al desplegarlos.' },
      { name: 'label / name / hint / error / required / disabled / size', type: '—', defaultVal: '—', description: 'Como el resto de controles de formulario.' },
    ],
    events: [{ name: 'jv-change', detail: '{ value, values, item? }', description: 'Al elegir o marcar.' }],
    slots: [],
  },
  {
    id: 'color-picker',
    tag: 'jv-color-picker',
    title: 'Selector de color',
    category: 'Formularios',
    description: 'Color en hexadecimal: se escribe o se elige en el panel, con colores predefinidos y cuentagotas en Chrome y Edge.',
    controls: [
      { key: 'swatches', label: 'Colores predefinidos', type: 'boolean' },
      { key: 'clearable', label: 'Clearable', type: 'boolean' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'required', label: 'Required', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { swatches: true, clearable: false, size: 'md', required: false, disabled: false, value: '#4338ca' },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:280px;min-height:90px;">
        <jv-color-picker
          label="Color de la etiqueta"
          hint="Se usa en el calendario y en las listas."
          .value=${args.value as string}
          .swatches=${args.swatches ? BRAND : []}
          ?clearable=${Boolean(args.clearable)}
          size=${args.size as string}
          ?required=${Boolean(args.required)}
          ?disabled=${Boolean(args.disabled)}
          @jv-input=${(e: CustomEvent) => updateArg('value', e.detail.value)}
          @jv-change=${(e: CustomEvent) => {
            updateArg('value', e.detail.value);
            log('jv-change', e.detail);
          }}
        ></jv-color-picker>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = `${flag('clearable', args.clearable)}${args.size === 'md' ? '' : ` size="${args.size}"`}${flag('required', args.required)}${flag('disabled', args.disabled)}`;
      const swatches = args.swatches ? ' swatches="#4338ca, #0f766e, #16a34a, #ca8a04, #dc2626"' : '';
      return lang === 'angular'
        ? `<jv-color-picker label="Color de la etiqueta" name="color"${swatches}${attrs} formControlName="color"></jv-color-picker>`
        : `<jv-color-picker label="Color de la etiqueta" name="color" value="${args.value}"${swatches}${attrs}></jv-color-picker>`;
    },
    props: [
      { name: 'value', type: 'string', defaultVal: "''", description: 'Siempre #rrggbb en minúsculas; vacío si no hay color. Al escribir se admite #abc o sin #.' },
      { name: 'swatches', type: 'string[]', defaultVal: '[]', description: 'Colores predefinidos. Como atributo, separados por comas.' },
      { name: 'clearable', type: 'boolean', defaultVal: 'false', description: 'Botón para quitar el color.' },
      { name: 'placeholder', type: 'string', defaultVal: "'#000000'", description: 'Texto del campo vacío.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Altura del campo.' },
      { name: 'label / name / hint / error / required / disabled', type: '—', defaultVal: '—', description: 'Como el resto de controles. Un código mal escrito no es válido.' },
    ],
    events: [
      { name: 'jv-input', detail: '{ value }', description: 'Mientras se arrastra o se escribe.' },
      { name: 'jv-change', detail: '{ value }', description: 'Al soltar, elegir un color predefinido o salir del campo.' },
    ],
    slots: [],
  },
];
