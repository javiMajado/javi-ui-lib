import { css, html, nothing, type ReactiveControllerHost, type TemplateResult } from 'lit';
import '../icon/jv-icon.js';
import { FloatingController, type FloatingOptions } from '../../utils/floating.js';
import { Typeahead, nextEnabled } from '../../utils/list-navigation.js';
import { deepActiveElement, tabbables } from '../../utils/overlay.js';

export interface JvDropdownItem {
  label: string;
  /** Lo que llega en `jv-select`. En las que tienen `children` no se usa. */
  value: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
  /** Icono antes del texto. */
  icon?: string;
  /** Atajo de teclado que se muestra a la derecha, como «Ctrl+S». Solo se muestra: no lo escucha. */
  shortcut?: string;
  /** Submenú. Se abre al pasar el ratón, con flecha derecha o con Enter. */
  children?: JvDropdownItem[];
}

type Host = ReactiveControllerHost & HTMLElement & { renderRoot: HTMLElement | DocumentFragment };

export interface MenuSurfaceOptions {
  items: () => JvDropdownItem[];
  label: () => string;
  /** Se ha elegido una opción sin submenú. */
  onSelect: (item: JvDropdownItem) => void;
  /** Hay que cerrar todo el menú (Escape, Tab). */
  onClose: (returnFocus: boolean) => void;
}

export const menuSurfaceStyles = css`
  .menu {
    position: fixed;
    inset: auto;
    margin: 0;
    overflow-y: auto;
    outline: none;
    z-index: var(--jv-z-dropdown, 1000);
    min-width: 190px;
    max-width: min(340px, calc(100vw - 16px));
    padding: 0.35rem;
    color: var(--jv-ink, #0f172a);
    background: var(--jv-surface, #ffffff);
    border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
    border-radius: var(--jv-radius-md, 8px);
    box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
  }

  .item {
    width: 100%;
    text-align: left;
    border: none;
    background: transparent;
    color: var(--jv-ink, #0f172a);
    padding: 0.5rem 0.7rem;
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 500;
    border-radius: var(--jv-radius-sm, 6px);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .item:focus {
    outline: none;
  }

  .item:hover:not(:disabled),
  .item:focus-visible,
  .item.expanded {
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .item.danger {
    color: var(--jv-danger, #dc2626);
  }

  .item.danger:hover:not(:disabled),
  .item.danger:focus-visible {
    background: var(--jv-danger-soft, #fef2f2);
  }

  .item:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .item .icon {
    flex-shrink: 0;
    width: 16px;
    display: inline-flex;
    color: var(--jv-ink-muted, #475569);
  }

  .item.danger .icon {
    color: inherit;
  }

  .item .text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .item .shortcut {
    flex-shrink: 0;
    margin-left: 1rem;
    font-family: inherit;
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--jv-ink-subtle, #64748b);
  }

  .item .chevron {
    flex-shrink: 0;
    margin-right: -0.25rem;
    color: var(--jv-ink-muted, #475569);
  }

  .divider {
    height: 1px;
    background: var(--jv-border-color, #e2e8f0);
    margin: 0.3rem 0;
  }
`;

const hasChildren = (item: JvDropdownItem | undefined): boolean => Boolean(item?.children?.length);

/**
 * Menú de acciones con submenús, compartido por `jv-dropdown` y `jv-context-menu`.
 *
 * Cada nivel abierto es una capa flotante propia. `path` guarda qué opción de cada nivel tiene su
 * submenú abierto. El componente decide cuándo se abre y se cierra; esto pinta, coloca y atiende
 * el teclado: flechas, Inicio, Fin y letras para moverse, flecha derecha o Enter para entrar en un
 * submenú, flecha izquierda o Escape para salir de él.
 */
export class MenuSurface {
  private path: number[] = [];
  private readonly floatings: FloatingController[] = [];
  private readonly typeahead = new Typeahead();
  private pendingFocus: { level: number; target: 'first' | 'last' | 'panel' } | null = null;

