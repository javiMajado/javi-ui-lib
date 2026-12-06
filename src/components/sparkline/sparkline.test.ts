// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { sparkGeometry } from './sparkline-path.js';
import './jv-sparkline.js';
import type { JvSparkline } from './jv-sparkline.js';

describe('sparkGeometry', () => {
  it('escala los valores al alto disponible (y invertido)', () => {
    const g = sparkGeometry([0, 10], 100, 20, { pad: 0 });
    expect(g.points).toEqual([{ x: 0, y: 20 }, { x: 100, y: 0 }]);
    expect(g.line).toBe('M0 20 L100 0');
    expect(g.area.endsWith('Z')).toBe(true);
  });
  it('maneja series vacías, un solo valor y valores iguales', () => {
    expect(sparkGeometry([], 100, 20).line).toBe('');
    expect(sparkGeometry([5], 100, 20, { pad: 0 }).points[0].x).toBe(50);
    expect(sparkGeometry([3, 3, 3], 100, 20).points.every((p) => Number.isFinite(p.y))).toBe(true);
  });
  it('barras desde la base', () => {
    const g = sparkGeometry([0, 5, 10], 90, 20, { pad: 0, min: 0 });
    expect(g.bars).toHaveLength(3);
    expect(g.bars[2].h).toBe(20);
  });
});

describe('<jv-sparkline>', () => {
  it('acepta valores en texto y genera una etiqueta accesible', async () => {
    document.body.innerHTML = '<jv-sparkline values="3, 6, 9"></jv-sparkline>';
    const el = document.querySelector('jv-sparkline') as JvSparkline;
    await el.updateComplete;
    expect(el.values).toEqual([3, 6, 9]);
    expect(el.shadowRoot!.querySelector('svg')!.getAttribute('aria-label')).toBe('Tendencia de 3 a 9');
    expect(el.shadowRoot!.querySelectorAll('path')).toHaveLength(2);
  });
});
