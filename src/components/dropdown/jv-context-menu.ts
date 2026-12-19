import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';
import { MenuSurface, menuSurfaceStyles, type JvDropdownItem } from './menu-surface.js';

export interface JvContextMenuOpenDetail {
  /** Elemento exacto sobre el que se pulsó, aunque esté dentro de otro componente. */
  target: Element | null;
}

export interface JvContextMenuSelectDetail extends JvContextMenuOpenDetail {
  value: string;
  item: JvDropdownItem;
}

/**
 * Menú contextual: envuelve cualquier contenido y abre `items` al pulsar con el botón derecho,
 * en el punto del clic. Mismo formato de opciones que `jv-dropdown`, submenús incluidos.
 *
 * - `jv-open` avisa justo antes de abrir: cambia `items` ahí para adaptarlas a lo pulsado.
 * - Sobre una `jv-table`, la tabla emite antes `jv-row-contextmenu` con la fila.
 * - Teclado: la tecla de menú o Mayús+F10 lo abren sobre el elemento enfocado.
 */
@customElement('jv-context-menu')
export class JvContextMenu extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: Array }) items: JvDropdownItem[] = [];
  /** Nombre del menú para lectores de pantalla. Por defecto, el del idioma configurado. */
  @property({ type: String }) label = '';
  /** Deja el menú del navegador. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  @state() private open = false;

  private point = { x: 0, y: 0 };
  private target: Element | null = null;
  private returnFocus: HTMLElement | null = null;

  private readonly surface = new MenuSurface(this, {
    items: () => this.items,
    label: () => this.label || this.i18n.t.common.menu,
    onSelect: (item) => this.selectItem(item),
    onClose: (returnFocus) => this.close(returnFocus),
  });

  static styles = [
    baseStyles,
    menuSurfaceStyles,
    css`
      :host {
        display: block;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('contextmenu', this.handleContextMenu);
    document.addEventListener('click', this.handleOutside);
    document.addEventListener('contextmenu', this.handleOutside);
    window.addEventListener('scroll', this.handleScroll, true);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('blur', this.handleResize);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('contextmenu', this.handleContextMenu);
    document.removeEventListener('click', this.handleOutside);
    document.removeEventListener('contextmenu', this.handleOutside);
    window.removeEventListener('scroll', this.handleScroll, true);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('blur', this.handleResize);
    this.open = false;
    this.surface.reset();
  }

  /** Abre el menú en un punto de la pantalla, como si se hubiera pulsado ahí. */
  show(x: number, y: number, target: Element | null = null): void {
    this.point = { x, y };
    this.target = target;
    this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    emitEvent<JvContextMenuOpenDetail>(this, 'jv-open', { target });
    if (!this.items.length) return;
    this.surface.reset();
    this.surface.focusOnRender('panel');
    this.open = true;
    this.requestUpdate();
  }

  /** Cierra el menú. */
  close(returnFocus = false): void {
    if (!this.open) return;
    this.open = false;
    this.surface.reset();
    if (returnFocus) this.returnFocus?.focus();
  }

  private handleContextMenu = (e: MouseEvent) => {
    const path = e.composedPath();
    if (this.disabled) return;
    e.preventDefault();
    if (this.surface.contains(path[0])) return;
    const target = (path[0] instanceof Element ? path[0] : null) as Element | null;
    // Con el teclado (tecla de menú, Mayús+F10) no hay coordenadas: se abre sobre el elemento.
    const keyboard = e.clientX === 0 && e.clientY === 0;
    if (keyboard && target) {
      const rect = target.getBoundingClientRect();
      this.show(rect.left + 8, rect.top + Math.min(rect.height, 32), target);
      this.surface.focusOnRender('first');
    } else this.show(e.clientX, e.clientY, target);
  };

  private handleOutside = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.close(false);
  };

  private handleScroll = (e: Event) => {
    if (this.open && !this.surface.contains(e.composedPath()[0])) this.close(false);
  };

  private handleResize = () => this.close(false);

  protected updated(): void {
    if (this.open) this.surface.place(this, { point: this.point, gap: 2 });
    else this.surface.hide();
  }

  private selectItem(item: JvDropdownItem) {
    if (item.disabled) return;
    const target = this.target;
    this.close(true);
    emitEvent<JvContextMenuSelectDetail>(this, 'jv-select', { value: item.value, item, target });
  }

  render() {
    return html`<slot></slot>${this.open ? this.surface.render(false) : nothing}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-context-menu': JvContextMenu;
  }
}
