import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import { menuStyles } from '../../styles/field.js';
import '../icon/jv-icon.js';
import '../tree/jv-tree.js';
import type { JvTree, JvTreeItem } from '../tree/jv-tree.js';
import { emitEvent } from '../../utils/events.js';
import { FloatingController } from '../../utils/floating.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';

export interface JvTreeSelectChangeDetail {
  /** Elegido (con `multiple`, cadena vacía). */
  value: string;
  /** Elegidos: con `multiple`, los del último nivel marcados. */
  values: string[];
  /** Elemento elegido, sin `multiple`. */
  item?: JvTreeItem;
}

const toList = (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean);

/** Camino desde la raíz hasta el elemento con ese `id`, o vacío si no está (aún) cargado. */
export function treePath(items: readonly JvTreeItem[], id: string): JvTreeItem[] {
  for (const item of items) {
    if (item.id === id) return [item];
    const inner = treePath(item.children ?? [], id);
    if (inner.length) return [item, ...inner];
  }
  return [];
}

/**
 * Selector cuyas opciones forman un árbol: departamentos, categorías, ubicaciones…
 * Usa los mismos elementos que `jv-tree` (`JvTreeItem`), carga perezosa incluida.
 *
 * - Pulsar una carpeta la despliega o la pliega.
 * - Sin `multiple` se elige un elemento (`value`): al pulsar una carpeta queda elegida y el menú sigue
 *   abierto para bajar más; al pulsar algo sin hijos, se elige y se cierra. Con `leaf-only`, solo se
 *   eligen los del último nivel: pulsar una carpeta solo la despliega.
 * - Con `multiple` cada elemento tiene casilla y `values` guarda los del último nivel marcados:
 *   marcar una carpeta marca todo lo que hay dentro; pulsar el nombre de un elemento sin hijos lo marca.
 * - `searchable` añade un buscador que deja a la vista lo que coincide y sus carpetas.
 * - Teclado: flecha abajo, Enter o espacio para abrir; dentro, el teclado del árbol; Escape para cerrar.
 */
@customElement('jv-tree-select')
export class JvTreeSelect extends JvFormControl {
  @property({ attribute: false }) items: JvTreeItem[] = [];
  @property({ type: String }) value = '';
  /** Con `multiple`, los `id` marcados del último nivel. Como atributo, separados por comas. */
  @property({ converter: { fromAttribute: toList } }) values: string[] = [];
  @property({ type: Boolean, reflect: true }) multiple = false;
  @property({ type: Boolean, reflect: true }) searchable = false;
  /** Sin `multiple`: solo se pueden elegir elementos sin hijos. */
  @property({ type: Boolean, attribute: 'leaf-only' }) leafOnly = false;
  /** Muestra el camino completo del elegido («Ventas / Madrid») en vez de solo su nombre. */
  @property({ type: Boolean, attribute: 'show-path' }) showPath = false;
  /** Botón para vaciar la selección. */
  @property({ type: Boolean }) clearable = false;
  /** Por defecto, el del idioma configurado. */
  @property({ type: String }) placeholder = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  /** Con `multiple`, etiquetas visibles antes de resumir el resto en «+N» (0 = todas). */
  @property({ type: Number, attribute: 'max-chips' }) maxChips = 3;
  /** Pide los hijos de un elemento `lazy`, como en `jv-tree`. */
  @property({ attribute: false }) loadChildren?: (item: JvTreeItem) => Promise<JvTreeItem[]>;

  @state() private open = false;
  @state() private query = '';
  @state() private expanded: string[] = [];

  @query('.trigger') private trigger!: HTMLButtonElement | null;
  @query('.control') private control!: HTMLElement | null;
  @query('.menu') private menu!: HTMLElement | null;
  @query('.search input') private searchInput!: HTMLInputElement | null;
  @query('jv-tree') private tree!: JvTree | null;

  /** Elementos ya vistos: los cargados después no están en `items`. */
  private readonly known = new Map<string, JvTreeItem>();
  private readonly floating = new FloatingController(this);
  private focusOnOpen = false;

