import { describe, expect, it } from 'vitest';
import { resolveCssVarColors, buildDefaultOptions, colorizeData as colorizeTyped, deepMerge, FALLBACK_THEME, makeFormatter, withAlpha } from './chart-theme.js';

const theme = FALLBACK_THEME;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const colorizeData = (...a: Parameters<typeof colorizeTyped>): any => colorizeTyped(...a);
const fmt = makeFormatter('es-ES');

describe('withAlpha', () => {
  it('convierte hex y rgb a rgba', () => {
    expect(withAlpha('#4338ca', 0.5)).toBe('rgba(67, 56, 202, 0.5)');
    expect(withAlpha('#fff', 0.1)).toBe('rgba(255, 255, 255, 0.1)');
    expect(withAlpha('rgb(1, 2, 3)', 0.2)).toBe('rgba(1, 2, 3, 0.2)');
    expect(withAlpha('oklch(0.6 0.2 260)', 0.3)).toBe('color-mix(in srgb, oklch(0.6 0.2 260) 30%, transparent)');
  });
});

describe('makeFormatter', () => {
  it('formatea en español', () => {
    expect(makeFormatter('es-ES', 'currency')(12500)).toMatch(/12\.500\s€/);
    expect(makeFormatter('es-ES', 'percent')(0.256)).toMatch(/25,6\s%/);
    expect(fmt(1234.5)).toBe('1234,5');
    expect(fmt(NaN)).toBe('');
  });
});

describe('deepMerge', () => {
  it('mezcla objetos, sustituye arrays y no muta', () => {
    const base = { a: { b: 1, c: 2 }, list: [1, 2] };
    const out = deepMerge(base, { a: { c: 3 }, list: [9] });
    expect(out).toEqual({ a: { b: 1, c: 3 }, list: [9] });
    expect(base.a.c).toBe(2);
  });
});

describe('colorizeData', () => {
  it('colorea cada dataset con la paleta sin pisar colores propios ni mutar', () => {
    const input = { labels: ['a', 'b'], datasets: [{ data: [1, 2] }, { data: [3, 4], backgroundColor: 'red' }] };
    const out = colorizeData('bar', input, theme);
    expect(out.datasets[0].backgroundColor).toBe(theme.palette[0]);
    expect(out.datasets[1].backgroundColor).toBe('red');
    expect(out.datasets[1].borderColor).toBe(theme.palette[1]);
    expect(input.datasets[0]).toEqual({ data: [1, 2] });
  });

  it('en tartas usa un color por porción y en líneas rellena solo con area', () => {
    const pie = colorizeData('doughnut', { labels: ['a', 'b', 'c'], datasets: [{ data: [1, 2, 3] }] }, theme);
    expect(pie.datasets[0].backgroundColor).toEqual(theme.palette.slice(0, 3));
    const line = colorizeData('line', { datasets: [{ data: [1] }] }, theme);
    expect(line.datasets[0].fill).toBe(false);
    expect(colorizeData('line', { datasets: [{ data: [1] }] }, theme, { area: true }).datasets[0].fill).toBe('origin');
  });

  it('respeta el tipo por dataset en gráficos mixtos', () => {
    const out = colorizeData('bar', { datasets: [{ data: [1] }, { type: 'line', data: [2] }] }, theme);
    expect(out.datasets[1].fill).toBe(false);
    expect(out.datasets[0].hoverBackgroundColor).toBeDefined();
  });
});

describe('buildDefaultOptions', () => {
  const opts = (type: string, extra = {}) =>
    buildDefaultOptions({ type, theme, format: fmt, datasetCount: 1, ...extra }) as Record<string, any>;

  it('gráficos cartesianos: ejes con tokens, horizontal y apilado', () => {
    const o = opts('bar', { stacked: true, horizontal: true });
    expect(o.indexAxis).toBe('y');
    expect(o.scales.x.stacked).toBe(true);
    expect(o.scales.x.grid.color).toBe(theme.grid);
    expect(o.scales.y.grid.display).toBe(false);
    expect(o.scales.x.ticks.callback(2500)).toBe('2500');
  });

  it('leyenda solo con varias series o en tartas', () => {
    expect(opts('line').plugins.legend.display).toBe(false);
    expect(opts('line', { datasetCount: 2 }).plugins.legend.display).toBe(true);
    expect(opts('pie').plugins.legend.display).toBe(true);
    expect(opts('pie', { hideLegend: true }).plugins.legend.display).toBe(false);
  });

  it('tooltip formatea el valor de la serie', () => {
    const label = opts('bar').plugins.tooltip.callbacks.label;
    expect(label({ dataset: { label: 'Ventas' }, parsed: { x: 0, y: 1500.5 } })).toBe(' Ventas: 1500,5');
    expect(opts('doughnut').cutout).toBe('68%');
    expect(opts('radar').scales.r.grid.color).toBe(theme.grid);
  });
});

describe('resolveCssVarColors', () => {
  it('sustituye var(--x) en propiedades de color, también en arrays, con fallback', () => {
    const vars: Record<string, string> = { '--a': '#111111', '--b': 'rgb(1, 2, 3)' };
    const out = resolveCssVarColors(
      { datasets: [{ data: [1, 2], backgroundColor: ['var(--a)', 'var(--nope, #fff)'], borderColor: 'var(--b)', label: 'var(--a)' }] },
      (n) => vars[n] ?? ''
    ) as any;
    expect(out.datasets[0].backgroundColor).toEqual(['#111111', '#fff']);
    expect(out.datasets[0].borderColor).toBe('rgb(1, 2, 3)');
    expect(out.datasets[0].label).toBe('var(--a)');
  });
  it('dibuja encima las líneas superpuestas a barras', () => {
    const out = colorizeData('bar', { datasets: [{ data: [1] }, { type: 'line', data: [2] }] }, theme);
    expect(out.datasets[1].order).toBe(-1);
  });
});

describe('orden de leyenda y tooltip', () => {
  it('siguen el orden de los datasets', () => {
    const o = buildDefaultOptions({ type: 'bar', theme, format: fmt, datasetCount: 2 }) as any;
    const items = [{ datasetIndex: 1 }, { datasetIndex: 0 }];
    expect([...items].sort(o.plugins.legend.labels.sort).map((x) => x.datasetIndex)).toEqual([0, 1]);
    expect([...items].sort(o.plugins.tooltip.itemSort).map((x) => x.datasetIndex)).toEqual([0, 1]);
  });
});
