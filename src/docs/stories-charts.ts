import { html } from 'lit';
import type { ComponentStory } from './types.js';

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const SALES = [42, 48, 51, 47, 58, 63, 61, 55, 67, 72, 79, 88].map((v) => v * 1000);
const TARGET = [45, 47, 50, 52, 55, 58, 60, 62, 64, 67, 70, 74].map((v) => v * 1000);
const PLANS = { labels: ['Enterprise', 'Business', 'Starter', 'Free'], data: [38, 27, 22, 13] };

function dataFor(type: string, multi: boolean) {
  if (['pie', 'doughnut', 'polarArea'].includes(type)) {
    return { labels: PLANS.labels, datasets: [{ label: 'Clientes', data: PLANS.data }] };
  }
  if (type === 'radar') {
    return {
      labels: ['Rendimiento', 'Accesibilidad', 'SEO', 'Seguridad', 'Usabilidad', 'Soporte'],
      datasets: [
        { label: 'Nuestro producto', data: [86, 92, 74, 88, 81, 90] },
        ...(multi ? [{ label: 'Competencia', data: [72, 65, 80, 70, 76, 62] }] : []),
      ],
    };
  }
  return {
    labels: MONTHS,
    datasets: [
      { label: 'Ingresos', data: SALES },
      ...(multi ? [{ label: 'Objetivo', data: TARGET }] : []),
    ],
  };
}

