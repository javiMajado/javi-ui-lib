import { describe, expect, it } from 'vitest';
import { contrast, darkTone, DEFAULT_THEME, parseHex, textOn, themeCss } from './docs-theme.js';

const css = (change: object) => themeCss({ ...DEFAULT_THEME, ...change });

describe('tema de la web', () => {
  it('lee colores escritos a mano', () => {
    expect([parseHex('#0F766E'), parseHex('abc'), parseHex('rojo'), parseHex('#12345')]).toEqual(['#0f766e', '#aabbcc', '', '']);
  });

  it('solo escribe lo que cambia', () => {
    expect(css({})).toBe('');
    expect(css({ radius: 4 })).toBe(':root {\n  --jv-radius-sm: 3px;\n  --jv-radius-md: 4px;\n  --jv-radius-lg: 6px;\n}');
    expect(css({ secondary: '#7c3aed' })).not.toContain('--jv-primary');
  });

  it('da al modo oscuro un tono que se distingue del fondo', () => {
    const out = css({ primary: '#18181b' });
    expect(out).toContain(`[data-theme='dark'] {\n  --jv-primary: ${darkTone('#18181b')};`);
    expect(out).toContain("[data-theme='system']");
    expect(contrast(darkTone('#18181b'), '#1e293b')).toBeGreaterThanOrEqual(2.3);
    expect(css({ primaryDark: '#22d3ee' })).toContain('--jv-primary: #22d3ee;');
  });

  it('con un color claro cambia el texto de encima y el que va sobre blanco', () => {
    expect([textOn('#4338ca'), textOn('#facc15')]).toEqual(['#ffffff', '#0f172a']);
    const out = css({ primary: '#facc15' });
    expect(out).toContain('--jv-on-primary: #0f172a;');
    const text = /--jv-primary-text: (#\w+)/.exec(out)![1];
    expect(contrast(text, '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
});
