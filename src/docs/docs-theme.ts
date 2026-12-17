/** Tema elegido en la web: calcula los tonos que faltan y escribe el CSS, el mismo que se aplica y se copia. */

export interface DocsTheme {
  primary: string;
  secondary: string;
  /** Principal en modo oscuro. Vacío: se calcula. */
  primaryDark: string;
  /** Radio medio, en píxeles. */
  radius: number;
  /** Usar el principal como primer color de los gráficos. */
  charts: boolean;
}

export const DEFAULT_THEME: DocsTheme = { primary: '#4338ca', secondary: '#0f766e', primaryDark: '', radius: 8, charts: false };

/** Superficie oscura de `tokens.css`, sobre la que tiene que destacar el color. */
const SURFACE_DARK = '#1e293b';
const INK = '#0f172a';
const WHITE = '#ffffff';

/** `#abc` o `abcdef` → `#aabbcc`. Vacío si no es un color. */
export function parseHex(text: string): string {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim());
  if (!m) return '';
  const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
  return `#${h.toLowerCase()}`;
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function mix(a: string, b: string, amount: number): string {
  const to = channels(b);
  const out = channels(a).map((v, i) => Math.round(v + (to[i] - v) * amount));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Luminancia relativa de WCAG. */
function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste entre dos colores, de 1 a 21. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Acerca el color a `to` hasta que se distinga de `from`. */
function until(color: string, to: string, from: string, ratio: number): string {
  for (let i = 0; i <= 20; i++) {
    const next = mix(color, to, i / 20);
    if (contrast(next, from) >= ratio) return next;
  }
  return to;
}

/** Texto que se lee sobre el color: blanco y, si no basta, tinta. */
export function textOn(color: string): string {
  const white = contrast(color, WHITE);
  return white >= 4.5 || white >= contrast(color, INK) ? WHITE : INK;
}

/** El mismo color, aclarado lo justo para que se vea en modo oscuro. */
export const darkTone = (color: string) => until(color, WHITE, SURFACE_DARK, 2.3);

const block = (selector: string, lines: string[], indent = '') =>
  `${indent}${selector} {\n${lines.map((l) => `${indent}  ${l}`).join('\n')}\n${indent}}`;

/** CSS para pegar después de `tokens.css`. Solo lleva lo que cambia; vacío si no cambia nada. */
export function themeCss(theme: DocsTheme): string {
  const light: string[] = [];
  const dark: string[] = [];

  for (const name of ['primary', 'secondary'] as const) {
    const own = name === 'primary' ? theme.primaryDark : '';
    const changed = theme[name] !== DEFAULT_THEME[name];
    if (!changed && !own) continue;
    const day = theme[name];
    const night = own || darkTone(day);
    if (changed) light.push(`--jv-${name}: ${day};`);
    dark.push(`--jv-${name}: ${night};`);
    if (textOn(day) !== WHITE || textOn(night) !== WHITE) {
      light.push(`--jv-on-${name}: ${textOn(day)};`);
      dark.push(`--jv-on-${name}: ${textOn(night)};`);
    }
    // Un color claro no se lee como texto sobre blanco: se oscurece solo para el texto.
    const text = until(day, INK, WHITE, 4.8);
    if (text !== day) {
      light.push(`--jv-${name}-text: ${text};`);
      dark.push(`--jv-${name}-text: color-mix(in srgb, var(--jv-${name}) ${name === 'primary' ? 45 : 60}%, white);`);
    }
    if (name === 'primary' && theme.charts) {
      light.push(`--jv-chart-1: ${day};`);
      dark.push(`--jv-chart-1: ${mix(night, WHITE, 0.3)};`);
    }
  }
  if (theme.radius !== DEFAULT_THEME.radius) {
    const r = theme.radius;
    light.push(`--jv-radius-sm: ${Math.round(r * 0.75)}px;`, `--jv-radius-md: ${r}px;`, `--jv-radius-lg: ${Math.round(r * 1.5)}px;`);
  }

  const parts: string[] = [];
  if (light.length) parts.push(block(':root', light));
  if (dark.length) {
    parts.push(block("[data-theme='dark']", dark));
    parts.push(`/* Solo si usas setTheme('system') */\n@media (prefers-color-scheme: dark) {\n${block("[data-theme='system']", dark, '  ')}\n}`);
  }
  return parts.join('\n\n');
}

// ---------- Tema de la web ----------

let current: DocsTheme = { ...DEFAULT_THEME };
export const docsTheme = () => current;

/** Aplica el tema a toda la web y avisa con `docs-theme`. */
export function setDocsTheme(theme: DocsTheme): void {
  current = theme;
  let style = document.getElementById('docs-theme');
  if (!style) {
    style = document.createElement('style');
    style.id = 'docs-theme';
  }
  style.textContent = themeCss(theme);
  document.head.append(style); // al final, detrás de tokens.css
  // Los gráficos releen los colores cuando cambia el estilo de <html>.
  document.documentElement.style.setProperty('--docs-theme', String(performance.now()));
  window.dispatchEvent(new CustomEvent('docs-theme'));
}