export const CHART_STORIES: ComponentStory[] = [
  {
    id: 'chart',
    tag: 'jv-chart',
    title: 'Chart',
    category: 'Gráficos',
    description:
      'Gráficos sobre Chart.js con el tema de jv-ui: paleta --jv-chart-1…8, tipografía y rejilla con los tokens, tooltips formateados en español y cambio automático claro/oscuro. Entrada aparte (@javimajado1/jv-ui/charts) con chart.js como dependencia opcional.',
    controls: [
      { key: 'type', label: 'Type', type: 'select', options: ['bar', 'line', 'doughnut', 'pie', 'radar', 'polarArea'] },
      { key: 'multi', label: 'Dos series', type: 'boolean' },
      { key: 'valueFormat', label: 'Value format', type: 'select', options: ['number', 'currency', 'percent'] },
      { key: 'stacked', label: 'Stacked', type: 'boolean' },
      { key: 'horizontal', label: 'Horizontal', type: 'boolean' },
      { key: 'area', label: 'Area (líneas)', type: 'boolean' },
      { key: 'hideLegend', label: 'Ocultar leyenda', type: 'boolean' },
    ],
    defaultArgs: { type: 'bar', multi: true, valueFormat: 'currency', stacked: false, horizontal: false, area: true, hideLegend: false },
    renderPreview: (args, _u, log) => html`
      <div style="width:100%;">
        <jv-chart
          type=${args.type as string}
          .data=${dataFor(args.type as string, Boolean(args.multi))}
          value-format=${args.valueFormat as string}
          ?stacked=${Boolean(args.stacked)}
          ?horizontal=${Boolean(args.horizontal)}
          ?area=${Boolean(args.area)}
          ?hide-legend=${Boolean(args.hideLegend)}
          height="320px"
          label="Ingresos mensuales frente al objetivo"
          @jv-chart-click=${(e: CustomEvent) => log('jv-chart-click', e.detail)}
        ></jv-chart>
      </div>
    `,
    renderVariants: () => html`
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:1rem;">
        <jv-card title="Barras apiladas" padding="sm">
          <jv-chart type="bar" stacked height="220px" .data=${{ labels: ['T1', 'T2', 'T3', 'T4'], datasets: [{ label: 'Nuevos', data: [12, 18, 22, 30] }, { label: 'Renovaciones', data: [40, 42, 47, 51] }, { label: 'Upsell', data: [6, 9, 8, 14] }] }}></jv-chart>
        </jv-card>
        <jv-card title="Área" padding="sm">
          <jv-chart type="line" area height="220px" .data=${{ labels: MONTHS, datasets: [{ label: 'Usuarios activos', data: [1.2, 1.4, 1.5, 1.9, 2.3, 2.2, 2.6, 2.9, 3.4, 3.6, 4.1, 4.6].map((v) => v * 1000) }] }}></jv-chart>
        </jv-card>
        <jv-card title="Donut" padding="sm">
          <jv-chart type="doughnut" height="220px" value-format="percent" .data=${{ labels: PLANS.labels, datasets: [{ label: 'Cuota', data: PLANS.data.map((v) => v / 100) }] }}></jv-chart>
        </jv-card>
        <jv-card title="Mixto: barras + línea" padding="sm">
          <jv-chart type="bar" height="220px" value-format="currency" .data=${{ labels: MONTHS.slice(0, 6), datasets: [{ label: 'Ingresos', data: SALES.slice(0, 6) }, { type: 'line', label: 'Objetivo', data: TARGET.slice(0, 6) }] }}></jv-chart>
        </jv-card>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = [`type="${args.type}"`];
      if (args.valueFormat !== 'number') attrs.push(`value-format="${args.valueFormat}"`);
      if (args.stacked) attrs.push('stacked');
      if (args.horizontal) attrs.push('horizontal');
      if (args.area) attrs.push('area');
      attrs.push('height="320px"');
      return lang === 'angular'
        ? `// npm install chart.js
// main.ts
import '@javimajado1/jv-ui/charts';

// plantilla
<jv-chart ${attrs.join(' ')} [data]="ingresos" label="Ingresos mensuales"></jv-chart>

// componente
ingresos = {
  labels: ['Ene', 'Feb', 'Mar'],
  datasets: [
    { label: 'Ingresos', data: [42000, 48000, 51000] },
    { label: 'Objetivo', data: [45000, 47000, 50000] },
  ],
};`
        : `<jv-chart ${attrs.join(' ')} label="Ingresos mensuales"></jv-chart>
<script type="module">
  import '@javimajado1/jv-ui/charts';   // requiere chart.js
  document.querySelector('jv-chart').data = {
    labels: ['Ene', 'Feb', 'Mar'],
    datasets: [{ label: 'Ingresos', data: [42000, 48000, 51000] }],
  };
</script>`;
    },
    props: [
      { name: 'type', type: 'bar | line | pie | doughnut | radar | polarArea | scatter | bubble', defaultVal: 'bar', description: 'Tipo de gráfico. Cada dataset puede llevar su propio type (gráficos mixtos).' },
      { name: 'data', type: 'ChartData', defaultVal: '{ labels: [], datasets: [] }', description: 'Datos en formato Chart.js. Los colores se asignan solos si no los indicas, y admiten var(--jv-…) para seguir al tema.' },
      { name: 'options', type: 'ChartOptions', defaultVal: '{}', description: 'Opciones de Chart.js; se mezclan por encima de las de jv-ui.' },
      { name: 'value-format / currency / locale', type: "'number' | 'currency' | 'percent' / string / string", defaultVal: "number / EUR / es-ES", description: 'Formato de ejes y tooltips.' },
      { name: 'formatter', type: '(v: number) => string', defaultVal: '—', description: 'Formateador propio.' },
      { name: 'stacked / horizontal / area', type: 'boolean', defaultVal: 'false', description: 'Apilado, barras horizontales, relleno bajo la línea.' },
      { name: 'hide-legend', type: 'boolean', defaultVal: 'false', description: 'La leyenda aparece sola con varias series o en tartas.' },
      { name: 'height', type: 'string', defaultVal: "'300px'", description: 'Alto; el ancho se adapta al contenedor.' },
      { name: 'label', type: 'string', defaultVal: "''", description: 'Descripción accesible. Los datos se exponen además en una tabla oculta.' },
      { name: 'chart / refresh()', type: 'Chart / método', defaultVal: '—', description: 'Instancia de Chart.js y repintado manual.' },
    ],
    events: [{ name: 'jv-chart-click', detail: '{ datasetIndex, index, label, value }', description: 'Clic sobre una barra, punto o porción.' }],
    slots: [],
  },
  {
    id: 'sparkline',
    tag: 'jv-sparkline',
    title: 'Sparkline',
    category: 'Gráficos',
    description: 'Mini gráfico SVG sin dependencias (incluido en el paquete principal) para tarjetas de KPIs y celdas de tablas.',
    controls: [
      { key: 'type', label: 'Type', type: 'select', options: ['area', 'line', 'bar'] },
      { key: 'color', label: 'Color', type: 'select', options: ['var(--jv-primary)', 'var(--jv-secondary)', 'var(--jv-success)', 'var(--jv-danger)'] },
      { key: 'showLast', label: 'Punto final', type: 'boolean' },
      { key: 'values', label: 'Values', type: 'text' },
    ],
    defaultArgs: { type: 'area', color: 'var(--jv-primary)', showLast: true, values: '12, 18, 15, 22, 19, 27, 31, 28, 36, 41' },
    renderPreview: (args) => html`
      <div style="display:grid;gap:1rem;width:min(320px,100%);">
        <jv-card padding="md">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:1rem;">
            <div>
              <div style="font-size:0.8rem;color:var(--jv-ink-muted);">Usuarios activos</div>
              <div style="font-size:1.75rem;font-weight:800;">4.120</div>
            </div>
            <jv-badge variant="success" pill size="sm">+12 %</jv-badge>
          </div>
          <jv-sparkline
            style="margin-top:0.75rem"
            values=${args.values as string}
            type=${args.type as string}
            color=${args.color as string}
            ?show-last=${Boolean(args.showLast)}
            height="44"
          ></jv-sparkline>
        </jv-card>
      </div>
    `,
    getCode: (args) =>
      `<jv-sparkline values="${args.values}" type="${args.type}"${args.color !== 'var(--jv-primary)' ? ` color="${args.color}"` : ''}${args.showLast ? ' show-last' : ''} height="44"></jv-sparkline>`,
    props: [
      { name: 'values', type: 'number[] | "1,2,3"', defaultVal: '[]', description: 'Valores (array o texto separado por comas).' },
      { name: 'type', type: 'area | line | bar', defaultVal: 'area', description: 'Forma.' },
      { name: 'color', type: 'string', defaultVal: 'var(--jv-primary)', description: 'Cualquier color CSS.' },
      { name: 'height', type: 'number', defaultVal: '32', description: 'Alto en px; el ancho es el del contenedor.' },
      { name: 'min / max', type: 'number', defaultVal: 'auto', description: 'Rango fijo (para comparar varias sparklines).' },
      { name: 'show-last', type: 'boolean', defaultVal: 'false', description: 'Marca el último valor.' },
      { name: 'label', type: 'string', defaultVal: 'auto', description: 'Descripción accesible; por defecto «Tendencia de X a Y».' },
    ],
    events: [],
    slots: [],
  },
];
