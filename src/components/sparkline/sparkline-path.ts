/** Geometría de la sparkline, separada del componente para poder testearla. */
export interface SparkGeometry {
  line: string;
  area: string;
  points: Array<{ x: number; y: number }>;
  bars: Array<{ x: number; y: number; w: number; h: number }>;
}

export function sparkGeometry(
  values: readonly number[],
  width: number,
  height: number,
  opts: { min?: number; max?: number; pad?: number } = {}
): SparkGeometry {
  const pad = opts.pad ?? 2;
  const vals = values.filter((v) => Number.isFinite(v));
  if (!vals.length) return { line: '', area: '', points: [], bars: [] };
  const min = opts.min ?? Math.min(...vals);
  const max = opts.max ?? Math.max(...vals);
  const range = max - min || 1;
  const innerH = height - pad * 2;
  const y = (v: number) => pad + innerH - ((v - min) / range) * innerH;
  const n = vals.length;
  const step = n > 1 ? (width - pad * 2) / (n - 1) : 0;
  const points = vals.map((v, i) => ({ x: n > 1 ? pad + i * step : width / 2, y: y(v) }));
  const r = (x: number) => Math.round(x * 100) / 100;
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${r(p.x)} ${r(p.y)}`).join(' ');
  const area = `${line} L${r(points[n - 1].x)} ${height - pad} L${r(points[0].x)} ${height - pad} Z`;
  const slot = (width - pad * 2) / n;
  const bw = Math.max(1, slot * 0.7);
  const base = y(Math.max(min, Math.min(0, max)));
  const bars = vals.map((v, i) => {
    const top = y(v);
    return { x: r(pad + i * slot + (slot - bw) / 2), y: r(Math.min(top, base)), w: r(bw), h: r(Math.max(1, Math.abs(base - top))) };
  });
  return { line, area, points, bars };
}
