import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { Typeahead } from '../../utils/list-navigation.js';
import '../icon/jv-icon.js';
import '../spinner/jv-spinner.js';
import { checkState, toggleChecked, visibleRows, type JvTreeItem, type TreeRow } from './tree-logic.js';

export type { JvTreeItem } from './tree-logic.js';

const toList = (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean);

/**
 * Árbol de elementos anidados: carpetas, categorías, permisos…
 *
 * - Al pulsar un elemento se elige (`selected`) y avisa con `jv-select`. Si es una carpeta, además se
 *   despliega o se pliega (`jv-toggle`).
 * - Con `checkable`, cada uno tiene una casilla. `checked` guarda solo los del último nivel: marcar una
 *   carpeta marca todo lo que hay dentro. Pulsar el nombre de un elemento sin hijos lo marca; el de una
 *   carpeta, la despliega.
 * - `filter` deja a la vista lo que coincide y sus carpetas; conéctalo a un `jv-input`.
 * - Para cargar los hijos al desplegar, marca el elemento como `lazy` y define `loadChildren`.
 *
 * Teclado: flechas para moverse, desplegar y plegar; Enter para elegir; Espacio para marcar; letras para buscar.
 */
@customElement('jv-tree')
export class JvTree extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ attribute: false }) items: JvTreeItem[] = [];
  /** `id` del elemento elegido. */
  @property({ type: String }) selected = '';
  /** `id` de los desplegados. Como atributo, separados por comas. */
  @property({ converter: { fromAttribute: toList } }) expanded: string[] = [];
  @property({ type: Boolean, reflect: true }) checkable = false;
  /** `id` de los marcados, solo del último nivel. Como atributo, separados por comas. */
  @property({ converter: { fromAttribute: toList } }) checked: string[] = [];
  @property({ type: String }) filter = '';
  /** Nombre del árbol para lectores de pantalla. */
  @property({ type: String }) label = '';
  /** Pide los hijos de un elemento `lazy`. */
  @property({ attribute: false }) loadChildren?: (item: JvTreeItem) => Promise<JvTreeItem[]>;

  @state() private loading: ReadonlySet<string> = new Set();
  /** Elemento en el que se detiene Tab. */
  @state() private cursor = '';

  private readonly loaded = new Map<string, JvTreeItem[]>();
  private readonly typeahead = new Typeahead();
  private rows: TreeRow[] = [];
  private focusCursor = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .row {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        min-height: 2rem;
        padding: 0.1875rem 0.5rem 0.1875rem calc(0.25rem + (var(--level) - 1) * 1.25rem);
        font-size: 0.875rem;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        outline: none;
        user-select: none;
      }

      .row:hover {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .row:focus-visible {
        box-shadow: inset 0 0 0 2px var(--jv-primary, #4338ca);
      }

      .row.selected {
        font-weight: 600;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-primary-soft, #eef2ff);
      }

      .row[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .arrow {
        flex: none;
        width: 1.25rem;
        height: 1.25rem;
        display: grid;
        place-items: center;
        color: var(--jv-ink-muted, #475569);
        border-radius: 4px;
      }

      .arrow.expandable {
        cursor: pointer;
      }

      .arrow.expandable:hover {
        background: var(--jv-border-color, #e2e8f0);
      }

      .arrow jv-icon {
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      .open > .arrow jv-icon {
        transform: rotate(90deg);
      }

      .box {
        flex: none;
        width: 18px;
        height: 18px;
        display: grid;
        place-items: center;
        color: var(--jv-on-primary, #ffffff);
        background: var(--jv-surface, #ffffff);
        border: 1.5px solid var(--jv-border-strong, #cbd5e1);
        border-radius: 5px;
      }

      .box.on,
      .box.mixed {
        background: var(--jv-primary, #4338ca);
        border-color: var(--jv-primary, #4338ca);
      }

      .icon {
        color: var(--jv-ink-muted, #475569);
      }

      .selected .icon {
        color: inherit;
      }

      .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .badge {
        flex: none;
        font-size: 0.75rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        color: var(--jv-ink-muted, #475569);
      }

      .empty {
        padding: 0.75rem;
        font-size: 0.875rem;
        color: var(--jv-ink-muted, #475569);
      }

      @media (prefers-reduced-motion: reduce) {
        .arrow jv-icon {
          transition: none;
        }
      }
    `,
  ];

  private childrenOf = (item: JvTreeItem): readonly JvTreeItem[] => item.children ?? this.loaded.get(item.id) ?? [];

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('items') || changed.has('expanded')) this.loadPending();
    this.rows = visibleRows(this.items, this.childrenOf, new Set(this.expanded), this.filter);
    if (!this.rows.some((r) => r.item.id === this.cursor)) {
      this.cursor = (this.rows.find((r) => r.item.id === this.selected) ?? this.rows[0])?.item.id ?? '';
    }
  }

  protected updated(): void {
    if (!this.focusCursor) return;
    this.focusCursor = false;
    const row = [...this.renderRoot.querySelectorAll<HTMLElement>('.row')].find((r) => r.dataset.id === this.cursor);
    row?.focus();
  }

  // ---------- Desplegar ----------

  /** Despliega todo lo que ya está cargado. */
  public expandAll(): void {
    const ids: string[] = [];
    const walk = (list: readonly JvTreeItem[]) =>
      list.forEach((i) => {
        const children = this.childrenOf(i);
        if (children.length) ids.push(i.id);
        walk(children);
      });
    walk(this.items);
    this.expanded = ids;
  }

  public collapseAll(): void {
    this.expanded = [];
  }

  /** Pide los hijos de los desplegados que aún no los tienen. */
  private loadPending() {
    const open = new Set(this.expanded);
    const walk = (list: readonly JvTreeItem[]) =>
      list.forEach((item) => {
        if (open.has(item.id) && item.lazy && !item.children && !this.loaded.has(item.id)) void this.load(item);
        walk(this.childrenOf(item));
      });
    walk(this.items);
  }

  private async load(item: JvTreeItem) {
    if (!this.loadChildren || this.loading.has(item.id)) return;
    this.loading = new Set(this.loading).add(item.id);
    try {
      this.loaded.set(item.id, await this.loadChildren(item));
    } catch {
      // Se pliega: al desplegarlo otra vez, se vuelve a intentar.
      this.expanded = this.expanded.filter((id) => id !== item.id);
    } finally {
      const rest = new Set(this.loading);
      rest.delete(item.id);
      this.loading = rest;
    }
  }

  private toggle(row: TreeRow, open = !row.open) {
    if (!row.expandable || row.open === open) return;
    const { id } = row.item;
    this.expanded = open ? [...this.expanded, id] : this.expanded.filter((x) => x !== id);
    emitEvent(this, 'jv-toggle', { id, open, item: row.item });
  }

  // ---------- Elegir y marcar ----------

  private select(row: TreeRow) {
    if (row.item.disabled) return;
    this.selected = row.item.id;
    emitEvent(this, 'jv-select', { id: row.item.id, item: row.item });
  }

  private check(row: TreeRow) {
    if (row.item.disabled) return;
    this.checked = toggleChecked(row.item, this.childrenOf, this.checked);
    emitEvent(this, 'jv-change', { checked: this.checked });
  }

  private handleClick(e: Event, row: TreeRow) {
    const part = (e.target as Element).closest<HTMLElement>('.arrow, .box');
    this.cursor = row.item.id;
    if (part?.classList.contains('arrow') && row.expandable) this.toggle(row);
    else if (part?.classList.contains('box')) this.check(row);
    else if (row.expandable) {
      // Pulsar una carpeta también la despliega o la pliega. Con casillas no se marca: para eso está la casilla.
      if (!this.checkable) this.select(row);
      if (!row.item.disabled) this.toggle(row);
    } else if (this.checkable) this.check(row);
    else this.select(row);
  }

  private moveTo(index: number) {
    const row = this.rows[index];
    if (!row) return;
    this.cursor = row.item.id;
    this.focusCursor = true;
    this.requestUpdate();
  }

  private handleKeyDown(e: KeyboardEvent) {
    const at = this.rows.findIndex((r) => r.item.id === this.cursor);
    const row = this.rows[at];
    if (!row) return;
    const actions: Record<string, () => void> = {
      ArrowDown: () => this.moveTo(at + 1),
      ArrowUp: () => this.moveTo(at - 1),
      Home: () => this.moveTo(0),
      End: () => this.moveTo(this.rows.length - 1),
      ArrowRight: () => {
        if (row.expandable && !row.open) this.toggle(row, true);
        else if (this.rows[at + 1]?.parent === row.item) this.moveTo(at + 1);
      },
      ArrowLeft: () => {
        // Con un filtro puesto, lo que coincide sigue a la vista: plegar no haría nada.
        if (row.open && this.expanded.includes(row.item.id)) this.toggle(row, false);
        else if (row.parent) this.moveTo(this.rows.findIndex((r) => r.item === row.parent));
      },
      Enter: () => this.select(row),
      ' ': () => (this.checkable ? this.check(row) : this.select(row)),
    };
    const action = actions[e.key];
    if (action) {
      e.preventDefault();
      action();
    } else if (Typeahead.accepts(e)) {
      const labels = this.rows.map((r) => r.item.label);
      this.moveTo(this.typeahead.find(e.key, labels, labels.map(() => false), at));
    }
  }

  // ---------- Render ----------

  private renderRow(row: TreeRow, checked: ReadonlySet<string>) {
    const { item } = row;
    const state = this.checkable ? checkState(item, this.childrenOf, checked) : 'off';
    const selected = item.id === this.selected;
    return html`<div
      class="row ${selected ? 'selected' : ''} ${row.open ? 'open' : ''}"
      style="--level:${row.level}"
      role="treeitem"
      tabindex=${item.id === this.cursor ? '0' : '-1'}
      data-id=${item.id}
      aria-label=${item.badge === undefined ? item.label : `${item.label}, ${item.badge}`}
      aria-level=${row.level}
      aria-posinset=${row.position}
      aria-setsize=${row.siblings}
      aria-expanded=${row.expandable ? String(row.open) : nothing}
      aria-selected=${selected ? 'true' : 'false'}
      aria-checked=${this.checkable ? { on: 'true', off: 'false', mixed: 'mixed' }[state] : nothing}
      aria-disabled=${item.disabled ? 'true' : nothing}
      aria-busy=${this.loading.has(item.id) ? 'true' : nothing}
      @click=${(e: Event) => this.handleClick(e, row)}
    >
      <span class="arrow ${row.expandable ? 'expandable' : ''}">
        ${this.loading.has(item.id)
          ? html`<jv-spinner size="sm" variant="ink"></jv-spinner>`
          : row.expandable
            ? html`<jv-icon name="chevron-right" size="sm"></jv-icon>`
            : nothing}
      </span>
      ${this.checkable
        ? html`<span class="box ${state}"
            >${state === 'off'
              ? nothing
              : html`<jv-icon name=${state === 'on' ? 'check' : 'minus'} size="12" stroke-width="3"></jv-icon>`}</span
          >`
        : nothing}
      ${item.icon ? html`<jv-icon class="icon" name=${item.icon} size="sm"></jv-icon>` : nothing}
      <span class="name">${item.label}</span>
      ${item.badge === undefined ? nothing : html`<span class="badge">${item.badge}</span>`}
    </div>`;
  }

  render() {
    if (!this.rows.length) {
      const t = this.i18n.t;
      return html`<div class="empty" role="status">${this.filter.trim() ? t.select.noResults : t.tree.empty}</div>`;
    }
    const checked = new Set(this.checked);
    return html`<div
      role="tree"
      aria-label=${this.label || this.getAttribute('aria-label') || this.i18n.t.tree.label}
      aria-multiselectable=${this.checkable ? 'true' : nothing}
      @keydown=${this.handleKeyDown}
    >
      ${repeat(
        this.rows,
        (r) => r.item.id,
        (r) => this.renderRow(r, checked)
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-tree': JvTree;
  }
}
