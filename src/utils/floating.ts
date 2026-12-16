import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface AnchorRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface MenuPositionOptions {
  /** Borde del disparador con el que se alinea el menú. */
  align?: 'start' | 'end';
  gap?: number;
  /** Altura máxima deseada, si hay sitio. */
  maxHeight?: number;
  /** Si no cabe en ningún lado, tapa el disparador en vez de recortar su altura. */
  overlap?: boolean;
}

const MARGIN = 8;

/**
 * Posición de un menú respecto a su disparador: debajo si cabe; si no, en el lado con más sitio.
 * Nunca se sale de la pantalla y limita su altura al hueco disponible. Función pura.
 */
export function computeMenuPosition(
  anchor: AnchorRect,
  menu: { width: number; height: number },
  viewport: { width: number; height: number },
  { align = 'start', gap = 4, maxHeight = Infinity, overlap = false }: MenuPositionOptions = {}
): { top: number; left: number; maxHeight: number; side: 'top' | 'bottom' } {
  const bottom = anchor.top + anchor.height;
  const below = viewport.height - bottom - gap - MARGIN;
  const above = anchor.top - gap - MARGIN;
  const wanted = Math.min(menu.height, maxHeight);
  const side = wanted <= below || below >= above ? 'bottom' : 'top';
  const room = Math.max(0, side === 'bottom' ? below : above);
  const covers = overlap && wanted > room;
  const limit = Math.min(maxHeight, covers ? viewport.height - 2 * MARGIN : room);
  const height = Math.min(wanted, limit);
  const top = side === 'bottom' ? bottom + gap : anchor.top - gap - height;

  const left = align === 'end' ? anchor.left + anchor.width - menu.width : anchor.left;
  const maxLeft = Math.max(MARGIN, viewport.width - menu.width - MARGIN);
  return {
    side,
    top: covers ? Math.max(MARGIN, Math.min(top, viewport.height - MARGIN - height)) : top,
    left: Math.min(Math.max(left, MARGIN), maxLeft),
    maxHeight: limit,
  };
}

export interface FloatingOptions extends MenuPositionOptions {
  /** El menú toma el ancho del disparador. */
  matchWidth?: boolean;
  /** Zona con scroll dentro del menú, si no es el propio menú. */
  scroller?: HTMLElement | null;
  /** El disparador ha salido de la pantalla. */
  onDetach?: () => void;
}

/** Raíces donde puede haber scroll por encima de `el`: los Shadow DOM que lo contienen y la ventana. */
function scrollRoots(el: HTMLElement): EventTarget[] {
  const roots: EventTarget[] = [window];
  for (let n: Node | null = el; n; ) {
    if (n instanceof ShadowRoot) roots.push(n);
    n = (n as Element).assignedSlot ?? n.parentNode ?? (n as ShadowRoot).host ?? null;
  }
  return roots;
}

/**
 * Pinta un menú en la capa superior del navegador (Popover API), así no lo recorta ningún
 * contenedor con `overflow: hidden`, y lo recoloca al hacer scroll o cambiar el tamaño.
 */
export class FloatingController implements ReactiveController {
  private anchor: HTMLElement | null = null;
  private menu: HTMLElement | null = null;
  private options: FloatingOptions = {};
  private roots: EventTarget[] = [];
  private resizes?: ResizeObserver;

  constructor(host: ReactiveControllerHost) {
    host.addController(this);
  }

  /** Muestra el menú, o lo recoloca si ya estaba visible. */
  show(anchor: HTMLElement, menu: HTMLElement, options: FloatingOptions = {}): void {
    if (!this.menu) {
      // `scroll` no sale del Shadow DOM: hay que escuchar también dentro de modales, tablas…
      this.roots = scrollRoots(anchor);
      this.roots.forEach((r) => r.addEventListener('scroll', this.handleScroll, true));
      window.addEventListener('resize', this.update);
      // El contenido puede llegar después: un calendario que aún no se ha pintado, opciones remotas…
      if (typeof ResizeObserver === 'function') {
        this.resizes = new ResizeObserver(() => this.update());
        this.resizes.observe(menu);
      }
    }
    this.anchor = anchor;
    this.menu = menu;
    this.options = options;
    if (typeof menu.showPopover === 'function' && !menu.matches(':popover-open')) menu.showPopover();
    this.update();
  }

  hide(): void {
    if (!this.menu) return;
    this.roots.forEach((r) => r.removeEventListener('scroll', this.handleScroll, true));
    this.roots = [];
    window.removeEventListener('resize', this.update);
    this.resizes?.disconnect();
    this.resizes = undefined;
    this.anchor = this.menu = null;
  }

  hostDisconnected(): void {
    this.hide();
  }

  private handleScroll = (e: Event) => {
    if (!this.menu?.contains(e.target as Node)) this.update();
  };

  private update = () => {
    const { anchor, menu, options } = this;
    if (!anchor || !menu) return;
    const rect = anchor.getBoundingClientRect();
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    if (rect.top > viewport.height || rect.top + rect.height < 0) {
      options.onDetach?.();
      return;
    }
    if (options.matchWidth) menu.style.width = `${rect.width}px`;
    const { scroller } = options;
    const natural =
      menu.scrollHeight +
      (menu.offsetHeight - menu.clientHeight) +
      (scroller ? scroller.scrollHeight - scroller.clientHeight : 0);
    const pos = computeMenuPosition(rect, { width: menu.offsetWidth, height: natural }, viewport, options);
    menu.style.top = `${pos.top}px`;
    menu.style.left = `${pos.left}px`;
    menu.style.maxHeight = `${pos.maxHeight}px`;
  };
}
