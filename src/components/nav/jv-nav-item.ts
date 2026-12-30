import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { menuStyles } from '../../styles/field.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { FloatingController } from '../../utils/floating.js';
import '../icon/jv-icon.js';
import '../tooltip/jv-tooltip.js';

export interface JvNavigateDetail {
  value: string;
  href: string;
  label: string;
}

/**
 * Emite `jv-navigate` al pulsar un enlace o botón de navegación. Si la app lo cancela, el navegador
 * no sigue el enlace (para usar el router). Con Ctrl, Mayús o el botón central no interviene.
 */
export function navigate(host: HTMLElement, e: MouseEvent, detail: JvNavigateDetail): void {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
  const event = emitEvent<JvNavigateDetail>(host, 'jv-navigate', detail, { cancelable: true });
  if (event.defaultPrevented) e.preventDefault();
}

/**
 * Entrada de `<jv-sidebar>`: enlace si tiene `href`, botón si no. Con otros `<jv-nav-item>` dentro
 * es un apartado que se despliega (entonces no navega). Con la barra contraída, el apartado abre
 * sus páginas en un menú flotante al lado del icono. Un solo nivel: apartado → páginas.
 */
@customElement('jv-nav-item')
export class JvNavItem extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  @property({ type: String }) label = '';
  @property({ type: String }) icon = '';
  @property({ type: String }) href = '';
  @property({ type: String }) target = '';
  /** Identificador para el `value` de la barra. Por defecto, `href`. */
  @property({ type: String }) value = '';
  /** Contador o aviso a la derecha. */
  @property({ type: String }) badge = '';
  /** Página actual. Lo gestiona la barra si le das `value`. */
  @property({ type: Boolean, reflect: true }) active = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Apartado desplegado. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Lo gestiona la barra: está contraída y solo se ven los iconos. */
  @property({ type: Boolean, reflect: true }) rail = false;

  /** Menú flotante abierto (barra contraída). */
  @state() private flyout = false;
  @query('.row') private rowEl!: HTMLElement | null;
  @query('.children') private childrenEl!: HTMLElement | null;
  private readonly floating = new FloatingController(this);

  static styles = [
    baseStyles,
    menuStyles,
    css`
      :host,
      jv-tooltip {
        display: block;
      }

      .row {
        appearance: none;
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        width: 100%;
        min-height: 38px;
        padding: 0.4rem 0.75rem;
        font: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        text-align: left;
        text-decoration: none;
        color: var(--jv-ink-muted, #475569);
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        transition:
          background-color var(--jv-transition-fast, 140ms ease),
          color var(--jv-transition-fast, 140ms ease);
      }

      .row:hover:not(.disabled) {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .row.active,
      .row.active:hover {
        font-weight: 600;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-primary-soft, #eef2ff);
      }

      .row.disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .label {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .badge {
        flex-shrink: 0;
        min-width: 1.25rem;
        padding: 0.05rem 0.4rem;
        font-size: 0.72rem;
        font-weight: 600;
        text-align: center;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-pill, 9999px);
      }

      .chevron {
        flex-shrink: 0;
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      .open .chevron {
        transform: rotate(90deg);
      }

      .children {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 2px 0 2px 1.3rem;
        padding-left: 0.6rem;
        border-left: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .children.flyout {
        min-width: 12rem;
        margin: 0;
        padding: 0.25rem;
        gap: 2px;
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        overflow-y: auto;
      }

      .rail {
        justify-content: center;
        padding-inline: 0;
      }

      .rail .badge {
        position: absolute;
        top: 1px;
        right: 2px;
        min-width: 1rem;
        padding: 0 0.25rem;
        font-size: 0.62rem;
      }

      @media (prefers-reduced-motion: reduce) {
        .chevron {
          transition: none;
        }
      }
    `,
  ];

  /** Identificador con el que se compara el `value` de la barra. */
  get key(): string {
    return this.value || this.href;
  }

  get isGroup(): boolean {
    return Array.from(this.children).some((c) => c.tagName === 'JV-NAV-ITEM');
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    // Una página activa dentro de un apartado plegado no se vería.
    if (changed.has('active') && this.active) {
      for (let p = this.parentElement; p; p = p.parentElement) if (p instanceof JvNavItem) p.open = true;
    }
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this.handleOutsideClick);
    // Elegir una página del menú flotante lo cierra.
    this.addEventListener('jv-navigate', this.closeFlyout);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this.handleOutsideClick);
    this.removeEventListener('jv-navigate', this.closeFlyout);
    this.flyout = false;
  }

  protected updated(changed: PropertyValues): void {
    if (changed.has('rail') && !this.rail) this.flyout = false;
    if (!changed.has('flyout') && !changed.has('rail')) return;
    const menu = this.childrenEl;
    if (!this.flyout || !this.rail || !menu || !this.rowEl) {
      this.floating.hide();
      return;
    }
    this.floating.show(this.rowEl, menu, { placement: 'side', onDetach: this.closeFlyout });
    if (changed.has('flyout')) this.pages[0]?.focus();
  }

  /** Páginas del apartado. */
  private get pages(): JvNavItem[] {
    return Array.from(this.children).filter((c): c is JvNavItem => c instanceof JvNavItem && !c.disabled);
  }

  private closeFlyout = () => {
    this.flyout = false;
  };

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.flyout && !e.composedPath().includes(this)) this.flyout = false;
  };

  private handleKeyDown(e: KeyboardEvent) {
    if (!this.flyout) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.flyout = false;
      this.rowEl?.focus();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const pages = this.pages;
    const at = pages.findIndex((p) => p === document.activeElement || p.contains(document.activeElement));
    const next = pages[(at + (e.key === 'ArrowDown' ? 1 : -1) + pages.length) % pages.length];
    if (!next) return;
    e.preventDefault();
    next.focus();
  }

  /** Al salir con Tab del apartado, el menú flotante se cierra. */
  private handleFocusOut(e: FocusEvent) {
    const next = e.relatedTarget as Node | null;
    if (this.flyout && next && !this.contains(next) && !this.renderRoot.contains(next)) this.flyout = false;
  }

  private handleClick(e: MouseEvent) {
    if (!this.isGroup) {
      navigate(this, e, { value: this.key, href: this.href, label: this.label });
      return;
    }
    // Contraída no hay sitio para el apartado: sus páginas salen en un menú flotante.
    if (this.rail) {
      this.flyout = !this.flyout;
      return;
    }
    this.open = !this.open;
    emitEvent(this, 'jv-nav-toggle', { open: this.open });
  }

  render() {
    const group = this.isGroup;
    const { rail } = this;
    const flyout = group && rail && this.flyout;
    // Con el apartado plegado, se marca él si contiene la página actual.
    const hidesActive = group && (rail || !this.open) && Boolean(this.querySelector('jv-nav-item[active]'));
    const classes = [
      'row jv-focus-ring',
      this.active || hidesActive ? 'active' : '',
      this.disabled ? 'disabled' : '',
      rail ? 'rail' : '',
      group && this.open ? 'open' : '',
    ].join(' ');
    const content = html`${this.icon
        ? html`<jv-icon name=${this.icon} size="18"></jv-icon>`
        : rail
          ? html`<span aria-hidden="true">${this.label.slice(0, 1)}</span>`
          : nothing}
      <span class=${rail ? 'jv-sr-only' : 'label'}>${this.label}</span>
      ${this.badge ? html`<span class="badge">${this.badge}</span>` : nothing}
      ${group && !rail ? html`<jv-icon class="chevron" name="chevron-right" size="14"></jv-icon>` : nothing}`;
    const current = this.active ? 'page' : nothing;
    return html`
      <div class="wrap" @keydown=${this.handleKeyDown} @focusout=${this.handleFocusOut}>
      <jv-tooltip placement="right" text=${rail ? this.label : ''} ?disabled=${!rail || flyout}>
        ${!group && this.href && !this.disabled
          ? html`<a
              class=${classes}
              href=${this.href}
              target=${this.target || nothing}
              rel=${this.target === '_blank' ? 'noopener' : nothing}
              aria-current=${current}
              @click=${this.handleClick}
              >${content}</a
            >`
          : html`<button
              type="button"
              class=${classes}
              ?disabled=${this.disabled}
              aria-current=${current}
              aria-expanded=${group ? String(rail ? flyout : this.open) : nothing}
              aria-haspopup=${group && rail ? 'true' : nothing}
              @click=${this.handleClick}
            >${content}</button>`}
      </jv-tooltip>
      <div
        class="children ${flyout ? 'menu flyout' : ''}"
        role="group"
        aria-label=${this.label}
        popover=${flyout ? 'manual' : nothing}
        ?hidden=${!group || (rail ? !flyout : !this.open)}
      >
        ${flyout ? html`<div class="group-title" aria-hidden="true">${this.label}</div>` : nothing}
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
      </div>
    `;
  }
}

/** Título que agrupa entradas de la barra: `<jv-nav-group label="Ventas">…</jv-nav-group>`. */
@customElement('jv-nav-group')
export class JvNavGroup extends LitElement {
  @property({ type: String }) label = '';
  /** Lo gestiona la barra. */
  @property({ type: Boolean, reflect: true }) rail = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .group {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin-top: 0.75rem;
      }

      .title {
        padding: 0.35rem 0.75rem;
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--jv-ink-subtle, #64748b);
      }

      .line {
        height: 1px;
        margin: 0.25rem 0.75rem;
        background: var(--jv-border-color, #e2e8f0);
      }
    `,
  ];

  render() {
    return html`<div class="group" role="group" aria-label=${this.label || nothing}>
      ${this.rail ? html`<div class="line"></div>` : html`<div class="title" aria-hidden="true">${this.label}</div>`}
      <slot></slot>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-nav-item': JvNavItem;
    'jv-nav-group': JvNavGroup;
  }
}