  constructor(
    private readonly host: Host,
    private readonly options: MenuSurfaceOptions
  ) {}

  /** Vuelve al estado cerrado (sin submenús abiertos). */
  reset(): void {
    this.path = [];
    this.pendingFocus = null;
  }

  /** Qué enfocar en cuanto se pinte el nivel: la primera opción, la última o el propio menú. */
  focusOnRender(target: 'first' | 'last' | 'panel', level = 0): void {
    this.pendingFocus = { level, target };
  }

  /** Enfoca ya una opción del primer nivel, si el menú está pintado. */
  focusEntry(which: 'first' | 'last'): void {
    const entries = this.entries(0);
    entries[which === 'first' ? 0 : entries.length - 1]?.focus();
  }

  /** Listas de opciones de cada nivel abierto. */
  private levels(): JvDropdownItem[][] {
    const out = [this.options.items()];
    for (const index of this.path) {
      const item = out[out.length - 1][index];
      if (!hasChildren(item)) break;
      out.push(item.children!);
    }
    return out;
  }

  private panel(level: number): HTMLElement | null {
    return this.host.renderRoot.querySelector<HTMLElement>(`.menu[data-level="${level}"]`);
  }

  private itemElement(level: number, index: number): HTMLElement | null {
    return this.panel(level)?.querySelector<HTMLElement>(`.item[data-index="${index}"]`) ?? null;
  }

  /** Opciones por las que se mueve el teclado (en el primer nivel, también las del slot). */
  private entries(level: number): HTMLElement[] {
    const panel = this.panel(level);
    return panel ? tabbables(panel).filter((el) => el !== panel) : [];
  }

  /** Coloca los niveles abiertos. Llamar en `updated()` mientras el menú esté abierto. */
  place(anchor: HTMLElement, options: FloatingOptions): void {
    const count = this.levels().length;
    for (let level = 0; level < count; level++) {
      const panel = this.panel(level);
      if (!panel) continue;
      const floating = (this.floatings[level] ??= new FloatingController(this.host));
      if (level === 0) floating.show(anchor, panel, options);
      else {
        const parent = this.itemElement(level - 1, this.path[level - 1]);
        if (parent) floating.show(parent, panel, { placement: 'side' });
      }
    }
    this.floatings.slice(count).forEach((f) => f.hide());

    if (!this.pendingFocus) return;
    const { level, target } = this.pendingFocus;
    this.pendingFocus = null;
    const entries = this.entries(level);
    const el = target === 'first' ? entries[0] : target === 'last' ? entries[entries.length - 1] : this.panel(level);
    el?.focus();
  }

  /** Deja de seguir el scroll y el tamaño de la ventana. Llamar al cerrar. */
  hide(): void {
    this.floatings.forEach((f) => f.hide());
  }

  /** True si el nodo está en alguno de los niveles del menú. */
  contains(node: EventTarget | null): boolean {
    return node instanceof Element && Boolean(node.closest('.menu[data-level]'));
  }

  private openChild(level: number, index: number, focus: boolean) {
    this.path = [...this.path.slice(0, level), index];
    if (focus) this.pendingFocus = { level: level + 1, target: 'first' };
    this.host.requestUpdate();
  }

  /** Cierra los submenús que cuelgan de `level`. */
  private closeAfter(level: number) {
    if (this.path.length <= level) return;
    this.path = this.path.slice(0, level);
    this.host.requestUpdate();
  }

  private handleClick(e: MouseEvent, level: number, index: number, item: JvDropdownItem) {
    if (item.disabled) return;
    if (!hasChildren(item)) {
      this.options.onSelect(item);
      return;
    }
    const isOpen = this.path[level] === index && this.levels().length > level + 1;
    // detail 0 = pulsado con el teclado: se entra en el submenú.
    if (isOpen && e.detail !== 0) this.closeAfter(level);
    else this.openChild(level, index, e.detail === 0);
  }