  static styles = [
    baseStyles,
    fieldStyles,
    menuStyles,
    css`
      :host {
        display: block;
      }

      .control {
        min-height: 40px;
        padding: 0 0.75rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        cursor: pointer;
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      .control.size-sm {
        min-height: 34px;
        padding: 0 0.625rem;
        font-size: 0.8125rem;
      }

      .control.size-lg {
        min-height: 46px;
        padding: 0 0.875rem;
        font-size: 0.95rem;
      }

      .control:hover:not(.disabled) {
        border-color: var(--jv-ink-subtle, #64748b);
      }

      .control.open,
      .control:has(.trigger:focus-visible) {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .control.has-error {
        border-color: var(--jv-danger, #dc2626);
      }

      .control.disabled {
        opacity: 0.6;
        background: var(--jv-surface-alt, #f1f5f9);
        cursor: not-allowed;
      }

      .content {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0;
      }

      .multiple .content:not(.empty) {
        margin-left: -0.375rem;
      }

      .trigger {
        appearance: none;
        flex: 1;
        min-width: 1.5rem;
        min-height: 1.5rem;
        padding: 0;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font: inherit;
        font-weight: 500;
        text-align: left;
        color: inherit;
        background: none;
        border: none;
        outline: none;
        cursor: inherit;
      }

      .trigger .text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .placeholder {
        font-weight: 400;
        color: var(--jv-ink-subtle, #64748b);
      }

      .chip {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        max-width: 100%;
        padding: 0.15rem 0.25rem 0.15rem 0.5rem;
        font-size: 0.8125rem;
        font-weight: 500;
        line-height: 1.35;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-primary-soft, #eef2ff);
        border-radius: var(--jv-radius-sm, 6px);
      }

      .chip.more {
        padding-right: 0.5rem;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .chip .text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .icon-btn {
        appearance: none;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        padding: 0;
        color: inherit;
        background: none;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      }

      .control > .icon-btn {
        color: var(--jv-ink-muted, #475569);
      }

      .icon-btn:hover:not(:disabled) {
        background: color-mix(in srgb, currentColor 14%, transparent);
      }

      .chevron {
        flex-shrink: 0;
        color: var(--jv-ink-muted, #475569);
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      .chevron.open {
        transform: rotate(180deg);
      }

      .menu {
        min-width: 240px;
      }

      .search {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0 0.75rem;
        color: var(--jv-ink-muted, #475569);
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .search input {
        flex: 1;
        min-width: 0;
        height: 38px;
        padding: 0;
        font: inherit;
        font-size: 0.875rem;
        color: var(--jv-ink, #0f172a);
        background: none;
        border: none;
        outline: none;
      }

      .search input::placeholder {
        color: var(--jv-ink-subtle, #64748b);
      }
    `,
  ];

