/**
 * Tema de jv-ui para Chart.js. Funciones puras (sin Chart.js ni DOM salvo `readChartTheme`),
 * para poder testearlas y reutilizarlas en gráficos propios.
 */

export interface JvChartTheme {
  palette: string[];
  ink: string;
  muted: string;
  grid: string;
  surface: string;
  font: string;
}

export type JvChartValueFormat = 'number' | 'percent' | 'currency';

/** Tipos de Chart.js que usamos aquí (sin importar sus tipos para mantener esto puro). */
export type JvChartKind = 'line' | 'bar' | 'pie' | 'doughnut' | 'radar' | 'polarArea' | 'scatter' | 'bubble';

export const FALLBACK_THEME: JvChartTheme = {
  palette: ['#4338ca', '#0d9488', '#d97706', '#2563eb', '#db2777', '#7c3aed', '#059669', '#64748b'],
  ink: '#0f172a',
  muted: '#475569',
  grid: '#e2e8f0',
  surface: '#ffffff',
  font: "'Inter', system-ui, sans-serif",
};

/** Lee los tokens --jv-* que ve el elemento (respeta claro/oscuro y overrides locales). */
export function readChartTheme(el: Element): JvChartTheme {
  const cs = getComputedStyle(el);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    palette: FALLBACK_THEME.palette.map((c, i) => v(`--jv-chart-${i + 1}`, c)),
    ink: v('--jv-ink', FALLBACK_THEME.ink),
    muted: v('--jv-ink-muted', FALLBACK_THEME.muted),
    grid: v('--jv-border-color', FALLBACK_THEME.grid),
    surface: v('--jv-surface', FALLBACK_THEME.surface),
    font: v('--jv-font-sans', FALLBACK_THEME.font),
  };
}

/** Color con transparencia. Admite #rgb, #rrggbb, rgb()/rgba(); otros formatos vía color-mix. */
export function withAlpha(color: string, alpha: number): string {
  const c = color.trim();
  const hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].replace(/./g, (x) => x + x) : hex[1];
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  const rgb = c.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const [r, g, b] = rgb[1].split(/[\s,/]+/).filter(Boolean);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `color-mix(in srgb, ${c} ${Math.round(alpha * 100)}%, transparent)`;
}

export function makeFormatter(
  locale: string,
  format: JvChartValueFormat = 'number',
  currency = 'EUR'
): (value: number) => string {
  const nf =
    format === 'currency'
      ? new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 })
      : format === 'percent'
        ? new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 })
        : new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  return (value: number) => (Number.isFinite(value) ? nf.format(value) : '');
}

type AnyRecord = Record<string, unknown>;

function isPlainObject(v: unknown): v is AnyRecord {
  return typeof v === 'object' && v !== null && Object.getPrototypeOf(v) === Object.prototype;
}

/** Mezcla profunda de objetos planos; `override` gana. Arrays y funciones se sustituyen. */
export function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(override)) return (override === undefined ? base : override) as T;
  const out: AnyRecord = { ...base };
  for (const [k, v] of Object.entries(override)) {
    out[k] = isPlainObject(v) && isPlainObject(out[k]) ? deepMerge(out[k], v) : v;
  }
  return out as T;
}

const CIRCULAR: JvChartKind[] = ['pie', 'doughnut', 'polarArea'];
export const isCircular = (type: string) => CIRCULAR.includes(type as JvChartKind);
const isCartesian = (type: string) => ['line', 'bar', 'scatter', 'bubble'].includes(type);

interface DatasetLike extends AnyRecord {
  data?: unknown[];
  type?: string;
}

/**
 * Asigna colores de la paleta a los datasets que no los traen. Nunca muta los datos de entrada.
 */
export function colorizeData<D extends { labels?: unknown[]; datasets: DatasetLike[] }>(
  type: string,
  data: D,
  theme: JvChartTheme,
  opts: { area?: boolean } = {}
): D {
  const pal = theme.palette;
  const datasets = data.datasets.map((ds, i) => {
    const kind = ds.type ?? type;
    const c = pal[i % pal.length];
    const set = (key: string, value: unknown) => (ds[key] === undefined ? { [key]: value } : {});
    if (isCircular(kind)) {
      const n = ds.data?.length ?? 0;
      const colors = Array.from({ length: n }, (_, j) => pal[j % pal.length]);
      return {
        ...ds,
        ...set('backgroundColor', kind === 'polarArea' ? colors.map((x) => withAlpha(x, 0.75)) : colors),
        ...set('borderColor', theme.surface),
        ...set('borderWidth', 2),
        ...set('hoverOffset', kind === 'polarArea' ? 0 : 6),
      };
    }
    if (kind === 'line' || kind === 'radar') {
      return {
        ...ds,
        // Una línea superpuesta a barras se dibuja encima.
        ...(kind === 'line' && type !== 'line' ? set('order', -1) : {}),
        ...set('borderColor', c),
        ...set('backgroundColor', withAlpha(c, kind === 'radar' ? 0.2 : 0.12)),
        ...set('pointBackgroundColor', c),
        ...set('pointBorderColor', theme.surface),
        ...set('fill', kind === 'radar' ? true : opts.area ? 'origin' : false),
      };
    }
    if (kind === 'scatter' || kind === 'bubble') {
      return { ...ds, ...set('backgroundColor', withAlpha(c, 0.6)), ...set('borderColor', c) };
    }
    return { ...ds, ...set('backgroundColor', c), ...set('borderColor', c), ...set('hoverBackgroundColor', withAlpha(c, 0.85)) };
  });
  return { ...data, datasets };
}

