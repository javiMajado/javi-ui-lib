export type JvThemeMode = 'light' | 'dark' | 'system';

const THEME_ATTR = 'data-theme';

function getDefaultTarget(): HTMLElement | null {
  return typeof document !== 'undefined' ? document.documentElement : null;
}

/**
 * Aplica un tema ('light' | 'dark' | 'system') sobre un elemento destino (por defecto document.documentElement).
 */
export function setTheme(mode: JvThemeMode, target: HTMLElement | null = getDefaultTarget()): void {
  target?.setAttribute(THEME_ATTR, mode);
}

/**
 * Obtiene el tema actual configurado en el elemento destino.
 */
export function getTheme(target: HTMLElement | null = getDefaultTarget()): JvThemeMode {
  const attr = target?.getAttribute(THEME_ATTR);
  if (attr === 'dark' || attr === 'light' || attr === 'system') {
    return attr;
  }
  return 'light';
}

/**
 * Alterna entre 'light' y 'dark' (si estaba en 'system', resuelve según prefers-color-scheme).
 */
export function toggleTheme(target: HTMLElement | null = getDefaultTarget()): JvThemeMode {
  const current = getTheme(target);
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  const isDarkNow = current === 'dark' || (current === 'system' && prefersDark);
  const next: JvThemeMode = isDarkNow ? 'light' : 'dark';
  setTheme(next, target);
  return next;
}