  constructor() {
    super();
    this.addEventListener('focusout', this.handleHostFocusOut);
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this.handleOutsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this.handleOutsideClick);
    this.open = false;
  }

  /** Elegidos, haya uno o varios. */
  private get selection(): string[] {
    if (this.multiple) return this.values ?? [];
    return (this.value ?? '') === '' ? [] : [this.value];
  }

  // ---------- Formulario ----------

  /** Con `multiple` se envía una entrada por elemento marcado, como un `<select multiple>`. */
  protected formValue(): string | FormData | null {
    if (!this.multiple) return this.value ?? '';
    if (!this.selection.length) return null;
    const data = new FormData();
    this.selection.forEach((v) => data.append(this.name, v));
    return data;
  }

  protected getState(): unknown {
    return this.multiple ? this.values : this.value;
  }

  protected setState(value: unknown): void {
    if (this.multiple) this.values = Array.isArray(value) ? value : [];
    else this.value = String(value ?? '');
  }

  protected parseRestored(state: string | FormData): unknown {
    return state instanceof FormData ? state.getAll(this.name) : state;
  }

  protected get controlElement(): HTMLElement | null {
    return this.trigger;
  }

  protected computeValidity() {
    return requiredValidity(this.required && !this.selection.length, this.i18n.t.form.requiredOption);
  }

  // ---------- Nombres ----------

  private itemFor(id: string): JvTreeItem | undefined {
    return treePath(this.items, id).pop() ?? this.known.get(id);
  }

  private textFor(id: string): string {
    const path = treePath(this.items, id);
    if (this.showPath && path.length) return path.map((i) => i.label).join(' / ');
    return this.itemFor(id)?.label ?? id;
  }

  // ---------- Abrir y cerrar ----------

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.open && this.menu && this.control) {
      this.floating.show(this.control, this.menu, { matchWidth: true, gap: 4, maxHeight: 360, onDetach: () => this.close(false) });
      if (this.focusOnOpen) {
        this.focusOnOpen = false;
        void this.focusInside();
      }
    } else {
      this.floating.hide();
    }
  }

  private async focusInside() {
    if (this.searchInput) {
      this.searchInput.focus();
      return;
    }
    await this.tree?.updateComplete;
    this.tree?.shadowRoot?.querySelector<HTMLElement>('.row[tabindex="0"]')?.focus();
  }

  private openMenu() {
    if (this.isDisabled || this.open) return;
    // Se despliegan las carpetas de lo elegido, para verlo al abrir.
    const ancestors = this.selection.flatMap((id) => treePath(this.items, id).slice(0, -1).map((i) => i.id));
    this.expanded = [...new Set([...this.expanded, ...ancestors])];
    this.query = '';
    this.focusOnOpen = true;
    this.open = true;
  }

  private close(returnFocus: boolean) {
    if (!this.open) return;
    this.open = false;
    if (returnFocus) this.trigger?.focus();
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.close(false);
  };

  private handleHostFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (this.open && next && next !== this && !this.contains(next)) this.close(false);
  };

  private handleControlClick(e: MouseEvent) {
    if ((e.target as Element).closest('.icon-btn')) return;
    if (this.open) this.close(false);
    else this.openMenu();
  }

  private handleTriggerKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.openMenu();
    } else if (e.key === 'Backspace' && this.multiple && this.values.length && !this.isDisabled) {
      this.setValues(this.values.slice(0, -1));
    }
  }

  private handleMenuKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.close(true);
    } else if (e.key === 'ArrowDown' && e.composedPath()[0] === this.searchInput) {
      e.preventDefault();
      this.tree?.shadowRoot?.querySelector<HTMLElement>('.row[tabindex="0"]')?.focus();
    }
  }

  private handleMenuMouseDown(e: MouseEvent) {
    // El foco no se va del desplegable al pulsar en un hueco: solo el buscador y las filas lo reciben.
    const target = e.composedPath()[0];
    if (!(target instanceof Element && target.closest('input, [role=treeitem]'))) e.preventDefault();
  }

  // ---------- Elegir ----------

  private setValues(values: string[]) {
    this.values = values;
    this.userChanged();
    emitEvent<JvTreeSelectChangeDetail>(this, 'jv-change', { value: '', values });
  }

  private handleTreeSelect(e: CustomEvent<{ id: string; item: JvTreeItem }>) {
    e.stopPropagation();
    if (this.multiple) return; // con casillas, se marca con jv-change
    const { id, item } = e.detail;
    this.known.set(id, item);
    const parent = Boolean(item.children?.length || item.lazy);
    // El árbol ya la ha desplegado; con leaf-only no se elige.
    if (this.leafOnly && parent) return;
    const changed = id !== this.value;
    this.value = id;
    // En una carpeta el menú sigue abierto, para poder bajar más.
    if (!parent) this.close(true);
    if (!changed) return;
    this.userChanged();
    emitEvent<JvTreeSelectChangeDetail>(this, 'jv-change', { value: id, values: [id], item });
  }

  private handleTreeChange(e: CustomEvent<{ checked: string[] }>) {
    e.stopPropagation();
    this.setValues(e.detail.checked);
  }

  private handleTreeToggle(e: CustomEvent<{ id: string; item: JvTreeItem }>) {
    e.stopPropagation();
    // Lo cargado después también se recuerda, para mostrar su nombre una vez elegido.
    const remember = (list: readonly JvTreeItem[] | undefined) =>
      list?.forEach((i) => {
        this.known.set(i.id, i);
        remember(i.children);
      });
    this.known.set(e.detail.id, e.detail.item);
    this.expanded = [...(e.target as JvTree).expanded];
    remember(e.detail.item.children);
  }

  private clear() {
    if (this.multiple) this.setValues([]);
    else {
      this.value = '';
      this.userChanged();
      emitEvent<JvTreeSelectChangeDetail>(this, 'jv-change', { value: '', values: [] });
    }
    this.trigger?.focus();
  }

  // ---------- Render ----------

  private renderChips() {
    const values = this.values ?? [];
    const limit = this.maxChips > 0 ? this.maxChips : values.length;
    const rest = values.length - limit;
    const t = this.i18n.t.select;
    return html`${values.slice(0, limit).map((id) => {
      const label = this.textFor(id);
      return html`<span class="chip">
        <span class="text">${label}</span>
        <button
          type="button"
          class="icon-btn"
          tabindex="-1"
          aria-label=${t.remove(label)}
          ?disabled=${this.isDisabled}
          @click=${() => this.setValues(this.values.filter((v) => v !== id))}
        ><jv-icon name="x" size="12"></jv-icon></button>
      </span>`;
    })}${rest > 0 ? html`<span class="chip more">${t.more(rest)}</span>` : nothing}`;
  }

  private renderMenu() {
    const t = this.i18n.t;
    return html`<div
      class="menu"
      popover="manual"
      @keydown=${this.handleMenuKeyDown}
      @mousedown=${this.handleMenuMouseDown}
    >
      ${this.searchable
        ? html`<div class="search">
            <jv-icon name="search" size="sm"></jv-icon>
            <input
              type="text"
              autocomplete="off"
              spellcheck="false"
              placeholder=${t.select.search}
              aria-label=${t.select.search}
              .value=${live(this.query)}
              @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)}
            />
          </div>`
        : nothing}
      <div class="list">
        <jv-tree
          .items=${this.items}
          .selected=${this.multiple ? '' : this.value}
          .checked=${this.multiple ? this.values : []}
          .expanded=${this.expanded}
          .loadChildren=${this.loadChildren}
          ?checkable=${this.multiple}
          filter=${this.query}
          label=${this.label || t.select.placeholder}
          @jv-select=${this.handleTreeSelect}
          @jv-change=${this.handleTreeChange}
          @jv-toggle=${this.handleTreeToggle}
        ></jv-tree>
      </div>
    </div>`;
  }

  render() {
    const hasError = Boolean(this.shownError);
    const selection = this.selection;
    const placeholder = this.placeholder || this.i18n.t.select.placeholder;
    const single = !this.multiple && selection[0];
    const icon = single ? this.itemFor(single)?.icon : '';
    return html`
      <div class="field">
        ${this.renderLabel('trigger')}
        <div
          class="control size-${this.size} ${this.open ? 'open' : ''} ${this.multiple ? 'multiple' : ''} ${hasError
            ? 'has-error'
            : ''} ${this.isDisabled ? 'disabled' : ''}"
          @click=${this.handleControlClick}
        >
          <div class="content ${selection.length ? '' : 'empty'}">
            ${this.multiple ? this.renderChips() : nothing}
            <button
              id="trigger"
              type="button"
              class="trigger"
              aria-haspopup="tree"
              aria-expanded=${this.open ? 'true' : 'false'}
              aria-label=${this.hostAriaLabel}
              aria-describedby=${this.describedBy}
              aria-invalid=${hasError ? 'true' : 'false'}
              aria-required=${this.required ? 'true' : 'false'}
              ?disabled=${this.isDisabled}
              @keydown=${this.handleTriggerKeyDown}
            >
              ${single
                ? html`${icon ? html`<jv-icon name=${icon} size="sm"></jv-icon>` : nothing}<span class="text">${this.textFor(single)}</span>`
                : selection.length
                  ? nothing
                  : html`<span class="text placeholder">${placeholder}</span>`}
            </button>
          </div>
          ${this.clearable && selection.length && !this.isDisabled
            ? html`<button type="button" class="icon-btn" aria-label=${this.i18n.t.select.clear} @click=${this.clear}>
                <jv-icon name="x" size="sm"></jv-icon>
              </button>`
            : nothing}
          <jv-icon class="chevron ${this.open ? 'open' : ''}" name="chevron-down" size="sm"></jv-icon>
        </div>
        ${this.renderMessage()}
      </div>
      ${this.open ? this.renderMenu() : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-tree-select': JvTreeSelect;
  }
}
