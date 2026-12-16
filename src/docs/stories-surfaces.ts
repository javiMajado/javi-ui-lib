import { html } from 'lit';
import type { ComponentStory } from './types.js';

const grid = (min: string) => `display:grid;grid-template-columns:repeat(auto-fit,minmax(${min},1fr));gap:1rem;width:100%;`;

/** Superficies y estados: panel, indicador, estado vacío y esqueleto. */
export const SURFACE_STORIES: ComponentStory[] = [
  {
    id: 'panel',
    tag: 'jv-panel',
    title: 'Panel',
    category: 'Layout y Superficies',
    description: 'Sección de página con icono, acciones en la cabecera y contenido plegable.',
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'icon', label: 'Icon', type: 'text' },
      { key: 'variant', label: 'Variant', type: 'select', options: ['surface', 'alt', 'plain'] },
      { key: 'padding', label: 'Padding', type: 'select', options: ['none', 'sm', 'md', 'lg'] },
      { key: 'collapsible', label: 'Collapsible', type: 'boolean' },
      { key: 'open', label: 'Open', type: 'boolean' },
    ],
    defaultArgs: {
      title: 'Datos fiscales',
      subtitle: 'Se usan en todas las facturas',
      icon: 'building-2',
      variant: 'surface',
      padding: 'md',
      collapsible: true,
      open: true,
    },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:560px;">
        <jv-panel
          title=${args.title as string}
          subtitle=${args.subtitle as string}
          icon=${args.icon as string}
          variant=${args.variant as string}
          padding=${args.padding as string}
          ?collapsible=${Boolean(args.collapsible)}
          .open=${Boolean(args.open)}
          @jv-toggle=${(e: CustomEvent<{ open: boolean }>) => {
            updateArg('open', e.detail.open);
            log('jv-toggle', e.detail);
          }}
        >
          <jv-button slot="actions" size="sm" variant="neutral">Editar</jv-button>
          <div style=${grid('180px')}>
            <jv-input label="Razón social" value="Iberia Tech S.L."></jv-input>
            <jv-input label="NIF" value="B12345678"></jv-input>
          </div>
        </jv-panel>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-panel title="${args.title}" icon="${args.icon}"${args.collapsible ? ' collapsible' : ''}${
        lang === 'angular' ? ' [open]="abierto" (jv-toggle)="abierto = $any($event).detail.open"' : args.open ? '' : ' open="false"'
      }>\n  <jv-button slot="actions" size="sm">Editar</jv-button>\n  Contenido del panel.\n</jv-panel>`,
    props: [
      { name: 'title / subtitle / icon', type: 'string', defaultVal: "''", description: 'Cabecera del panel.' },
      { name: 'variant', type: 'surface | alt | plain', defaultVal: 'surface', description: 'Fondo. plain no pinta ni fondo ni borde.' },
      { name: 'padding', type: 'none | sm | md | lg', defaultVal: 'md', description: 'Relleno del contenido.' },
      { name: 'collapsible', type: 'boolean', defaultVal: 'false', description: 'La cabecera pliega el contenido.' },
      { name: 'open', type: 'boolean', defaultVal: 'true', description: 'Desplegado (con collapsible).' },
    ],
    events: [{ name: 'jv-toggle', detail: '{ open: boolean }', description: 'Al plegar o desplegar.' }],
    slots: [
      { name: '(default)', description: 'Contenido.' },
      { name: 'actions', description: 'Botones a la derecha de la cabecera.' },
      { name: 'footer', description: 'Pie con separación superior.' },
    ],
  },
  {
    id: 'stat',
    tag: 'jv-stat',
    title: 'Stat (KPI)',
    category: 'Layout y Superficies',
    description: 'Indicador con cifra, variación respecto al periodo anterior y mini gráfico.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Value', type: 'text' },
      { key: 'format', label: 'Value format', type: 'select', options: ['', 'number', 'currency', 'percent'] },
      { key: 'trend', label: 'Trend (%)', type: 'text' },
      { key: 'tone', label: 'Tone', type: 'select', options: ['primary', 'secondary', 'success', 'warning', 'danger', 'info', 'neutral'] },
      { key: 'invert', label: 'Invert trend', type: 'boolean' },
      { key: 'loading', label: 'Loading', type: 'boolean' },
    ],
    defaultArgs: { label: 'Ingresos', value: '48250', format: 'currency', trend: '12.4', tone: 'primary', invert: false, loading: false },
    renderPreview: (args) => html`
      <div style="width:100%;max-width:300px;">
        <jv-stat
          label=${args.label as string}
          value=${args.value as string}
          value-format=${args.format as string}
          trend=${args.trend as string}
          trend-label="vs. mes anterior"
          icon="wallet"
          tone=${args.tone as string}
          series="12,18,15,22,27,31"
          ?invert-trend=${Boolean(args.invert)}
          ?loading=${Boolean(args.loading)}
        ></jv-stat>
      </div>
    `,
    renderVariants: () => html`
      <div style=${grid('200px')}>
        <jv-stat label="Clientes activos" value="1284" value-format="number" trend="3.1" trend-label="este mes" icon="users"></jv-stat>
        <jv-stat label="Incidencias" value="17" trend="-22" invert-trend trend-label="esta semana" icon="bug" tone="danger"></jv-stat>
        <jv-stat label="Conversión" value="0.124" value-format="percent" trend="0" trend-label="estable" icon="target" tone="success"></jv-stat>
      </div>
    `,
    getCode: (args) =>
      `<jv-stat\n  label="${args.label}"\n  value="${args.value}"${args.format ? `\n  value-format="${args.format}"` : ''}\n  trend="${args.trend}"\n  trend-label="vs. mes anterior"\n  icon="wallet"\n  series="12,18,15,22,27,31"\n></jv-stat>`,
    props: [
      { name: 'label', type: 'string', defaultVal: "''", description: 'Qué mide.' },
      { name: 'value', type: 'string | number', defaultVal: "''", description: 'La cifra. Sin formato se muestra tal cual.' },
      { name: 'value-format / currency', type: 'number | currency | percent', defaultVal: "'' / EUR", description: 'Formato según el idioma. percent espera 0,12 para 12 %.' },
      { name: 'trend', type: 'number', defaultVal: '—', description: 'Variación en porcentaje: 12.4 es +12,4 %.' },
      { name: 'trend-label', type: 'string', defaultVal: "''", description: 'Con qué se compara.' },
      { name: 'invert-trend', type: 'boolean', defaultVal: 'false', description: 'Bajar es bueno (costes, incidencias).' },
      { name: 'series', type: 'number[]', defaultVal: '[]', description: 'Valores del mini gráfico.' },
      { name: 'variant', type: 'surface | plain', defaultVal: 'surface', description: 'plain para usarlo dentro de una tarjeta.' },
      { name: 'loading', type: 'boolean', defaultVal: 'false', description: 'Muestra huecos animados.' },
    ],
    events: [],
    slots: [{ name: '(default)', description: 'Contenido extra bajo la cifra.' }],
  },
  {
    id: 'empty',
    tag: 'jv-empty',
    title: 'Empty',
    category: 'Feedback y Navegación',
    description: 'Estado vacío: explica qué falta y ofrece el siguiente paso.',
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'description', label: 'Description', type: 'text' },
      { key: 'icon', label: 'Icon', type: 'text' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md'] },
      { key: 'bordered', label: 'Bordered', type: 'boolean' },
    ],
    defaultArgs: {
      title: 'Aún no hay clientes',
      description: 'Crea el primero o impórtalos desde un archivo CSV.',
      icon: 'users',
      size: 'md',
      bordered: true,
    },
    renderPreview: (args) => html`
      <div style="width:100%;max-width:480px;">
        <jv-empty
          title=${args.title as string}
          description=${args.description as string}
          icon=${args.icon as string}
          size=${args.size as string}
          ?bordered=${Boolean(args.bordered)}
        >
          <jv-button slot="actions" size="sm">Nuevo cliente</jv-button>
          <jv-button slot="actions" size="sm" variant="neutral">Importar</jv-button>
        </jv-empty>
      </div>
    `,
    getCode: (args) =>
      `<jv-empty title="${args.title}" description="${args.description}" icon="${args.icon}"${args.bordered ? ' bordered' : ''}>\n  <jv-button slot="actions">Nuevo cliente</jv-button>\n</jv-empty>`,
    props: [
      { name: 'title / description', type: 'string', defaultVal: "''", description: 'Qué falta y qué se puede hacer.' },
      { name: 'icon', type: 'string', defaultVal: 'inbox', description: 'Icono. Vacío para no mostrarlo.' },
      { name: 'size', type: 'sm | md', defaultVal: 'md', description: 'Espaciado.' },
      { name: 'bordered', type: 'boolean', defaultVal: 'false', description: 'Marco discontinuo.' },
    ],
    events: [],
    slots: [
      { name: '(default)', description: 'Texto adicional.' },
      { name: 'actions', description: 'Botones.' },
    ],
  },
  {
    id: 'skeleton',
    tag: 'jv-skeleton',
    title: 'Skeleton',
    category: 'Feedback y Navegación',
    description: 'Hueco animado que ocupa el sitio del contenido mientras carga.',
    controls: [
      { key: 'variant', label: 'Variant', type: 'select', options: ['text', 'rect', 'circle'] },
      { key: 'lines', label: 'Lines', type: 'select', options: ['1', '2', '3', '5'] },
      { key: 'width', label: 'Width', type: 'text' },
      { key: 'height', label: 'Height', type: 'text' },
    ],
    defaultArgs: { variant: 'text', lines: '3', width: '', height: '' },
    renderPreview: (args) => html`
      <div style="width:100%;max-width:360px;">
        <jv-skeleton
          variant=${args.variant as string}
          lines=${args.lines as string}
          width=${args.width as string}
          height=${args.height as string}
        ></jv-skeleton>
      </div>
    `,
    getCode: (args) =>
      `<jv-skeleton${args.variant === 'text' ? ` lines="${args.lines}"` : ` variant="${args.variant}"`}${args.width ? ` width="${args.width}"` : ''}${args.height ? ` height="${args.height}"` : ''}></jv-skeleton>`,
    props: [
      { name: 'variant', type: 'text | rect | circle', defaultVal: 'text', description: 'Forma.' },
      { name: 'lines', type: 'number', defaultVal: '1', description: 'Líneas de texto.' },
      { name: 'width / height', type: 'string', defaultVal: "''", description: 'Medidas CSS.' },
    ],
    events: [],
    slots: [],
  },
];
