import type { ReactiveController, ReactiveControllerHost } from 'lit';

const FOCUSABLE =
  'a[href], area[href], button, input:not([type=hidden]), select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable=false]), [tabindex]';

/** Elemento enfocado real, atravesando Shadow DOM (document.activeElement solo da el host). */
export function deepActiveElement(): HTMLElement | null {
  let el = document.activeElement as HTMLElement | null;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement as HTMLElement;
  return el;
}

/** Como `contains`, pero atravesando Shadow DOM y slots. */
function composedContains(root: Element, node: Node | null): boolean {
  for (let n: Node | null = node; n; n = n.parentNode ?? (n as ShadowRoot).host ?? null) if (n === root) return true;
  return false;
}

function isTabbable(el: HTMLElement): boolean {
  if (!el.matches(FOCUSABLE) || el.tabIndex < 0 || el.matches(':disabled')) return false;
  if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') return false;
  // En un grupo de radios nativos, Tab solo se detiene en el marcado.
  if (el instanceof HTMLInputElement && el.type === 'radio' && el.name && !el.checked) {
    const group = (el.getRootNode() as ParentNode).querySelectorAll<HTMLInputElement>('input[type=radio]');
    return !Array.from(group).some((r) => r.name === el.name && r.form === el.form && r.checked);
  }
  return true;
}

/** Elementos alcanzables con Tab dentro de `root`, en orden visual, entrando en slots y Shadow DOM. */
export function tabbables(root: Element): HTMLElement[] {
  const out: HTMLElement[] = [];
  const walk = (el: Element) => {
    if (el.hasAttribute('hidden') || el.hasAttribute('inert')) return;
    if (el.tagName === 'SLOT') {
      (el as HTMLSlotElement).assignedElements({ flatten: true }).forEach(walk);
      return;
    }
    if (isTabbable(el as HTMLElement)) out.push(el as HTMLElement);
    Array.from((el.shadowRoot ?? el).children).forEach(walk);
  };
  walk(root);
  return out;
}

/** Capas abiertas, de la más antigua a la más reciente. Solo la última atiende al teclado. */
const stack: OverlayController[] = [];
let previousOverflow = '';

function handleKeyDown(e: KeyboardEvent): void {
  if (e.defaultPrevented) return;
  stack[stack.length - 1]?.handleKey(e);
}

export interface OverlayOptions {
  /** Contenedor del diálogo, ya pintado. */
  panel: () => HTMLElement | null;
  onEscape: () => void;
  /** Elemento que debe recibir el foco al abrir, si no hay uno con `autofocus`. */
  initialFocus?: () => HTMLElement | null;
}

/**
 * Comportamiento común de modales y paneles laterales: retiene el foco, lo devuelve al cerrar,
 * bloquea el scroll de la página y, si hay varias capas, Escape cierra solo la de arriba.
 */
export class OverlayController implements ReactiveController {
  private returnFocus: HTMLElement | null = null;
  private active = false;

  constructor(
    private readonly host: ReactiveControllerHost & HTMLElement,
    private readonly options: OverlayOptions
  ) {
    host.addController(this);
  }

  /** Llamar cuando el panel ya está en el DOM. */
  open(): void {
    if (this.active) return;
    this.active = true;
    this.returnFocus = deepActiveElement();
    this.push();
    requestAnimationFrame(() => this.focusInitial());
  }

  close(): void {
    if (!this.active) return;
    this.active = false;
    this.pop();
    this.restoreFocus();
  }

  hostConnected(): void {
    if (this.active) this.push(); // movido de sitio en el DOM mientras estaba abierto
  }

  hostDisconnected(): void {
    if (!this.active) return;
    this.pop();
    queueMicrotask(() => {
      if (this.host.isConnected) return;
      this.active = false;
      this.restoreFocus();
    });
  }

  handleKey(e: KeyboardEvent): void {
    if (e.key === 'Escape') this.options.onEscape();
    else if (e.key === 'Tab') this.trapTab(e);
  }

  private push() {
    if (!stack.length) {
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
    }
    stack.push(this);
  }

  private pop() {
    const i = stack.indexOf(this);
    if (i < 0) return;
    stack.splice(i, 1);
    if (!stack.length) {
      document.documentElement.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    }
  }

  private restoreFocus() {
    const target = this.returnFocus;
    this.returnFocus = null;
    if (target?.isConnected) target.focus?.();
  }

  private focusInitial() {
    const panel = this.options.panel();
    if (!this.active || !panel) return;
    const target =
      this.host.querySelector<HTMLElement>('[autofocus]') ??
      this.options.initialFocus?.() ??
      tabbables(panel).find((el) => !el.classList.contains('close-btn')) ??
      panel;
    target.focus();
  }

  /** Deja que el navegador mueva el foco y solo interviene en los extremos. */
  private trapTab(e: KeyboardEvent) {
    const panel = this.options.panel();
    if (!panel) return;
    const items = tabbables(panel);
    const current = deepActiveElement();
    const i = current ? items.indexOf(current) : -1;
    const inside = composedContains(this.host, current);
    let target: HTMLElement | undefined;
    if (!items.length) target = panel;
    else if (e.shiftKey) target = i <= 0 ? items[items.length - 1] : undefined;
    else target = !inside || i === items.length - 1 ? items[0] : undefined;
    if (!target) return;
    e.preventDefault();
    target.focus();
  }
}
