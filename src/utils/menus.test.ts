// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { computeMenuPosition } from './floating.js';
import { Typeahead, nextEnabled } from './list-navigation.js';

const viewport = { width: 1000, height: 800 };
const menu = { width: 200, height: 240 };

describe('computeMenuPosition', () => {
  it('se abre debajo y alineado al inicio si cabe', () => {
    const r = computeMenuPosition({ top: 100, left: 50, width: 200, height: 40 }, menu, viewport);
    expect(r).toMatchObject({ side: 'bottom', top: 144, left: 50 });
  });

  it('se abre encima si abajo no cabe', () => {
    const r = computeMenuPosition({ top: 700, left: 50, width: 200, height: 40 }, menu, viewport);
    expect(r).toMatchObject({ side: 'top', top: 456 });
  });

  it('limita la altura al hueco cuando no cabe en ningún lado', () => {
    const r = computeMenuPosition({ top: 100, left: 0, width: 200, height: 40 }, { width: 200, height: 900 }, { width: 1000, height: 300 });
    expect(r.side).toBe('bottom');
    expect(r.maxHeight).toBe(148);
  });

  it('con overlap tapa el disparador antes que recortarse', () => {
    const anchor = { top: 250, left: 0, width: 200, height: 40 };
    const low = { width: 1000, height: 600 };
    expect(computeMenuPosition(anchor, { width: 200, height: 350 }, low, { overlap: true }).top).toBe(242);
    expect(computeMenuPosition(anchor, { width: 200, height: 900 }, low, { overlap: true })).toMatchObject({ top: 8, maxHeight: 584 });
    expect(computeMenuPosition(anchor, { width: 200, height: 100 }, low, { overlap: true }).top).toBe(294);
  });

  it('respeta la altura máxima pedida', () => {
    const r = computeMenuPosition({ top: 700, left: 0, width: 200, height: 40 }, { width: 200, height: 900 }, viewport, { maxHeight: 240 });
    expect(r).toMatchObject({ side: 'top', maxHeight: 240, top: 456 });
  });

  it('alinea al final y no se sale de la pantalla', () => {
    const anchor = { top: 100, left: 900, width: 90, height: 40 };
    expect(computeMenuPosition(anchor, menu, viewport, { align: 'end' }).left).toBe(790);
    expect(computeMenuPosition(anchor, menu, viewport).left).toBe(792);
    expect(computeMenuPosition({ ...anchor, left: 0 }, menu, viewport, { align: 'end' }).left).toBe(8);
  });
});

describe('nextEnabled', () => {
  it('salta los deshabilitados y da la vuelta', () => {
    expect(nextEnabled([false, true, false], 0, 1)).toBe(2);
    expect(nextEnabled([false, true, false], 2, 1)).toBe(0);
    expect(nextEnabled([true, false, false], 1, -1)).toBe(2);
    expect(nextEnabled([true, true], 0, 1)).toBe(-1);
    expect(nextEnabled([], 0, 1)).toBe(-1);
  });
});

describe('Typeahead', () => {
  const labels = ['Madrid', 'Málaga', 'Sevilla', 'Murcia'];
  const enabled = labels.map(() => false);

  it('acumula letras y no distingue acentos', () => {
    const t = new Typeahead();
    expect(t.find('m', labels, enabled, -1)).toBe(0);
    expect(t.find('a', labels, enabled, 0)).toBe(0);
    expect(t.find('l', labels, enabled, 0)).toBe(1);
  });

  it('repetir la letra recorre las coincidencias', () => {
    const t = new Typeahead();
    expect(t.find('m', labels, enabled, -1)).toBe(0);
    expect(t.find('m', labels, enabled, 0)).toBe(1);
    expect(t.find('m', labels, enabled, 1)).toBe(3);
  });

  it('ignora los deshabilitados', () => {
    expect(new Typeahead().find('m', labels, [true, false, false, false], -1)).toBe(1);
  });
});
