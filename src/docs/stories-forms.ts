import { html } from 'lit';
import { addDays, addMonths, formatRange, todayIso } from '../utils/dates.js';
import type { ComponentStory } from './types.js';

const column = (content: unknown, width = '360px') => html`<div style="width:100%;max-width:${width};">${content}</div>`;
const attr = (name: string, value: unknown) => (value ? ` ${name}="${value}"` : '');
const flag = (name: string, value: unknown) => (value ? ` ${name}` : '');
const today = todayIso();
const monthStart = `${today.slice(0, 8)}01`;
const presets = [
  { label: 'Últimos 7 días', value: formatRange(addDays(today, -6), today) },
  { label: 'Últimos 30 días', value: formatRange(addDays(today, -29), today) },
  { label: 'Este mes', value: formatRange(monthStart, addDays(addMonths(monthStart, 1), -1)) },
];
const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());

/** Props que comparten todos los campos. */
const FIELD_PROPS = [
  { name: 'label / hint / error', type: 'string', defaultVal: "''", description: 'Etiqueta, ayuda y error del campo.' },
  { name: 'name / required / disabled', type: 'string / boolean', defaultVal: '—', description: 'Integración con el formulario.' },
];

/** Campos de formulario: fechas, números, sugerencias, grupos y archivos. */
export const FORM_STORIES: ComponentStory[] = [
  {
    id: 'number-input',
    tag: 'jv-number-input',
    title: 'Campo numérico',
    category: 'Formularios',
    description: 'Número, importe o porcentaje con el formato del idioma, botones y flechas del teclado.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'format', label: 'Format', type: 'select', options: ['number', 'currency', 'percent'] },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'hideStepper', label: 'Hide stepper', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Precio', format: 'currency', size: 'md', hideStepper: false, disabled: false },
    renderPreview: (args, _updateArg, log) =>
      column(html`<jv-number-input
        label=${args.label as string}
        format=${args.format as string}
        size=${args.size as string}
        .value=${args.format === 'percent' ? 0.15 : 12500}
        min="0"
        ?hide-stepper=${Boolean(args.hideStepper)}
        ?disabled=${Boolean(args.disabled)}
        hint="Flechas para sumar o restar; con Mayús, de diez en diez"
        @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
      ></jv-number-input>`),
    getCode: (args, lang) =>
      `<jv-number-input label="${args.label}"${args.format === 'number' ? '' : attr('format', args.format)}${
        lang === 'angular' ? ' [value]="precio" (jv-change)="precio = $any($event).detail.value"' : ' value="12500"'
      } min="0"${flag('hide-stepper', args.hideStepper)}></jv-number-input>`,
    props: [
      { name: 'value', type: 'number | null', defaultVal: 'null', description: 'Siempre un número. En porcentaje es una proporción: 0.15 = 15 %.' },
      { name: 'min / max / step', type: 'number', defaultVal: 'step 1 (0.01 en %)', description: 'Límites y paso de botones y flechas.' },
      { name: 'format / currency', type: "'number' | 'currency' | 'percent' / string", defaultVal: "'number' / 'EUR'", description: 'Cómo se lee al salir del campo.' },
      { name: 'decimals', type: 'number', defaultVal: 'los de la moneda', description: 'Decimales como máximo.' },
      { name: 'size / readonly / hide-stepper', type: 'string / boolean', defaultVal: "'md' / false", description: 'Aspecto y comportamiento.' },
      ...FIELD_PROPS,
    ],
    events: [
      { name: 'jv-input', detail: '{ value: number | null }', description: 'Al escribir.' },
      { name: 'jv-change', detail: '{ value: number | null }', description: 'Al salir, con Enter o con los botones.' },
    ],
    slots: [{ name: 'prefix / suffix', description: 'Contenido a los lados del número.' }],
  },
  {
    id: 'date-picker',
    tag: 'jv-date-picker',
    title: 'Selector de fecha',
    category: 'Formularios',
    description: 'Una fecha o un rango: se escribe a mano o se elige en el calendario.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'range', label: 'Range', type: 'boolean' },
      { key: 'presets', label: 'Accesos rápidos (con rango)', type: 'boolean' },
      { key: 'weekdays', label: 'Solo laborables', type: 'boolean' },
      { key: 'clearable', label: 'Clearable', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Periodo', range: true, presets: true, weekdays: false, clearable: true, disabled: false },
    renderPreview: (args, _updateArg, log) =>
      column(html`<jv-date-picker
        label=${args.label as string}
        .value=${args.range ? formatRange(addDays(today, -6), today) : today}
        .range=${Boolean(args.range)}
        .presets=${args.range && args.presets ? presets : []}
        .isDateDisabled=${args.weekdays ? weekend : undefined}
        ?clearable=${Boolean(args.clearable)}
        ?disabled=${Boolean(args.disabled)}
        @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
      ></jv-date-picker>`),
    renderVariants: (log) => html`
      <div style="display:flex;flex-wrap:wrap;gap:2rem;">
        <jv-calendar .value=${today} @jv-change=${(e: CustomEvent) => log('jv-calendar', e.detail)}></jv-calendar>
        <jv-calendar range .value=${formatRange(monthStart, addDays(monthStart, 9))}></jv-calendar>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-date-picker label="${args.label}"${flag('range', args.range)}${flag('clearable', args.clearable)}${
        lang === 'angular' ? ' [value]="periodo" (jv-change)="periodo = $any($event).detail.value"' : attr('value', args.range ? presets[0].value : today)
      }></jv-date-picker>\n\n<!-- El calendario también se puede usar suelto -->\n<jv-calendar${flag('range', args.range)}></jv-calendar>`,
    props: [
      { name: 'value', type: 'string', defaultVal: "''", description: 'AAAA-MM-DD; con range, AAAA-MM-DD/AAAA-MM-DD.' },
      { name: 'range', type: 'boolean', defaultVal: 'false', description: 'Elige inicio y fin.' },
      { name: 'min / max', type: 'string', defaultVal: "''", description: 'Primer y último día permitidos (AAAA-MM-DD).' },
      { name: 'isDateDisabled', type: '(fecha: string) => boolean', defaultVal: '—', description: 'Días que no se pueden elegir.' },
      { name: 'presets', type: '{ label, value }[]', defaultVal: '[]', description: 'Accesos rápidos junto al calendario.' },
      { name: 'clearable / readonly / size / placeholder', type: 'boolean / string', defaultVal: '—', description: 'Aspecto y comportamiento.' },
      ...FIELD_PROPS,
    ],
    events: [{ name: 'jv-change', detail: '{ value, start, end }', description: 'Al elegir en el calendario o terminar de escribir.' }],
    slots: [],
  },
  {
    id: 'autocomplete',
    tag: 'jv-autocomplete',
    title: 'Autocompletar',
    category: 'Formularios',
    description: 'Texto libre con sugerencias, locales o del servidor.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'minChars', label: 'Letras mínimas', type: 'select', options: ['0', '1', '2', '3'] },
      { key: 'clearable', label: 'Clearable', type: 'boolean' },
      { key: 'loading', label: 'Loading', type: 'boolean' },
    ],
    defaultArgs: { label: 'Ciudad', minChars: '1', clearable: true, loading: false },
    renderPreview: (args, _updateArg, log) =>
      column(html`<jv-autocomplete
        label=${args.label as string}
        placeholder="Escribe «ma»…"
        .minChars=${Number(args.minChars)}
        ?clearable=${Boolean(args.clearable)}
        ?loading=${Boolean(args.loading)}
        .options=${[
          { value: 'mad', label: 'Madrid', description: 'Comunidad de Madrid' },
          { value: 'mlg', label: 'Málaga', description: 'Andalucía' },
          { value: 'pmi', label: 'Palma', description: 'Illes Balears' },
          { value: 'svq', label: 'Sevilla', description: 'Andalucía' },
          { value: 'vlc', label: 'Valencia', description: 'Comunitat Valenciana' },
        ]}
        @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
      ></jv-autocomplete>`),
    getCode: (args, lang) =>
      `<jv-autocomplete label="${args.label}" min-chars="${args.minChars}"${flag('clearable', args.clearable)}${
        lang === 'angular' ? ' [options]="ciudades" [value]="ciudad" (jv-change)="ciudad = $any($event).detail.value"' : ' id="ciudad"'
      }></jv-autocomplete>${lang === 'angular' ? '' : "\n\n<script>\n  ciudad.options = ['Madrid', 'Málaga', 'Sevilla'];\n</script>"}`,
    props: [
      { name: 'value', type: 'string', defaultVal: "''", description: 'El texto, elegido o escrito.' },
      { name: 'options', type: '(string | { label, value, icon, description, group })[]', defaultVal: '[]', description: 'Sugerencias.' },
      { name: 'min-chars / limit', type: 'number', defaultVal: '1 / 50', description: 'Letras para sugerir y máximo de sugerencias.' },
      { name: 'remote / loading', type: 'boolean', defaultVal: 'false', description: 'Sugerencias del servidor: cárgalas en jv-search.' },
      { name: 'clearable / readonly / size / placeholder', type: 'boolean / string', defaultVal: '—', description: 'Aspecto y comportamiento.' },
      ...FIELD_PROPS,
    ],
    events: [
      { name: 'jv-change', detail: '{ value, option? }', description: 'Al elegir (con option) o al terminar de escribir.' },
      { name: 'jv-input', detail: '{ value }', description: 'Al escribir.' },
      { name: 'jv-search', detail: '{ query }', description: 'Con remote, al dejar de escribir.' },
    ],
    slots: [{ name: 'prefix / suffix', description: 'Contenido a los lados del texto.' }],
  },
  {
    id: 'checkbox-group',
    tag: 'jv-checkbox-group',
    title: 'Grupo de casillas',
    category: 'Formularios',
    description: 'Varias casillas como un solo campo, con mínimo y máximo.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'orientation', label: 'Orientation', type: 'select', options: ['vertical', 'horizontal'] },
      { key: 'limit', label: 'Máximo dos', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Avisarme por', orientation: 'vertical', limit: true, disabled: false },
    renderPreview: (args, _updateArg, log) =>
      column(html`<jv-checkbox-group
        label=${args.label as string}
        orientation=${args.orientation as string}
        values="email"
        .max=${args.limit ? 2 : 0}
        ?disabled=${Boolean(args.disabled)}
        hint=${args.limit ? 'Dos como mucho' : ''}
        @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
      >
        <jv-checkbox value="email" label="Correo"></jv-checkbox>
        <jv-checkbox value="sms" label="SMS"></jv-checkbox>
        <jv-checkbox value="push" label="Notificación"></jv-checkbox>
      </jv-checkbox-group>`),
    getCode: (args, lang) =>
      `<jv-checkbox-group label="${args.label}" name="avisos"${args.orientation === 'horizontal' ? ' orientation="horizontal"' : ''}${args.limit ? ' max="2"' : ''}${
        lang === 'angular' ? ' [values]="avisos" (jv-change)="avisos = $any($event).detail.values"' : ' values="email"'
      }>\n  <jv-checkbox value="email" label="Correo"></jv-checkbox>\n  <jv-checkbox value="sms" label="SMS"></jv-checkbox>\n</jv-checkbox-group>`,
    props: [
      { name: 'values', type: 'string[]', defaultVal: '[]', description: 'Valores marcados. Como atributo, separados por comas.' },
      { name: 'min / max', type: 'number', defaultVal: '0', description: 'Cuántas se pueden marcar. Al llegar al máximo se bloquean las demás.' },
      { name: 'orientation', type: "'vertical' | 'horizontal'", defaultVal: "'vertical'", description: 'Disposición.' },
      ...FIELD_PROPS,
    ],
    events: [{ name: 'jv-change', detail: '{ values }', description: 'Al marcar o desmarcar una casilla.' }],
    slots: [{ name: '(por defecto)', description: 'Las <jv-checkbox>, cada una con su value.' }],
  },
  {
    id: 'file-upload',
    tag: 'jv-file-upload',
    title: 'Subida de archivos',
    category: 'Formularios',
    description: 'Elegir o arrastrar archivos, con límites, vista previa y progreso.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'multiple', label: 'Multiple', type: 'boolean' },
      { key: 'accept', label: 'Accept', type: 'text' },
      { key: 'maxSize', label: 'Max size', type: 'text' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Adjuntos', multiple: true, accept: '.pdf,image/*', maxSize: '5MB', disabled: false },
    renderPreview: (args, _updateArg, log) =>
      column(
        html`<jv-file-upload
          label=${args.label as string}
          accept=${args.accept as string}
          max-size=${args.maxSize as string}
          ?multiple=${Boolean(args.multiple)}
          ?disabled=${Boolean(args.disabled)}
          @jv-change=${(e: CustomEvent<{ files: File[]; rejected: unknown[] }>) =>
            log('jv-change', { files: e.detail.files.map((f) => f.name), rejected: e.detail.rejected.length })}
        ></jv-file-upload>`,
        '520px'
      ),
    getCode: (args) =>
      `<jv-file-upload id="adjuntos" name="adjuntos" label="${args.label}"${flag('multiple', args.multiple)}${attr('accept', args.accept)}${attr('max-size', args.maxSize)}></jv-file-upload>`,
    props: [
      { name: 'files', type: 'File[]', defaultVal: '[]', description: 'Archivos elegidos. Viajan con el formulario.' },
      { name: 'multiple / max-files', type: 'boolean / number', defaultVal: 'false / 0', description: 'Varios archivos y cuántos (0 = sin límite).' },
      { name: 'accept / max-size', type: 'string', defaultVal: "''", description: 'Tipos (.pdf,image/*) y tamaño por archivo (5MB).' },
      { name: 'setProgress(file, n)', type: 'método', defaultVal: '—', description: 'Avance de la subida de un archivo, de 0 a 100.' },
      { name: 'setFileError(file, texto)', type: 'método', defaultVal: '—', description: 'Marca un archivo como fallido.' },
      { name: 'addFiles(files) / removeFile(file)', type: 'método', defaultVal: '—', description: 'Añade o quita archivos por código.' },
      ...FIELD_PROPS,
    ],
    events: [{ name: 'jv-change', detail: '{ files, rejected: { file, reason }[] }', description: 'Al añadir o quitar archivos, también si se rechaza alguno.' }],
    slots: [],
  },
  {
    id: 'progress',
    tag: 'jv-progress',
    title: 'Barra de progreso',
    category: 'Feedback y Navegación',
    description: 'Avance de una tarea. Sin valor, indica que está en curso.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Value', type: 'select', options: ['', '0', '25', '60', '100'] },
      { key: 'tone', label: 'Tone', type: 'select', options: ['primary', 'success', 'warning', 'danger'] },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md'] },
    ],
    defaultArgs: { label: 'Importando clientes', value: '60', tone: 'primary', size: 'md' },
    renderPreview: (args) =>
      column(html`<jv-progress
        label=${args.label as string}
        .value=${args.value === '' ? undefined : Number(args.value)}
        tone=${args.tone as string}
        size=${args.size as string}
        show-value
      ></jv-progress>`),
    getCode: (args) => `<jv-progress label="${args.label}"${attr('value', args.value)} tone="${args.tone}" show-value></jv-progress>`,
    props: [
      { name: 'value / max', type: 'number', defaultVal: '— / 100', description: 'Avance. Sin value, animación de «en curso».' },
      { name: 'label / show-value', type: 'string / boolean', defaultVal: "'' / false", description: 'Texto y porcentaje sobre la barra.' },
      { name: 'tone / size', type: 'string', defaultVal: "'primary' / 'md'", description: 'Color y grosor.' },
    ],
    events: [],
    slots: [],
  },
];
