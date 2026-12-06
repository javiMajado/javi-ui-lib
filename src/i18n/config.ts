import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { en } from './en.js';
import { es } from './es.js';
import type { DeepPartial, JvStrings } from './types.js';

/**
 * Configuración global de idioma de jv-ui-kit.
 *
 *   configureJvUi({ locale: 'en-GB' });                                  // textos en inglés, números en en-GB
 *   configureJvUi({ strings: { table: { search: 'Filtrar clientes…' } } }); // cambiar textos sueltos
 *   configureJvUi({ locale: 'auto' });                                   // idioma de <html lang> o del navegador
 *
 * Vive en globalThis para que varias copias de la librería compartan la misma configuración.
 */

export interface JvUiConfigOptions {
  /** Etiqueta BCP 47 ('es-ES', 'en', 'pt-BR'…) o 'auto'. Controla textos y formato de números. */
  locale?: string;
  /** Textos a sobrescribir sobre el catálogo del idioma. */
  strings?: DeepPartial<JvStrings>;
}

type Listener = () => void;

interface State {
  locale: string;
  overrides: DeepPartial<JvStrings>;
  strings: JvStrings;
  catalogs: Map<string, JvStrings>;
  listeners: Set<Listener>;
}

const KEY = Symbol.for('jv-ui.config');

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function merge<T>(base: T, patch: unknown): T {
  if (!isObject(base) || !isObject(patch)) return (patch === undefined ? base : patch) as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    out[k] = isObject(v) && isObject(out[k]) ? merge(out[k], v) : v;
  }
  return out as T;
}

function state(): State {
  const g = globalThis as typeof globalThis & { [KEY]?: State };
  return (g[KEY] ??= {
    locale: 'es-ES',
    overrides: {},
    strings: es,
    catalogs: new Map<string, JvStrings>([
      ['es', es],
      ['en', en],
    ]),
    listeners: new Set(),
  });
}

function detectLocale(): string {
  const fromHtml = typeof document !== 'undefined' ? document.documentElement.lang : '';
  const fromNav = typeof navigator !== 'undefined' ? navigator.language : '';
  return fromHtml || fromNav || 'es-ES';
}

/** Busca el catálogo más concreto: 'pt-BR' → 'pt-br' → 'pt' → español. */
export function resolveCatalog(locale: string, catalogs: Map<string, JvStrings> = state().catalogs): JvStrings {
  const tag = locale.toLowerCase();
  return catalogs.get(tag) ?? catalogs.get(tag.split('-')[0]) ?? catalogs.get('es') ?? es;
}

function rebuild() {
  const s = state();
  s.strings = merge(resolveCatalog(s.locale), s.overrides);
  for (const l of s.listeners) l();
}

export function configureJvUi(options: JvUiConfigOptions): void {
  const s = state();
  if (options.locale) s.locale = options.locale === 'auto' ? detectLocale() : options.locale;
  if (options.strings) s.overrides = merge(s.overrides, options.strings);
  rebuild();
}

/** Añade (o amplía) el catálogo de un idioma: registerJvLocale('pt', { … }). */
export function registerJvLocale(lang: string, strings: DeepPartial<JvStrings>): void {
  const s = state();
  const key = lang.toLowerCase();
  s.catalogs.set(key, merge(s.catalogs.get(key) ?? s.catalogs.get('en') ?? en, strings));
  rebuild();
}

/** Vuelve a la configuración por defecto (español, sin textos sobrescritos). */
export function resetJvUiConfig(): void {
  const s = state();
  s.locale = 'es-ES';
  s.overrides = {};
  rebuild();
}

export const getLocale = (): string => state().locale;
export const getStrings = (): JvStrings => state().strings;

export function onJvUiConfigChange(listener: Listener): () => void {
  state().listeners.add(listener);
  return () => state().listeners.delete(listener);
}

/** Controlador de Lit: da acceso a los textos y repinta el componente al cambiar el idioma. */
export class I18nController implements ReactiveController {
  private unsubscribe?: () => void;

  constructor(private readonly host: ReactiveControllerHost, private readonly onChange?: () => void) {
    host.addController(this);
  }

  get t(): JvStrings {
    return getStrings();
  }

  get locale(): string {
    return getLocale();
  }

  hostConnected(): void {
    this.unsubscribe = onJvUiConfigChange(() => {
      this.onChange?.();
      this.host.requestUpdate();
    });
  }

  hostDisconnected(): void {
    this.unsubscribe?.();
  }
}
