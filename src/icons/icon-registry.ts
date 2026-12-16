/**
 * Registro global de iconos de jv-ui.
 *
 * - Formato de icono compatible con Lucide (`[tag, attrs][]`), así que cualquier icono de
 *   `lucide` se puede registrar tal cual.
 * - Los nombres se normalizan a kebab-case: `ChevronDown`, `chevronDown` y `chevron-down`
 *   apuntan al mismo icono.
 * - Es un singleton en `globalThis`: si en una app conviven dos copias de la librería,
 *   ambas comparten el mismo registro.
 */

export type JvIconAttrs = Readonly<Record<string, string | number | undefined>>;
export type JvIconNode = ReadonlyArray<readonly [tag: string, attrs: JvIconAttrs]>;
export type JvIconSet = Readonly<Record<string, JvIconNode>>;

/** Resuelve un nombre de icono que no está registrado (p. ej. otro set de iconos). */
export type JvIconResolver = (name: string) => JvIconNode | undefined;

type Listener = () => void;

export function toIconName(key: string): string {
  return key
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/** Segundo intento de búsqueda, sin guiones: `ArrowDownAZ` y `arrow-down-a-z` son el mismo icono. */
const compact = (iconName: string): string => iconName.replace(/-/g, '');

export class IconRegistry {
  private readonly icons = new Map<string, JvIconNode>();
  private readonly compactIcons = new Map<string, JvIconNode>();
  private readonly resolvers: JvIconResolver[] = [];
  private readonly listeners = new Set<Listener>();

  register(set: JvIconSet): void {
    let changed = false;
    for (const [key, node] of Object.entries(set)) {
      if (!Array.isArray(node)) continue;
      const name = toIconName(key);
      this.icons.set(name, node);
      this.compactIcons.set(compact(name), node);
      changed = true;
    }
    if (changed) this.notify();
  }

  /** Añade un resolver. Devuelve una función para quitarlo. */
  addResolver(resolver: JvIconResolver): () => void {
    this.resolvers.push(resolver);
    this.notify();
    return () => {
      const i = this.resolvers.indexOf(resolver);
      if (i >= 0) {
        this.resolvers.splice(i, 1);
        this.notify();
      }
    };
  }

  get(name: string): JvIconNode | undefined {
    if (!name) return undefined;
    const key = toIconName(name);
    const hit = this.icons.get(key) ?? this.compactIcons.get(compact(key));
    if (hit) return hit;
    for (const resolve of this.resolvers) {
      const node = resolve(key) ?? resolve(name);
      if (node) return node;
    }
    return undefined;
  }

  has(name: string): boolean {
    return this.get(name) !== undefined;
  }

  /** Nombres registrados (no incluye los que solo resuelven los resolvers). */
  names(): string[] {
    return [...this.icons.keys()].sort();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}

const REGISTRY_KEY = Symbol.for('jv-ui.icon-registry');

function getGlobalRegistry(): IconRegistry {
  const scope = globalThis as typeof globalThis & { [REGISTRY_KEY]?: IconRegistry };
  return (scope[REGISTRY_KEY] ??= new IconRegistry());
}

export const iconRegistry: IconRegistry = getGlobalRegistry();

export const registerIcons = (set: JvIconSet): void => iconRegistry.register(set);
export const addIconResolver = (resolver: JvIconResolver): (() => void) =>
  iconRegistry.addResolver(resolver);
export const getIcon = (name: string): JvIconNode | undefined => iconRegistry.get(name);
export const hasIcon = (name: string): boolean => iconRegistry.has(name);
