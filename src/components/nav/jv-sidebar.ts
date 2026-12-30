import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { OverlayController } from '../../utils/overlay.js';
import '../icon/jv-icon.js';
import './jv-nav-item.js';
import type { JvNavigateDetail } from './jv-nav-item.js';

export interface JvSidebarToggleDetail {
  collapsed: boolean;
  /** Abierta como panel en pantallas pequeñas. */
  open: boolean;
  mobile: boolean;
}

/**
 * Barra lateral de navegación. En pantallas pequeñas se convierte en un panel que se abre con `open`
 * (dentro de `jv-app-shell`, con el botón de menú de la barra superior).
 *
 *   <jv-sidebar value="/clientes" collapsible>
 *     <b slot="header">Mi empresa</b>
 *     <jv-nav-item icon="house" label="Inicio" href="/"></jv-nav-item>
 *     <jv-nav-item icon="users" label="Clientes" href="/clientes" badge="12"></jv-nav-item>
 *   </jv-sidebar>
 *
 * Contraída, la cabecera muestra el slot `header-collapsed` (por ejemplo, solo el logotipo).
 *
 * Con un router: escucha `jv-navigate`, llama a `preventDefault()` y navega tú a `detail.href`.
 */
/**
 * Clave que se marca para la ruta `value`: la que coincide exacta o, si no hay, la más larga que
 * sea el comienzo de la ruta por un tramo entero (`/usuarios` vale para `/usuarios/listado`, no para
 * `/usuarios-baja`). `/` solo vale exacta. Función pura.
 */
export function activeKey(value: string, keys: string[]): string {
  if (!value || keys.includes(value)) return value;
  let best = '';
  for (const key of keys) {
    const base = key.replace(/\/+$/, '');
    if (!base || base.length <= best.length) continue;
    const next = value.charAt(base.length);
    if (value.startsWith(base) && (next === '/' || next === '?' || next === '#')) best = key;
  }
  return best;
}

@customElement('jv-sidebar')
export class JvSidebar extends LitElement {
  private readonly i18n = new I18nController(this);

  /**
   * Entrada activa: el `value` o el `href` de uno de los `jv-nav-item`. Cambia al pulsar. Puede ser la
   * URL completa: si ninguna coincide exacta, se marca aquella cuyo `href` es el comienzo de la ruta
   * (`/usuarios/listado` marca `/usuarios`).
   */
  @property({ type: String }) value = '';
  /** Solo iconos. */
  @property({ type: Boolean, reflect: true }) collapsed = false;
  /** Muestra el botón para contraerla y expandirla. */
  @property({ type: Boolean }) collapsible = false;
  /** Abierta en pantallas pequeñas. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Ancho de pantalla, en píxeles, por debajo del cual se oculta. 0 = nunca. */
  @property({ type: Number }) breakpoint = 900;
  @property({ type: String }) label = '';
  /** Solo lectura: la pantalla es pequeña. */
  @property({ type: Boolean, reflect: true }) mobile = false;

  private media?: MediaQueryList;
  private observer?: MutationObserver;

