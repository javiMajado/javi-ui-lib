import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';
import '../icon/jv-icon.js';

export type JvTabsVariant = 'segmented' | 'underline' | 'pills';
export type JvTabsOrientation = 'horizontal' | 'vertical';

let uid = 0;
const nextId = (prefix: string) => `${prefix}-${++uid}`;

/**
 * Una pestaña. El propio elemento lleva role="tab", así puede enlazarse con su panel
 * (aria-controls / aria-labelledby) sin cruzar Shadow DOM.
 */
@customElement('jv-tab')
export class JvTab extends LitElement {
  @property({ type: String, reflect: true }) name = '';
  @property({ type: Boolean, reflect: true }) active = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Muestra una X para cerrar la pestaña (emite jv-tab-close en jv-tabs; también con Supr). */
  @property({ type: Boolean, reflect: true }) closable = false;
  /** Lo gestiona jv-tabs. */
  @property({ type: String, reflect: true }) variant: JvTabsVariant = 'segmented';

  private readonly i18n = new I18nController(this);

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-flex;
        flex: none;
        outline: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }

      :host(:focus-visible) {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.25));
      }

      :host([disabled]) {
        cursor: not-allowed;
        opacity: 0.5;
      }

      .tab {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        width: 100%;
        min-height: 2.25rem;
        padding: 0.45rem 0.9rem;
        font-size: 0.875rem;
        font-weight: 500;
        white-space: nowrap;
        color: var(--jv-ink-muted, #475569);
        border-radius: inherit;
        transition:
          color var(--jv-transition-fast, 140ms ease),
          background-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      :host(:not([disabled]):hover) .tab {
        color: var(--jv-ink, #0f172a);
      }

      ::slotted(jv-icon) {
        flex: none;
      }

      /* segmented (por defecto) */
      :host([active][variant='segmented']) .tab {
        background: var(--jv-surface, #ffffff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        font-weight: 600;
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      /* pills */
      :host([variant='pills']) {
        border-radius: 999px;
      }
      :host([variant='pills']:not([disabled]):hover) .tab {
        background: var(--jv-surface-hover, #f1f5f9);
      }
      :host([active][variant='pills']) .tab {
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        font-weight: 600;
      }

      /* underline */
      :host([variant='underline']) {
        border-radius: 0;
      }
      :host([variant='underline']) .tab {
        border-radius: 0;
        padding-inline: 0.75rem;
        box-shadow: inset 0 -2px 0 transparent;
      }
      :host([active][variant='underline']) .tab {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        font-weight: 600;
        box-shadow: inset 0 -2px 0 var(--jv-primary, #4338ca);
      }
      :host([variant='underline'][orientation='vertical']) .tab {
        justify-content: flex-start;
        box-shadow: inset 2px 0 0 transparent;
      }
      :host([active][variant='underline'][orientation='vertical']) .tab {
        box-shadow: inset 2px 0 0 var(--jv-primary, #4338ca);
      }
      :host([orientation='vertical']) .tab {
        justify-content: flex-start;
      }

      .close {
        appearance: none;
        border: 0;
        background: transparent;
        color: inherit;
        width: 1.25rem;
        height: 1.25rem;
        margin: 0 -0.35rem 0 0.1rem;
        padding: 0;
        border-radius: 4px;
        display: inline-grid;
        place-items: center;
        cursor: pointer;
        opacity: 0.6;
      }
      .close:hover {
        opacity: 1;
        background: var(--jv-surface-hover, #e2e8f0);
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.id) this.id = nextId('jv-tab');
    this.setAttribute('role', 'tab');
    this.addEventListener('click', this.onClick);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('click', this.onClick);
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has('active')) this.setAttribute('aria-selected', String(this.active));
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  }

  private onClick = (e: Event) => {
    if (this.disabled) return;
    if ((e.composedPath() as Element[]).some((el) => el instanceof HTMLElement && el.classList?.contains('close'))) return;
    emitEvent(this, 'jv-tab-click', { name: this.name });
  };

  private requestClose(e: Event) {
    e.stopPropagation();
    emitEvent(this, 'jv-tab-close-request', { name: this.name });
  }

  render() {
    return html`<span class="tab" part="tab">
      <slot></slot>
      ${this.closable
        ? html`<button
            class="close"
            type="button"
            tabindex="-1"
            aria-label=${this.i18n.t.tabs.close}
            @click=${this.requestClose}
          >
            <jv-icon name="x" size="14"></jv-icon>
          </button>`
        : nothing}
    </span>`;
  }
}

/**
 * Panel de una pestaña. Con `lazy` en jv-tabs, si contiene un <template> se clona la primera vez
 * que se muestra (útil para tablas o gráficos pesados).
 */
@customElement('jv-tab-panel')
export class JvTabPanel extends LitElement {
  @property({ type: String, reflect: true }) name = '';
  @property({ type: Boolean, reflect: true }) active = false;
  /** Lo gestiona jv-tabs. */
  @property({ type: String, reflect: true }) variant: JvTabsVariant = 'segmented';
  /** Lo gestiona jv-tabs. */
  @property({ type: Boolean }) lazy = false;

  @state() private rendered = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: none;
        outline: none;
      }
      :host([active]) {
        display: block;
      }
      :host(:focus-visible) .panel {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.25));
      }
      .panel {
        font-size: 0.925rem;
        line-height: 1.55;
        border-radius: var(--jv-radius-md, 8px);
      }
      :host([variant='segmented']) .panel {
        padding: 1.25rem;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }
      :host([variant='underline']) .panel,
      :host([variant='pills']) .panel {
        padding: 1rem 0.25rem 0.25rem;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.id) this.id = nextId('jv-tab-panel');
    this.setAttribute('role', 'tabpanel');
    if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('active') && this.active && !this.rendered) {
      this.rendered = true;
      this.stampTemplate();
      emitEvent(this, 'jv-tab-show', { name: this.name, first: true });
    } else if (changed.has('active') && this.active) {
      emitEvent(this, 'jv-tab-show', { name: this.name, first: false });
    }
  }

  /** Clona el <template> hijo (si lo hay) la primera vez que el panel se muestra. */
  private stampTemplate() {
    if (!this.lazy) return;
    const tpl = Array.from(this.children).find((c): c is HTMLTemplateElement => c instanceof HTMLTemplateElement);
    if (tpl) this.append(tpl.content.cloneNode(true));
  }

  render() {
    return html`<div class="panel" part="panel"><slot></slot></div>`;
  }
}

/**
 * <jv-tabs value="general" variant="underline">
 *   <jv-tab name="general">General</jv-tab>
 *   <jv-tab-panel name="general">…</jv-tab-panel>
 * </jv-tabs>
 *
 * Teclado (patrón WAI-ARIA): flechas, Inicio y Fin mueven entre pestañas; solo la activa
 * está en el orden de tabulación. Con activation="manual" se activa con Intro o Espacio.
 */
@customElement('jv-tabs')
export class JvTabs extends LitElement {
  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) variant: JvTabsVariant = 'segmented';
  @property({ type: String, reflect: true }) orientation: JvTabsOrientation = 'horizontal';
  /** 'auto': las flechas activan la pestaña. 'manual': solo mueven el foco (Intro/Espacio activan). */
  @property({ type: String }) activation: 'auto' | 'manual' = 'auto';
  /** Las pestañas ocupan todo el ancho a partes iguales. */
  @property({ type: Boolean, reflect: true, attribute: 'full-width' }) fullWidth = false;
  /** Los paneles con <template> se pintan la primera vez que se abren. */
  @property({ type: Boolean, reflect: true }) lazy = false;
  /** Etiqueta accesible de la lista de pestañas. */
  @property({ type: String }) label = '';

  @state() private overflowStart = false;
  @state() private overflowEnd = false;
  @query('.tablist') private tablist!: HTMLElement;

  private readonly i18n = new I18nController(this);
  private resizeObserver?: ResizeObserver;
  private mutationObserver?: MutationObserver;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }

      .root {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        min-width: 0;
      }

      :host([orientation='vertical']) .root {
        flex-direction: row;
        align-items: flex-start;
        gap: 1rem;
      }

      .bar {
        position: relative;
        display: flex;
        align-items: center;
        min-width: 0;
        max-width: 100%;
      }

      :host([variant='segmented']:not([full-width]):not([orientation='vertical'])) .bar {
        align-self: flex-start;
      }

      .tablist {
        display: flex;
        gap: 0.25rem;
        min-width: 0;
        overflow-x: auto;
        scrollbar-width: none;
        scroll-behavior: smooth;
      }
      .tablist::-webkit-scrollbar {
        display: none;
      }

      :host([variant='segmented']) .tablist {
        padding: 0.25rem;
        background: var(--jv-surface-alt, #f1f5f9);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
      }

      :host([variant='underline']) .bar {
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }
      :host([variant='underline']) .tablist {
        gap: 0.5rem;
      }

      :host([full-width]) .bar,
      :host([full-width]) .tablist {
        width: 100%;
      }
      :host([full-width]) ::slotted(jv-tab) {
        flex: 1 1 0;
      }

      :host([orientation='vertical']) .bar {
        flex: none;
        width: auto;
        border-bottom: 0;
      }
      :host([orientation='vertical']) .tablist {
        flex-direction: column;
        overflow: visible;
      }
      :host([orientation='vertical'][variant='underline']) .bar {
        border-right: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }
      :host([orientation='vertical']) .panels {
        flex: 1;
        min-width: 0;
      }

      .scroll-btn {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        z-index: 1;
        width: 1.75rem;
        height: 1.75rem;
        border-radius: 50%;
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink-muted, #475569);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.08));
        display: grid;
        place-items: center;
        cursor: pointer;
        padding: 0;
      }
      .scroll-btn.start {
        left: -0.25rem;
      }
      .scroll-btn.end {
        right: -0.25rem;
      }
      .scroll-btn[hidden] {
        display: none;
      }
    `,
  ];

  private get tabs(): JvTab[] {
    return Array.from(this.querySelectorAll(':scope > jv-tab')) as JvTab[];
  }

  private get panels(): JvTabPanel[] {
    return Array.from(this.querySelectorAll(':scope > jv-tab-panel')) as JvTabPanel[];
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('jv-tab-click', this.onTabClick as EventListener);
    this.addEventListener('jv-tab-close-request', this.onCloseRequest as EventListener);
    this.addEventListener('keydown', this.onKeydown);
    this.mutationObserver = new MutationObserver(() => this.sync());
    // Pestañas o paneles añadidos/quitados, o name/disabled cambiados en ellos.
    this.mutationObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['name', 'disabled'] });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('jv-tab-click', this.onTabClick as EventListener);
    this.removeEventListener('jv-tab-close-request', this.onCloseRequest as EventListener);
    this.removeEventListener('keydown', this.onKeydown);
    this.mutationObserver?.disconnect();
    this.resizeObserver?.disconnect();
  }

  protected firstUpdated(): void {
    this.resizeObserver = new ResizeObserver(() => this.updateOverflow());
    this.resizeObserver.observe(this.tablist);
    this.tablist.addEventListener('scroll', () => this.updateOverflow(), { passive: true });
  }

  protected updated(changed: PropertyValues<this>): void {
    this.sync();
    if (changed.has('value')) this.scrollActiveIntoView();
  }

  /** Activa una pestaña por nombre. Devuelve false si no existe o está deshabilitada. */
  select(name: string): boolean {
    const tab = this.tabs.find((t) => t.name === name);
    if (!tab || tab.disabled) return false;
    if (name !== this.value) {
      const previousValue = this.value;
      this.value = name;
      emitEvent(this, 'jv-change', { value: name, previousValue });
    }
    return true;
  }

  private onTabClick = (e: CustomEvent<{ name: string }>) => {
    e.stopPropagation();
    this.select(e.detail.name);
  };

  private onCloseRequest = (e: CustomEvent<{ name: string }>) => {
    e.stopPropagation();
    this.closeTab(e.detail.name);
  };

  /** Emite jv-tab-close (cancelable). Si no se cancela y era la activa, activa la vecina. Quitar el elemento es cosa tuya. */
  private closeTab(name: string) {
    // La vecina se calcula antes de emitir: quien escucha puede quitar el elemento en el propio evento.
    const enabled = this.tabs.filter((t) => !t.disabled);
    const i = enabled.findIndex((t) => t.name === name);
    const neighbour = enabled[i + 1] ?? enabled[i - 1];
    const wasActive = name === this.value;
    const event = emitEvent(this, 'jv-tab-close', { name }, { cancelable: true });
    if (event.defaultPrevented || !wasActive) return;
    if (neighbour) {
      this.select(neighbour.name);
      requestAnimationFrame(() => neighbour.focus());
    }
  }

  private onKeydown = (e: KeyboardEvent) => {
    const current = (e.composedPath() as Element[]).find((el): el is JvTab => el instanceof JvTab);
    if (!current || current.parentElement !== this) return;
    const enabled = this.tabs.filter((t) => !t.disabled);
    const i = enabled.indexOf(current);
    const vertical = this.orientation === 'vertical';
    const nextKey = vertical ? 'ArrowDown' : 'ArrowRight';
    const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft';
    let target: JvTab | undefined;

    switch (e.key) {
      case nextKey:
        target = enabled[(i + 1) % enabled.length];
        break;
      case prevKey:
        target = enabled[(i - 1 + enabled.length) % enabled.length];
        break;
      case 'Home':
        target = enabled[0];
        break;
      case 'End':
        target = enabled[enabled.length - 1];
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        this.select(current.name);
        return;
      case 'Delete':
        if (current.closable) {
          e.preventDefault();
          this.closeTab(current.name);
        }
        return;
      default:
        return;
    }
    e.preventDefault();
    if (!target) return;
    target.focus();
    if (this.activation === 'auto') this.select(target.name);
    else this.updateTabindex(target);
  };

  /** Foco itinerante: solo una pestaña en el orden de tabulación. */
  private updateTabindex(focusTarget?: JvTab) {
    const tabs = this.tabs;
    const holder = focusTarget ?? tabs.find((t) => t.name === this.value) ?? tabs.find((t) => !t.disabled);
    tabs.forEach((t) => t.setAttribute('tabindex', t === holder && !t.disabled ? '0' : '-1'));
  }

  private sync() {
    const tabs = this.tabs;
    const panels = this.panels;
    if ((!this.value || !tabs.some((t) => t.name === this.value && !t.disabled)) && tabs.length) {
      const first = tabs.find((t) => !t.disabled);
      if (first && first.name !== this.value) {
        this.value = first.name;
        return; // updated() volverá a sincronizar
      }
    }
    for (const tab of tabs) {
      if (tab.getAttribute('slot') !== 'tab') tab.setAttribute('slot', 'tab');
      tab.active = tab.name === this.value;
      tab.variant = this.variant;
      tab.setAttribute('orientation', this.orientation);
      const panel = panels.find((p) => p.name === tab.name);
      if (panel) {
        tab.setAttribute('aria-controls', panel.id);
        panel.setAttribute('aria-labelledby', tab.id);
      }
    }
    for (const panel of panels) {
      panel.variant = this.variant;
      panel.lazy = this.lazy;
      panel.active = panel.name === this.value;
    }
    this.updateTabindex();
    // Las pestañas pueden crecer al pintarse (iconos, badges, fuentes): vigilar su tamaño también.
    if (this.resizeObserver) for (const t of tabs) this.resizeObserver.observe(t);
    requestAnimationFrame(() => this.updateOverflow());
  }

  private updateOverflow() {
    const el = this.tablist;
    if (!el || this.orientation === 'vertical') {
      this.overflowStart = this.overflowEnd = false;
      return;
    }
    this.overflowStart = el.scrollLeft > 1;
    this.overflowEnd = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
  }

  private scrollActiveIntoView() {
    const tab = this.tabs.find((t) => t.name === this.value);
    if (!tab || !this.tablist || this.orientation === 'vertical') return;
    const list = this.tablist.getBoundingClientRect();
    const r = tab.getBoundingClientRect();
    if (r.left < list.left) this.tablist.scrollLeft -= list.left - r.left + 24;
    else if (r.right > list.right) this.tablist.scrollLeft += r.right - list.right + 24;
  }

  private scrollTabs(dir: 1 | -1) {
    this.tablist.scrollBy({ left: dir * this.tablist.clientWidth * 0.7 });
  }

  render() {
    const t = this.i18n.t.tabs;
    return html`
      <div class="root">
        <div class="bar">
          <button class="scroll-btn start" type="button" tabindex="-1" aria-label=${t.scrollBack} ?hidden=${!this.overflowStart} @click=${() => this.scrollTabs(-1)}>
            <jv-icon name="chevron-left" size="sm"></jv-icon>
          </button>
          <div
            class="tablist"
            role="tablist"
            aria-orientation=${this.orientation}
            aria-label=${this.label || nothing}
          >
            <slot name="tab" @slotchange=${() => this.sync()}></slot>
          </div>
          <button class="scroll-btn end" type="button" tabindex="-1" aria-label=${t.scrollForward} ?hidden=${!this.overflowEnd} @click=${() => this.scrollTabs(1)}>
            <jv-icon name="chevron-right" size="sm"></jv-icon>
          </button>
        </div>
        <div class="panels">
          <slot @slotchange=${() => this.sync()}></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-tabs': JvTabs;
    'jv-tab': JvTab;
    'jv-tab-panel': JvTabPanel;
  }
}