export interface BuildOptionsInput {
  type: string;
  theme: JvChartTheme;
  format: (v: number) => string;
  stacked?: boolean;
  horizontal?: boolean;
  hideLegend?: boolean;
  datasetCount: number;
}

/** Opciones por defecto de jv-ui para cada tipo de gráfico. */
export function buildDefaultOptions(i: BuildOptionsInput): AnyRecord {
  const { theme, format } = i;
  const font = { family: theme.font, size: 12 };
  const valueOf = (ctx: AnyRecord): number => {
    const parsed = ctx.parsed as number | AnyRecord;
    if (typeof parsed === 'number') return parsed;
    if (i.type === 'radar' || i.type === 'polarArea') return (parsed as AnyRecord).r as number;
    return (i.horizontal ? (parsed as AnyRecord).x : (parsed as AnyRecord).y) as number;
  };

  const base: AnyRecord = {
    responsive: true,
    maintainAspectRatio: false,
    color: theme.muted,
    font,
    layout: { padding: 4 },
    plugins: {
      legend: {
        display: !i.hideLegend && (isCircular(i.type) || i.datasetCount > 1),
        position: 'bottom',
        labels: {
          color: theme.muted,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
          padding: 16,
          font,
          // La leyenda sigue el orden de los datasets aunque `order` cambie el de dibujo.
          sort: (a: AnyRecord, b: AnyRecord) =>
            ((a.datasetIndex as number) ?? (a.index as number) ?? 0) - ((b.datasetIndex as number) ?? (b.index as number) ?? 0),
        },
      },
      tooltip: {
        backgroundColor: theme.ink,
        titleColor: theme.surface,
        bodyColor: theme.surface,
        titleFont: { ...font, weight: '600' },
        bodyFont: font,
        padding: 10,
        cornerRadius: 6,
        boxPadding: 4,
        usePointStyle: true,
        itemSort: (a: AnyRecord, b: AnyRecord) => (a.datasetIndex as number) - (b.datasetIndex as number),
        callbacks: {
          label: (ctx: AnyRecord) => {
            const name = ((ctx.dataset as AnyRecord)?.label as string) || (ctx.label as string) || '';
            const v = format(valueOf(ctx));
            return name ? ` ${name}: ${v}` : ` ${v}`;
          },
        },
      },
    },
  };

  if (isCartesian(i.type)) {
    const valueAxis = {
      beginAtZero: true,
      stacked: i.stacked,
      grid: { color: theme.grid, drawTicks: false },
      border: { display: false },
      ticks: { color: theme.muted, font, padding: 8, callback: (v: number | string) => format(Number(v)) },
    };
    const categoryAxis = {
      stacked: i.stacked,
      grid: { display: false },
      border: { color: theme.grid },
      ticks: { color: theme.muted, font, padding: 6 },
    };
    return deepMerge(base, {
      indexAxis: i.horizontal ? 'y' : 'x',
      interaction: { mode: 'index', intersect: false },
      scales: i.horizontal ? { x: valueAxis, y: categoryAxis } : { x: categoryAxis, y: valueAxis },
      elements: {
        line: { tension: 0.35, borderWidth: 2 },
        point: { radius: 0, hoverRadius: 4, hitRadius: 8 },
        bar: { borderRadius: 6, borderSkipped: i.stacked ? 'start' : false, maxBarThickness: 48 },
      },
    });
  }

  if (i.type === 'radar' || i.type === 'polarArea') {
    return deepMerge(base, {
      scales: {
        r: {
          beginAtZero: true,
          grid: { color: theme.grid },
          angleLines: { color: theme.grid },
          pointLabels: { color: theme.muted, font },
          ticks: { color: theme.muted, backdropColor: 'transparent', font: { ...font, size: 10 }, callback: (v: number) => format(Number(v)) },
        },
      },
      elements: { line: { borderWidth: 2 }, point: { radius: 3 } },
    });
  }

  // pie / doughnut
  return deepMerge(base, { cutout: i.type === 'doughnut' ? '68%' : 0 });
}

/**
 * Resuelve `var(--token)` en los colores de los datasets con los valores actuales del elemento,
 * para poder usar tokens de jv-ui como colores y que sigan al tema claro/oscuro.
 */
export function resolveCssVarColors<D extends { datasets: DatasetLike[] }>(data: D, resolve: (name: string) => string): D {
  const fix = (v: unknown): unknown => {
    if (typeof v === 'string' && v.includes('var(')) {
      return v.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/g, (_m, name: string, fb?: string) => resolve(name) || (fb ?? '').trim());
    }
    if (Array.isArray(v)) return v.map(fix);
    return v;
  };
  const datasets = data.datasets.map((ds) => {
    const out: AnyRecord = { ...ds };
    for (const [k, v] of Object.entries(ds)) if (/color/i.test(k)) out[k] = fix(v);
    return out as DatasetLike;
  });
  return { ...data, datasets };
}
