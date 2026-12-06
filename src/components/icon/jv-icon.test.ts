// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './jv-icon.js';
import { registerIcons } from '../../icons/icon-registry.js';
import type { JvIcon } from './jv-icon.js';

async function mount(attrs: Record<string, string>): Promise<JvIcon> {
  const el = document.createElement('jv-icon');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('<jv-icon>', () => {
  it('pinta un icono del set base como SVG con currentColor', async () => {
    const el = await mount({ name: 'check' });
    const svg = el.shadowRoot!.querySelector('svg')!;
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('es decorativo sin label y accesible con label', async () => {
    const deco = await mount({ name: 'x' });
    expect(deco.getAttribute('aria-hidden')).toBe('true');
    const named = await mount({ name: 'x', label: 'Cerrar' });
    expect(named.getAttribute('role')).toBe('img');
    expect(named.getAttribute('aria-label')).toBe('Cerrar');
    expect(named.hasAttribute('aria-hidden')).toBe(false);
  });

  it('traduce los tamaños a la variable CSS', async () => {
    expect((await mount({ name: 'x', size: 'lg' })).style.getPropertyValue('--jv-icon-size')).toBe('24px');
    expect((await mount({ name: 'x', size: '18' })).style.getPropertyValue('--jv-icon-size')).toBe('18px');
    expect((await mount({ name: 'x', size: '2rem' })).style.getPropertyValue('--jv-icon-size')).toBe('2rem');
  });

  it('se repinta cuando el icono se registra después de montarse', async () => {
    const el = await mount({ name: 'mi-logo' });
    expect(el.shadowRoot!.querySelector('svg')).toBeNull();
    registerIcons({ MiLogo: [['circle', { cx: 12, cy: 12, r: 10 }]] });
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('circle')?.getAttribute('r')).toBe('10');
  });
});
