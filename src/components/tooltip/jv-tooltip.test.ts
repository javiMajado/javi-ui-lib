// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { computeTooltipPosition } from './jv-tooltip.js';
import type { JvTooltip } from './jv-tooltip.js';

const vp = { width: 1000, height: 800 };
const tip = { width: 100, height: 30 };

describe('computeTooltipPosition', () => {
  it('coloca el tooltip encima y centrado', () => {
    const r = computeTooltipPosition({ top: 400, left: 450, width: 100, height: 40 }, tip, vp, 'top');
    expect(r).toEqual({ placement: 'top', top: 362, left: 450 });
  });

  it('cambia al lado opuesto si no cabe', () => {
    const r = computeTooltipPosition({ top: 10, left: 450, width: 100, height: 40 }, tip, vp, 'top');
    expect(r.placement).toBe('bottom');
    expect(r.top).toBe(58);
  });

  it('lo mantiene dentro del viewport horizontalmente', () => {
    const r = computeTooltipPosition({ top: 400, left: 0, width: 20, height: 20 }, tip, vp, 'top');
    expect(r.left).toBe(8);
  });
});

describe('<jv-tooltip>', () => {
  it('describe el disparador para lectores de pantalla', async () => {
    document.body.innerHTML = '<jv-tooltip text="Guardar cambios"><button>Guardar</button></jv-tooltip>';
    const el = document.querySelector('jv-tooltip') as JvTooltip;
    await el.updateComplete;
    expect(document.querySelector('button')!.getAttribute('aria-description')).toBe('Guardar cambios');
  });

  it('se abre al enfocar tras el retardo y se cierra con Escape', async () => {
    document.body.innerHTML = '<jv-tooltip text="Hola" delay="10"><button>B</button></jv-tooltip>';
    const el = document.querySelector('jv-tooltip') as JvTooltip;
    await el.updateComplete;
    el.dispatchEvent(new FocusEvent('focusin'));
    expect(el.open).toBe(false);
    await new Promise((r) => setTimeout(r, 30));
    expect(el.open).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(el.open).toBe(false);
  });

  it('no se abre si está deshabilitado', async () => {
    document.body.innerHTML = '<jv-tooltip text="Hola" delay="0" disabled><button>B</button></jv-tooltip>';
    const el = document.querySelector('jv-tooltip') as JvTooltip;
    await el.updateComplete;
    el.show();
    expect(el.open).toBe(false);
  });
});
