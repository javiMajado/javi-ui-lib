import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import '../icon/jv-icon.js';
import '../badge/jv-badge.js';
import '../avatar/jv-avatar.js';
import '../input/jv-input.js';
import '../tooltip/jv-tooltip.js';
import '../paginator/jv-paginator.js';
import type { JvPageChangeDetail } from '../paginator/jv-paginator.js';
import type { JvBadgeVariant } from '../badge/jv-badge.js';
import { clampPage, filterRows, getValue, paginate, sortRows } from './table-pipeline.js';
import type {
  JvSortDirection,
  JvTableAction,
  JvTableColumn,
  JvTableFilters,
  JvTableRow,
} from './table-types.js';
import { I18nController } from '../../i18n/config.js';
import { booleanAttribute } from '../../utils/converters.js';

export * from './table-types.js';

export type JvTableSelectionMode = 'none' | 'single' | 'multiple';

export interface JvRowActionDetail<T extends JvTableRow = JvTableRow> {
  action: string;
  row: T;
  index: number;
}

export interface JvSelectionChangeDetail<T extends JvTableRow = JvTableRow> {
  keys: unknown[];
  rows: T[];
}

/** Estado que la tabla emite para cargar datos en el servidor (modo lazy). */
export interface JvTableQueryDetail {
  query: string;
  filters: JvTableFilters;
  sortKey: string;
  sortDir: JvSortDirection;
  page: number;
  pageSize: number;
}

/**
 * Tabla de datos con búsqueda, filtros, orden, paginación, selección y celdas enriquecidas.
 *
 * Toda la lógica de datos vive en `table-pipeline.ts` (funciones puras); el componente solo pinta.
 * En modo `lazy` no procesa nada en cliente: emite `jv-query` y pinta lo que le pases en `data`.
 */