  private handlePointerEnter(e: PointerEvent, level: number, index: number, item: JvDropdownItem) {
    if (e.pointerType && e.pointerType !== 'mouse') return; // en táctil se abre al tocar
    if (hasChildren(item) && !item.disabled) {
      if (this.path[level] !== index || this.levels().length <= level + 1) this.openChild(level, index, false);
    } else this.closeAfter(level);
  }

  private handleKeyDown(e: KeyboardEvent, level: number) {
    if (e.key === 'Tab') {
      this.options.onClose(true); // el navegador sigue desde el disparador
      return;
    }
    const target = e.target as HTMLElement;
    if (e.key === 'Escape' || (e.key === 'ArrowLeft' && level > 0)) {
      e.preventDefault();
      e.stopPropagation(); // que no cierre también el modal que lo contiene
      if (level === 0) {
        this.options.onClose(true);
        return;
      }
      const parent = this.path[level - 1];
      this.closeAfter(level - 1);
      this.itemElement(level - 1, parent)?.focus();
      return;
    }
    if (e.key === 'ArrowRight') {
      const index = Number(target.dataset.index);
      const item = this.levels()[level]?.[index];
      if (hasChildren(item) && !item!.disabled) {
        e.preventDefault();
        this.openChild(level, index, true);
      }
      return;
    }
    const entries = this.entries(level);
    const none = entries.map(() => false);
    const current = entries.indexOf(deepActiveElement() as HTMLElement);
    let next = -1;
    if (e.key === 'ArrowDown') next = nextEnabled(none, current, 1);
    else if (e.key === 'ArrowUp') next = nextEnabled(none, current < 0 ? 0 : current, -1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = entries.length - 1;
    else if (Typeahead.accepts(e)) {
      next = this.typeahead.find(e.key, entries.map((el) => el.textContent?.trim() ?? ''), none, current);
    } else return;
    e.preventDefault();
    entries[next]?.focus();
  }

  /** Niveles del menú. `withSlot`: el primer nivel incluye el slot por defecto del componente. */
  render(withSlot: boolean): TemplateResult {
    const levels = this.levels();
    return html`${levels.map((items, level) => {
      const label = level === 0 ? this.options.label() : levels[level - 1][this.path[level - 1]].label;
      const icons = items.some((item) => item.icon);
      return html`<div
        class="menu"
        data-level=${level}
        role="menu"
        popover="manual"
        tabindex="-1"
        aria-label=${label}
        @keydown=${(e: KeyboardEvent) => this.handleKeyDown(e, level)}
      >
        ${items.map((item, index) => {
          if (item.divider) return html`<div class="divider" role="separator"></div>`;
          const parent = hasChildren(item);
          const expanded = parent && this.path[level] === index && levels.length > level + 1;
          return html`<button
            type="button"
            role="menuitem"
            class="item ${item.danger ? 'danger' : ''} ${expanded ? 'expanded' : ''}"
            data-index=${index}
            ?disabled=${Boolean(item.disabled)}
            aria-haspopup=${parent ? 'menu' : nothing}
            aria-expanded=${parent ? String(expanded) : nothing}
            @click=${(e: MouseEvent) => this.handleClick(e, level, index, item)}
            @pointerenter=${(e: PointerEvent) => this.handlePointerEnter(e, level, index, item)}
          >
            ${icons
              ? html`<span class="icon" aria-hidden="true"
                  >${item.icon ? html`<jv-icon name=${item.icon} size="sm"></jv-icon>` : nothing}</span
                >`
              : nothing}
            <span class="text">${item.label}</span>
            ${item.shortcut ? html`<kbd class="shortcut">${item.shortcut}</kbd>` : nothing}
            ${parent ? html`<jv-icon class="chevron" name="chevron-right" size="sm"></jv-icon>` : nothing}
          </button>`;
        })}
        ${withSlot && level === 0 ? html`<slot></slot>` : nothing}
      </div>`;
    })}`;
  }
}