  private readonly overlay = new OverlayController(this, {
    panel: () => this.renderRoot.querySelector<HTMLElement>('.panel'),
    onEscape: () => this.setOpen(false),
  });

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        height: 100%;
      }

      :host([mobile]) {
        display: contents;
      }

      .panel {
        display: flex;
        flex-direction: column;
        width: var(--jv-sidebar-width, 248px);
        height: 100%;
        background: var(--jv-surface, #ffffff);
        border-right: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        transition: width var(--jv-transition-base, 200ms ease);
      }

      .panel:focus {
        outline: none;
      }

      .panel.rail {
        width: var(--jv-sidebar-rail-width, 64px);
      }

      .panel.mobile {
        position: fixed;
        inset: 0 auto 0 0;
        z-index: var(--jv-z-drawer, 1100);
        width: min(var(--jv-sidebar-width, 280px), 86vw);
        visibility: hidden;
        transform: translateX(-100%);
        transition:
          transform var(--jv-transition-base, 200ms ease),
          visibility 0s linear 200ms;
      }

      .panel.mobile.open {
        visibility: visible;
        transform: none;
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.16));
        transition: transform var(--jv-transition-base, 200ms ease);
      }

      .backdrop {
        position: fixed;
        inset: 0;
        z-index: var(--jv-z-drawer, 1100);
        background: var(--jv-backdrop, rgba(15, 23, 42, 0.45));
      }

      .header {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        min-height: var(--jv-topbar-height, 56px);
        padding: 0 1.25rem;
        overflow: hidden;
        white-space: nowrap;
      }

      .rail .header {
        justify-content: center;
        padding: 0;
      }

      nav {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 0.5rem 0.75rem;
        overflow: hidden auto;
        overscroll-behavior: contain;
      }

      .footer {
        flex-shrink: 0;
        padding: 0 0.75rem;
      }

      .footer ::slotted(*) {
        margin-block: 0.75rem;
      }

      .collapse {
        appearance: none;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin: 0.5rem 0.75rem;
        min-height: 36px;
        padding: 0 0.75rem;
        overflow: hidden;
        font: inherit;
        font-size: 0.8125rem;
        white-space: nowrap;
        color: var(--jv-ink-muted, #475569);
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .rail .collapse {
        justify-content: center;
        padding: 0;
      }

      .collapse:hover {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      @media (prefers-reduced-motion: reduce) {
        .panel,
        .panel.mobile,
        .panel.mobile.open {
          transition: none;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.addEventListener('jv-navigate', this.handleNavigate as EventListener);
  }

  connectedCallback() {
    super.connectedCallback();
    this.watchScreen();
    this.observer = new MutationObserver(() => this.syncItems());
    this.observer.observe(this, { childList: true, subtree: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.media?.removeEventListener('change', this.handleScreen);
    this.media = undefined;
  }

  private watchScreen() {
    this.media?.removeEventListener('change', this.handleScreen);
    this.media = this.breakpoint > 0 ? window.matchMedia(`(max-width: ${this.breakpoint - 0.02}px)`) : undefined;
    this.media?.addEventListener('change', this.handleScreen);
    this.handleScreen();
  }

  private handleScreen = () => {
    this.mobile = this.media?.matches ?? false;
    if (!this.mobile) this.open = false;
  };

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('breakpoint')) this.watchScreen();
  }

  protected updated(changed: PropertyValues<this>): void {
    this.syncItems(changed.has('value'));
    if (this.mobile && this.open) this.overlay.open();
    else this.overlay.close();
    if (changed.has('mobile')) this.emitToggle(); // jv-app-shell muestra u oculta el botón de menú
  }

  private get rail(): boolean {
    return this.collapsed && !this.mobile;
  }

  private syncItems(reveal = false) {
    const items = Array.from(this.querySelectorAll('jv-nav-item'));
    const key = activeKey(
      this.value,
      items.map((item) => item.key)
    );
    items.forEach((item) => {
      // Las páginas de un apartado no se ven contraídas: salen con su nombre en el menú flotante.
      item.rail = this.rail && item.parentElement?.tagName !== 'JV-NAV-ITEM';
      if (!this.value) return;
      const active = item.key === key;
      if (active && reveal) item.active = false; // para que vuelva a desplegar su apartado
      item.active = active;
    });
    this.querySelectorAll('jv-nav-group').forEach((group) => (group.rail = this.rail));
    // Un apartado se resalta según sus hijos, que acaban de cambiar.
    items.filter((item) => item.isGroup).forEach((item) => item.requestUpdate());
  }

  private emitToggle() {
    const { collapsed, open, mobile } = this;
    emitEvent<JvSidebarToggleDetail>(this, 'jv-sidebar-toggle', { collapsed, open, mobile });
  }

  /** Abre o cierra el panel en pantallas pequeñas. */
  setOpen(open: boolean): void {
    if (open === this.open || (open && !this.mobile)) return;
    this.open = open;
    this.emitToggle();
  }

  private setCollapsed(collapsed: boolean) {
    this.collapsed = collapsed;
    this.emitToggle();
  }

  private handleNavigate = (e: CustomEvent<JvNavigateDetail>) => {
    if (e.detail.value) this.value = e.detail.value;
    this.setOpen(false);
  };

  render() {
    const t = this.i18n.t.nav;
    const { mobile, rail } = this;
    const name = this.label || t.label;
    const dialog = mobile && this.open;
    return html`
      ${dialog ? html`<div class="backdrop" @click=${() => this.setOpen(false)}></div>` : nothing}
      <div
        class="panel ${rail ? 'rail' : ''} ${mobile ? 'mobile' : ''} ${dialog ? 'open' : ''}"
        role=${dialog ? 'dialog' : nothing}
        aria-modal=${dialog ? 'true' : nothing}
        aria-label=${dialog ? name : nothing}
        tabindex=${dialog ? '-1' : nothing}
      >
        <div class="header"><slot name=${rail ? 'header-collapsed' : 'header'}></slot></div>
        <nav aria-label=${name}><slot></slot></nav>
        <div class="footer"><slot name="footer"></slot></div>
        ${this.collapsible && !mobile
          ? html`<button
              type="button"
              class="collapse jv-focus-ring"
              aria-label=${rail ? t.expand : t.collapse}
              aria-expanded=${rail ? 'false' : 'true'}
              @click=${() => this.setCollapsed(!this.collapsed)}
            ><jv-icon name=${rail ? 'chevrons-right' : 'chevrons-left'} size="18"></jv-icon>${rail ? nothing : t.collapse}</button>`
          : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-sidebar': JvSidebar;
  }
}
