import { describe, expect, it } from 'vitest';
import { canNavigateTo, findNavigable, stepStatus, type NavState } from './stepper-logic.js';

const s = (n: number, overrides: Record<number, { disabled?: boolean; error?: boolean }> = {}) =>
  Array.from({ length: n }, (_, i) => ({ disabled: false, error: false, ...overrides[i] }));

describe('canNavigateTo', () => {
  it('modo libre: cualquier paso habilitado excepto el actual', () => {
    const st: NavState = { steps: s(4, { 2: { disabled: true } }), active: 0, maxVisited: 0, linear: false };
    expect(canNavigateTo(st, 3)).toBe(true);
    expect(canNavigateTo(st, 2)).toBe(false);
    expect(canNavigateTo(st, 0)).toBe(false);
    expect(canNavigateTo(st, 9)).toBe(false);
  });

  it('modo lineal: atrás, el siguiente o pasos ya visitados', () => {
    const st: NavState = { steps: s(5), active: 1, maxVisited: 3, linear: true };
    expect(canNavigateTo(st, 0)).toBe(true);
    expect(canNavigateTo(st, 2)).toBe(true);
    expect(canNavigateTo(st, 3)).toBe(true);
    expect(canNavigateTo(st, 4)).toBe(false);
  });
});

describe('findNavigable', () => {
  it('salta pasos deshabilitados', () => {
    const st: NavState = { steps: s(4, { 1: { disabled: true } }), active: 0, maxVisited: 0, linear: false };
    expect(findNavigable(st, 1)).toBe(2);
    expect(findNavigable(st, -1)).toBe(-1);
  });

  it('en lineal no salta por encima de un deshabilitado más allá del siguiente', () => {
    const st: NavState = { steps: s(4, { 1: { disabled: true } }), active: 0, maxVisited: 0, linear: true };
    expect(findNavigable(st, 1)).toBe(-1);
  });
});

describe('stepStatus', () => {
  it('calcula el estado visual de cada paso', () => {
    const st = { steps: s(5, { 1: { error: true }, 4: { disabled: true } }), active: 2 };
    expect([0, 1, 2, 3, 4].map((i) => stepStatus(st, i))).toEqual([
      'completed',
      'error',
      'active',
      'upcoming',
      'disabled',
    ]);
  });
});