@customElement('jv-table')
export class JvTable extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: Array }) columns: JvTableColumn[] = [];
  @property({ type: Array }) data: JvTableRow[] = [];
  /** Campo que identifica cada fila (para la selección). Si falta, se usa la posición. */
  @property({ type: String, attribute: 'row-key' }) rowKey = 'id';

  @property({ reflect: true, converter: booleanAttribute }) striped = true;
  @property({ reflect: true, converter: booleanAttribute }) hoverable = true;
  @property({ type: Boolean, reflect: true }) compact = false;
  /** Texto sin datos. Por defecto, el del idioma configurado. */
  @property({ type: String, attribute: 'empty-text' }) emptyText = '';
  /** Descripción de la tabla para lectores de pantalla. */
  @property({ type: String }) caption = '';
  /** Formato regional para números y fechas. Por defecto, el locale global (configureJvUi). */
  @property({ type: String }) locale = '';

  /** Muestra el buscador global en la barra superior. */
  @property({ type: Boolean, reflect: true }) searchable = false;
  @property({ type: String, attribute: 'search-placeholder' }) searchPlaceholder = '';
  /** Texto de búsqueda actual. */
  @property({ type: String }) query = '';
  /** Filtros por columna: `{ estado: 'Activo', plan: ['Pro', 'Enterprise'] }` o predicados. */
  @property({ type: Object }) filters: JvTableFilters = {};

  @property({ type: String, attribute: 'sort-key' }) sortKey = '';
  @property({ type: String, attribute: 'sort-dir' }) sortDir: JvSortDirection = 'asc';

  /** Filas por página. 0 = sin paginación. */
  @property({ type: Number, attribute: 'page-size' }) pageSize = 0;
  @property({ type: Number }) page = 1;
  @property({ type: Array, attribute: 'page-size-options' }) pageSizeOptions: number[] = [10, 25, 50];

  @property({ type: String, reflect: true }) selectable: JvTableSelectionMode = 'none';
  /** Claves (rowKey) de las filas seleccionadas. */
  @property({ type: Array }) selectedKeys: unknown[] = [];

  @property({ type: Boolean, reflect: true }) loading = false;
  /** Datos en servidor: la tabla no filtra, ordena ni pagina; emite `jv-query`. */
  @property({ type: Boolean, reflect: true }) lazy = false;
  /** Total de registros en modo lazy (para el paginador). */
  @property({ type: Number, attribute: 'total-records' }) totalRecords = 0;
  /** Altura máxima con scroll y cabecera fija (p. ej. '420px'). */
  @property({ type: String, attribute: 'max-height' }) maxHeight = '';

  @state() private hasToolbarSlot = false;
  private searchTimer?: ReturnType<typeof setTimeout>;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 0.75rem;
      }

      .toolbar-start {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: 0.75rem;
        flex: 1 1 320px;
        min-width: 0;
      }

      .search {
        flex: 1 1 220px;
        max-width: 360px;
      }

      .toolbar-end {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        align-items: center;
      }

      .bulk {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem 0.75rem;
        padding: 0.5rem 0.75rem;
        margin-bottom: 0.75rem;
        border-radius: var(--jv-radius-md, 8px);
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        font-size: 0.85rem;
        font-weight: 600;
      }

      .bulk .spacer {
        flex: 1;
      }

      .link {
        appearance: none;
        border: 0;
        background: none;
        font: inherit;
        color: inherit;
        text-decoration: underline;
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 4px;
      }

      .table-wrap {
        width: 100%;
        overflow: auto;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0;
        font-size: 0.875rem;
      }

      caption {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
      }

      thead th {
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink-muted, #475569);
        font-weight: 600;
        text-transform: uppercase;
        font-size: 0.75rem;
        letter-spacing: 0.05em;
        padding: 0.75rem 1rem;
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        white-space: nowrap;
        text-align: left;
      }

      .scroll thead th {
        position: sticky;
        top: 0;
        z-index: 1;
      }

      .sort-btn {
        appearance: none;
        border: 0;
        background: none;
        padding: 0.125rem 0.25rem;
        margin: -0.125rem -0.25rem;
        border-radius: 4px;
        font: inherit;
        color: inherit;
        letter-spacing: inherit;
        text-transform: inherit;
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        cursor: pointer;
      }

      .sort-icon {
        opacity: 0.45;
        transition: opacity var(--jv-transition-fast, 140ms ease);
      }

      .sort-btn:hover .sort-icon,
      .sort-icon.active {
        opacity: 1;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      tbody td {
        padding: 0.75rem 1rem;
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        color: var(--jv-ink, #0f172a);
        vertical-align: middle;
      }

      tbody tr:last-child td {
        border-bottom: none;
      }

      :host([compact]) thead th,
      :host([compact]) tbody td {
        padding: 0.5rem 0.75rem;
      }

      :host([striped]:not([striped='false'])) tbody tr:nth-child(even) td {
        background: var(--jv-surface-alt, #f8fafc);
      }

      :host([hoverable]:not([hoverable='false'])) tbody tr.data:hover td {
        background: var(--jv-surface-hover, #f1f5f9);
      }

      tbody tr.selected td {
        background: var(--jv-primary-soft, #eef2ff) !important;
      }

      .sel {
        width: 2.75rem;
        padding-right: 0 !important;
      }

      .sel input {
        width: 1rem;
        height: 1rem;
        margin: 0;
        accent-color: var(--jv-primary, #4338ca);
        cursor: pointer;
        vertical-align: middle;
      }

      .cell {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        max-width: 100%;
      }

      .cell.person {
        white-space: nowrap;
      }

      .cell jv-icon {
        color: var(--jv-ink-muted, #475569);
      }

      .num {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      .muted {
        color: var(--jv-ink-subtle, #94a3b8);
      }

      .yes {
        color: var(--jv-success, #15803d);
      }

      .no {
        color: var(--jv-ink-subtle, #94a3b8);
      }

      .actions {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        white-space: nowrap;
      }

      .act {
        appearance: none;
        border: var(--jv-border-width, 1px) solid transparent;
        background: transparent;
        color: var(--jv-ink-muted, #475569);
        height: 2rem;
        min-width: 2rem;
        padding: 0 0.5rem;
        border-radius: var(--jv-radius-sm, 6px);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        font: inherit;
        font-size: 0.8125rem;
        font-weight: 500;
        cursor: pointer;
        transition:
          background-color var(--jv-transition-fast, 140ms ease),
          color var(--jv-transition-fast, 140ms ease);
      }

      .act.icon-only {
        padding: 0;
        width: 2rem;
      }

      .act:hover:not(:disabled) {
        background: var(--jv-surface-hover, #f1f5f9);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      .act.danger:hover:not(:disabled) {
        background: var(--jv-danger-soft, #fef2f2);
        color: var(--jv-danger, #dc2626);
      }

      .act:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .empty td {
        padding: 2.5rem 1rem;
        text-align: center;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface, #ffffff) !important;
      }

      .empty-inner {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
      }

      .empty jv-icon {
        color: var(--jv-ink-subtle, #94a3b8);
      }

      .sk {
        display: block;
        height: 0.75rem;
        border-radius: 999px;
        background: linear-gradient(
          90deg,
          var(--jv-surface-alt, #f1f5f9) 25%,
          var(--jv-surface-hover, #e2e8f0) 50%,
          var(--jv-surface-alt, #f1f5f9) 75%
        );
        background-size: 200% 100%;
        animation: shimmer 1.2s linear infinite;
      }

      @keyframes shimmer {
        from {
          background-position: 200% 0;
        }
        to {
          background-position: -200% 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .sk {
          animation: none;
        }
      }

      .footer {
        margin-top: 0.75rem;
      }
    `,
  ];

  // ---------- Datos derivados ----------

  private get filteredSorted(): JvTableRow[] {
    if (this.lazy) return this.data;
    const filtered = filterRows(this.data, this.columns, this.query, this.filters);
    const col = this.columns.find((c) => c.key === this.sortKey);
    return this.sortKey
      ? sortRows(filtered, col ?? { key: this.sortKey, label: '' }, this.sortDir, this.locale || this.i18n.locale)
      : filtered;
  }

  private get total(): number {
    return this.lazy ? this.totalRecords : this.filteredSorted.length;
  }

  /** Filas visibles en la página actual. */
  get visibleRows(): JvTableRow[] {
    if (this.lazy) return this.data;
    return paginate(this.filteredSorted, this.page, this.pageSize);
  }

  /** Filas seleccionadas (de entre todos los datos cargados). */
  get selectedRows(): JvTableRow[] {
    const keys = new Set(this.selectedKeys);
    return this.data.filter((r, i) => keys.has(this.keyOf(r, i)));
  }

  /** Resultado completo de búsqueda + filtros + orden (útil para exportar). */
  get processedRows(): JvTableRow[] {
    return this.filteredSorted;
  }

  clearSelection(): void {
    this.setSelection([]);
  }

  private keyOf(row: JvTableRow, fallbackIndex?: number): unknown {
    const v = getValue(row, this.rowKey);
    if (v !== undefined && v !== null) return v;
    const i = this.data.indexOf(row);
    return i >= 0 ? i : fallbackIndex;
  }

  // ---------- Ciclo de vida ----------

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!this.lazy && (changed.has('data') || changed.has('filters') || changed.has('pageSize'))) {
      this.page = clampPage(this.page, this.total, this.pageSize);
    }
  }

  private emitQuery() {
    emitEvent<JvTableQueryDetail>(this, 'jv-query', {
      query: this.query,
      filters: this.filters,
      sortKey: this.sortKey,
      sortDir: this.sortDir,
      page: this.page,
      pageSize: this.pageSize,
    });
  }

  // ---------- Interacción ----------

  private toggleSort(col: JvTableColumn) {
    if (!col.sortable) return;
    if (this.sortKey === col.key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = col.key;
      this.sortDir = 'asc';
    }
    emitEvent(this, 'jv-sort', { key: this.sortKey, direction: this.sortDir });
    if (this.lazy) this.emitQuery();
  }

  private onSearch(e: CustomEvent<{ value: string }>) {
    const value = e.detail?.value ?? '';
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.query = value;
      this.page = 1;
      emitEvent(this, 'jv-filter', { query: this.query, filters: this.filters });
      if (this.lazy) this.emitQuery();
    }, 150);
  }

  private onPage(e: CustomEvent<JvPageChangeDetail>) {
    e.stopPropagation();
    this.page = e.detail.page;
    this.pageSize = e.detail.pageSize;
    emitEvent<JvPageChangeDetail>(this, 'jv-page', { page: this.page, pageSize: this.pageSize });
    if (this.lazy) this.emitQuery();
  }

  private setSelection(keys: unknown[]) {
    this.selectedKeys = keys;
    const rows = this.selectedRows;
    emitEvent<JvSelectionChangeDetail>(this, 'jv-selection-change', { keys, rows });
  }

  private toggleRow(row: JvTableRow, index: number, checked: boolean) {
    const key = this.keyOf(row, index);
    if (this.selectable === 'single') {
      this.setSelection(checked ? [key] : []);
      return;
    }
    const set = new Set(this.selectedKeys);
    if (checked) set.add(key);
    else set.delete(key);
    this.setSelection([...set]);
  }

  private toggleAllVisible(checked: boolean) {
    const set = new Set(this.selectedKeys);
    this.visibleRows.forEach((r, i) => (checked ? set.add(this.keyOf(r, i)) : set.delete(this.keyOf(r, i))));
    this.setSelection([...set]);
  }

  private runAction(e: Event, action: JvTableAction, row: JvTableRow, index: number) {
    e.stopPropagation();
    emitEvent<JvRowActionDetail>(this, 'jv-row-action', { action: action.id, row, index });
  }

  // ---------- Celdas ----------

  private formatValue(col: JvTableColumn, row: JvTableRow, value: unknown): string {
    if (col.format) return col.format(value, row);
    if (value === null || value === undefined || value === '') return '';
    const locale = this.locale || this.i18n.locale;
    if (typeof value === 'number') return value.toLocaleString(locale);
    if (value instanceof Date) return value.toLocaleDateString(locale);
    return String(value);
  }

  private renderIcon(col: JvTableColumn, row: JvTableRow) {
    const name = typeof col.icon === 'function' ? col.icon(row) : col.icon;
    if (!name) return nothing;
    const color = typeof col.iconColor === 'function' ? col.iconColor(row) : col.iconColor;
    return html`<jv-icon name=${name} size="sm" style=${color ? `color:${color}` : nothing}></jv-icon>`;
  }

  private renderActions(col: JvTableColumn, row: JvTableRow, index: number) {
    const actions = (col.actions ?? []).filter((a) => !a.hidden?.(row));
    return html`<span class="actions">
      ${actions.map((a) => {
        const iconOnly = a.iconOnly ?? Boolean(a.icon);
        const btn = html`<button
          type="button"
          class="act jv-focus-ring ${iconOnly ? 'icon-only' : ''} ${a.danger ? 'danger' : ''}"
          aria-label=${a.label}
          ?disabled=${a.disabled?.(row) ?? false}
          @click=${(e: Event) => this.runAction(e, a, row, index)}
        >
          ${a.icon ? html`<jv-icon name=${a.icon} size="sm"></jv-icon>` : nothing}
          ${iconOnly ? nothing : a.label}
        </button>`;
        return iconOnly ? html`<jv-tooltip text=${a.label} delay="300">${btn}</jv-tooltip>` : btn;
      })}
    </span>`;
  }

  private renderCell(col: JvTableColumn, row: JvTableRow, index: number): unknown {
    if (col.render) return col.render(row, index);
    if (col.type === 'actions') return this.renderActions(col, row, index);

    const value = getValue(row, col.key);
    const text = this.formatValue(col, row, value);

    switch (col.type) {
      case 'badge': {
        if (!text) return html`<span class="muted">—</span>`;
        const variant: JvBadgeVariant =
          typeof col.badge === 'function' ? col.badge(row) : (col.badge?.[String(value)] ?? 'neutral');
        return html`<jv-badge variant=${variant} pill size="sm">${this.renderIcon(col, row)}${text}</jv-badge>`;
      }
      case 'boolean':
        return value
          ? html`<jv-icon class="yes" name="check" size="sm" label=${this.i18n.t.common.yes}></jv-icon>`
          : html`<jv-icon class="no" name="minus" size="sm" label=${this.i18n.t.common.no}></jv-icon>`;
      case 'avatar': {
        const src = col.avatarSrc ? String(getValue(row, col.avatarSrc) ?? '') : '';
        return html`<span class="cell person"
          ><jv-avatar name=${text} src=${src} size="sm" shape="circle"></jv-avatar><span>${text}</span></span
        >`;
      }
      default:
        if (!text) return html`<span class="muted">—</span>`;
        return col.icon
          ? html`<span class="cell">${this.renderIcon(col, row)}<span>${text}</span></span>`
          : text;
    }
  }

  private align(col: JvTableColumn): string {
    return col.align ?? (col.type === 'number' ? 'right' : col.type === 'actions' ? 'right' : 'left');
  }

  // ---------- Render ----------

  private renderHeader(rows: JvTableRow[]) {
    const keys = new Set(this.selectedKeys);
    const visibleKeys = rows.map((r, i) => this.keyOf(r, i));
    const selectedVisible = visibleKeys.filter((k) => keys.has(k)).length;
    return html`<tr>
      ${this.selectable === 'multiple'
        ? html`<th class="sel">
            <input
              type="checkbox"
              aria-label=${this.i18n.t.table.selectAll}
              .checked=${rows.length > 0 && selectedVisible === rows.length}
              .indeterminate=${selectedVisible > 0 && selectedVisible < rows.length}
              ?disabled=${rows.length === 0}
              @change=${(e: Event) => this.toggleAllVisible((e.target as HTMLInputElement).checked)}
            />
          </th>`
        : this.selectable === 'single'
          ? html`<th class="sel"><span class="jv-sr-only">${this.i18n.t.table.selectColumn}</span></th>`
          : nothing}
      ${this.columns.map((col) => {
        const sorted = this.sortKey === col.key;
        return html`<th
          style="text-align:${this.align(col)};${col.width ? `width:${col.width}` : ''}"
          aria-sort=${col.sortable ? (sorted ? (this.sortDir === 'asc' ? 'ascending' : 'descending') : 'none') : nothing}
        >
          ${col.type === 'actions'
            ? html`<span class="jv-sr-only">${col.label}</span>`
            : col.sortable
              ? html`<button type="button" class="sort-btn jv-focus-ring" @click=${() => this.toggleSort(col)}>
                  <span>${col.label}</span>
                  <jv-icon
                    class="sort-icon ${sorted ? 'active' : ''}"
                    name=${sorted ? (this.sortDir === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-up-down'}
                    size="14"
                  ></jv-icon>
                </button>`
              : col.label}
        </th>`;
      })}
    </tr>`;
  }

  private renderBody(rows: JvTableRow[]): TemplateResult {
    const colspan = this.columns.length + (this.selectable === 'none' ? 0 : 1);
    if (this.loading) {
      const count = this.pageSize || Math.max(3, Math.min(rows.length, 8)) || 5;
      return html`${Array.from(
        { length: count },
        (_, r) => html`<tr aria-hidden="true">
          ${this.selectable === 'none' ? nothing : html`<td class="sel"><span class="sk" style="width:1rem"></span></td>`}
          ${this.columns.map(
            (_c, c) =>
              html`<td><span class="sk" style="width:${40 + ((r * 7 + c * 13) % 50)}%"></span></td>`
          )}
        </tr>`
      )}`;
    }
    if (!rows.length) {
      const t = this.i18n.t;
      const filtered = this.query.trim() !== '' || Object.values(this.filters).some((f) => f !== '' && f != null);
      return html`<tr class="empty">
        <td colspan=${colspan}>
          <slot name="empty">
            <span class="empty-inner">
              <jv-icon name=${filtered ? 'search-x' : 'inbox'} size="xl" stroke-width="1.5"></jv-icon>
              <span>${filtered && this.query ? t.table.noResults(this.query) : filtered ? t.table.noMatches : this.emptyText || t.table.empty}</span>
            </span>
          </slot>
        </td>
      </tr>`;
    }
    const keys = new Set(this.selectedKeys);
    return html`${rows.map((row, index) => {
      const key = this.keyOf(row, index);
      const selected = keys.has(key);
      return html`<tr
        class="data ${selected ? 'selected' : ''}"
        aria-selected=${this.selectable === 'none' ? nothing : selected ? 'true' : 'false'}
        @click=${() => emitEvent(this, 'jv-row-click', { row, index })}
      >
        ${this.selectable === 'none'
          ? nothing
          : html`<td class="sel" @click=${(e: Event) => e.stopPropagation()}>
              <input
                type=${this.selectable === 'single' ? 'radio' : 'checkbox'}
                name="jv-table-sel"
                aria-label=${this.i18n.t.table.selectRow}
                .checked=${selected}
                @change=${(e: Event) => this.toggleRow(row, index, (e.target as HTMLInputElement).checked)}
              />
            </td>`}
        ${this.columns.map(
          (col) =>
            html`<td class=${col.type === 'number' ? 'num' : ''} style="text-align:${this.align(col)}">
              ${this.renderCell(col, row, index)}
            </td>`
        )}
      </tr>`;
    })}`;
  }

  render() {
    const rows = this.visibleRows;
    const showToolbar = this.searchable || this.hasToolbarSlot;
    const selectedCount = this.selectedKeys.length;

    return html`
      <div class="toolbar" ?hidden=${!showToolbar}>
        <div class="toolbar-start">
          ${this.searchable
            ? html`<jv-input
                class="search"
                type="search"
                placeholder=${this.searchPlaceholder || this.i18n.t.table.search}
                aria-label=${this.searchPlaceholder || this.i18n.t.table.search}
                .value=${this.query}
                clearable
                @jv-input=${this.onSearch}
              >
                <jv-icon slot="prefix" name="search" size="sm"></jv-icon>
              </jv-input>`
            : nothing}
          <slot name="toolbar" @slotchange=${(e: Event) => (this.hasToolbarSlot = this.slotHasContent(e) || this.hasToolbarSlot)}></slot>
        </div>
        <div class="toolbar-end">
          <slot name="toolbar-end" @slotchange=${(e: Event) => (this.hasToolbarSlot = this.slotHasContent(e) || this.hasToolbarSlot)}></slot>
        </div>
      </div>

      <div class="bulk" ?hidden=${this.selectable !== 'multiple' || selectedCount === 0} role="status">
        <span>${this.i18n.t.table.selected(selectedCount)}</span>
        <span class="spacer"></span>
        <slot name="bulk-actions"></slot>
        <button type="button" class="link jv-focus-ring" @click=${() => this.clearSelection()}>${this.i18n.t.table.clearSelection}</button>
      </div>

      <div
        class="table-wrap ${this.maxHeight ? 'scroll' : ''}"
        style=${this.maxHeight ? `max-height:${this.maxHeight}` : nothing}
      >
        <table aria-busy=${this.loading ? 'true' : 'false'}>
          ${this.caption ? html`<caption>${this.caption}</caption>` : nothing}
          <thead>${this.renderHeader(rows)}</thead>
          <tbody>${this.renderBody(rows)}</tbody>
        </table>
      </div>

      ${this.pageSize > 0 && this.total > 0
        ? html`<jv-paginator
            class="footer"
            .total=${this.total}
            .page=${this.page}
            .pageSize=${this.pageSize}
            .pageSizeOptions=${this.pageSizeOptions}
            @jv-page=${this.onPage}
          ></jv-paginator>`
        : nothing}
    `;
  }

  private slotHasContent(e: Event): boolean {
    const slot = e.target as HTMLSlotElement;
    return slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent?.trim());
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-table': JvTable;
  }
}
