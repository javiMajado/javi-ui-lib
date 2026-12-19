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
import { aggregate, clampPage, filterRows, getValue, paginate, sortRows } from './table-pipeline.js';
import { downloadText, toCsv, type JvCsvOptions } from './table-export.js';
import type {
  JvSortDirection,
  JvTableAction,
  JvTableColumn,
  JvTableFilters,
  JvTableRow,
} from './table-types.js';
import { I18nController } from '../../i18n/config.js';
import { booleanAttribute } from '../../utils/converters.js';
import { FloatingController } from '../../utils/floating.js';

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

export interface JvRowExpandDetail<T extends JvTableRow = JvTableRow> {
  row: T;
  key: unknown;
  expanded: boolean;
}

/** Ancho de las columnas de selección y de detalle, en píxeles. */
const LEAD_WIDTH = 44;
const MIN_WIDTH = 60;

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

  /** Claves de las columnas ocultas. */
  @property({ type: Array }) hiddenColumns: string[] = [];
  /** Muestra el botón para elegir qué columnas se ven. */
  @property({ type: Boolean, attribute: 'columns-menu' }) columnsMenu = false;
  /** Las columnas se pueden ensanchar arrastrando su borde o con las flechas. */
  @property({ type: Boolean, reflect: true }) resizable = false;
  /** Anchos elegidos por el usuario, en píxeles por clave. Guárdalos para recordarlos. */
  @property({ attribute: false }) columnWidths: Record<string, number> = {};
  /** Contenido que se despliega bajo cada fila. Si se indica, aparece el botón para abrirlo. */
  @property({ attribute: false }) rowDetail?: (row: JvTableRow) => unknown;
  /** Filas que tienen detalle (por defecto, todas). */
  @property({ attribute: false }) rowExpandable?: (row: JvTableRow) => boolean;
  /** Claves (rowKey) de las filas desplegadas. */
  @property({ type: Array }) expandedKeys: unknown[] = [];
  /** Las filas se enfocan con Tab y Enter emite `jv-row-click`. */
  @property({ type: Boolean, attribute: 'clickable-rows' }) clickableRows = false;

  @state() private hasToolbarSlot = false;
  @state() private columnsOpen = false;
  private readonly floating = new FloatingController(this);
  private resizes?: ResizeObserver;
  private drag?: { key: string; x: number; width: number };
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
        z-index: 2;
      }

      table.fixed {
        table-layout: fixed;
      }

      .fixed th,
      .fixed tr.data td {
        overflow: hidden;
        text-overflow: ellipsis;
      }

      thead th {
        position: relative;
      }

      .resizer {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: 9px;
        cursor: col-resize;
        touch-action: none;
        outline: none;
      }

      .resizer::after {
        content: '';
        position: absolute;
        top: 25%;
        right: 0;
        bottom: 25%;
        width: 1px;
        background: var(--jv-border-strong, #cbd5e1);
      }

      .resizer:hover::after,
      .resizer:focus-visible::after,
      .resizer:active::after {
        top: 0;
        bottom: 0;
        width: 3px;
        background: var(--jv-primary, #4338ca);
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

      tfoot td {
        padding: 0.75rem 1rem;
        font-weight: 600;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface-alt, #f1f5f9);
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .scroll tfoot td {
        position: sticky;
        bottom: 0;
        z-index: 2;
      }

      tbody td.pin,
      thead th.pin,
      tfoot td.pin {
        position: sticky;
        z-index: 1;
      }

      tbody td.pin {
        background: var(--jv-surface, #ffffff);
      }

      thead th.pin,
      .scroll tfoot td.pin {
        z-index: 3;
      }

      .pin.edge-left {
        border-right: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
      }

      .pin.edge-right {
        border-left: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
      }

      tr.clickable {
        cursor: pointer;
      }

      tr.clickable:focus-visible {
        outline: 2px solid var(--jv-primary, #4338ca);
        outline-offset: -2px;
      }

      tr.detail > td {
        padding: 1rem 1.25rem;
        background: var(--jv-surface, #ffffff);
      }

      /* No se va con el desplazamiento horizontal. */
      .detail-body {
        position: sticky;
        left: 1.25rem;
        width: fit-content;
        min-width: min(100%, calc(var(--wrap-width, 100%) - 2.5rem));
        max-width: calc(var(--wrap-width, 100%) - 2.5rem);
      }

      .expander {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        margin: -0.25rem 0;
        padding: 0;
        color: var(--jv-ink-muted, #475569);
        background: none;
        border: 0;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        vertical-align: middle;
      }

      .expander:hover {
        background: var(--jv-surface-hover, #f1f5f9);
      }

      .expander jv-icon {
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      .expander[aria-expanded='true'] jv-icon {
        transform: rotate(90deg);
      }

      .columns-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        height: 32px;
        padding: 0 0.75rem;
        font: inherit;
        font-size: 0.8125rem;
        font-weight: 500;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .columns-btn:hover {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .columns-list {
        position: fixed;
        inset: auto;
        z-index: var(--jv-z-dropdown, 1000);
        min-width: 180px;
        margin: 0;
        padding: 0.375rem;
        overflow: auto;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
      }

      .columns-list label {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.4rem 0.6rem;
        font-size: 0.8125rem;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .columns-list label:hover {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .columns-list input {
        width: 1rem;
        height: 1rem;
        margin: 0;
        accent-color: var(--jv-primary, #4338ca);
      }

      :host([compact]) thead th,
      :host([compact]) tbody td,
      :host([compact]) tfoot td {
        padding: 0.5rem 0.75rem;
      }

      :host([striped]:not([striped='false'])) tbody tr.even td {
        background: var(--jv-surface-alt, #f8fafc);
      }

      :host([hoverable]:not([hoverable='false'])) tbody tr.data:hover td {
        background: var(--jv-surface-hover, #f1f5f9);
      }

      tbody tr.selected td {
        background:
          linear-gradient(var(--jv-primary-soft, #eef2ff), var(--jv-primary-soft, #eef2ff)),
          var(--jv-surface, #ffffff) !important;
      }

      .sel {
        width: 44px;
        min-width: 44px;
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
    const filtered = filterRows(this.data, this.shownColumns, this.query, this.filters);
    const col = this.columns.find((c) => c.key === this.sortKey);
    return this.sortKey
      ? sortRows(filtered, col ?? { key: this.sortKey, label: '' }, this.sortDir, this.locale || this.i18n.locale)
      : filtered;
  }

  /** Columnas visibles en el orden en que se pintan: fijas a la izquierda, normales y fijas a la derecha. */
  private get shownColumns(): JvTableColumn[] {
    const shown = this.columns.filter((c) => !this.hiddenColumns.includes(c.key));
    const at = (side?: 'left' | 'right') => shown.filter((c) => c.pinned === side);
    return [...at('left'), ...at(undefined), ...at('right')];
  }

  private get leadCount(): number {
    return (this.rowDetail ? 1 : 0) + (this.selectable === 'none' ? 0 : 1);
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

  /** CSV con las columnas visibles y las filas del resultado actual (todas las páginas) o las seleccionadas. */
  toCsv(options: JvCsvOptions & { selected?: boolean } = {}): string {
    const { yes, no } = this.i18n.t.common;
    const rows = options.selected ? this.selectedRows : this.processedRows;
    return toCsv(this.shownColumns, rows, { locale: this.locale || this.i18n.locale, yes, no, ...options });
  }

  /** Descarga el CSV, listo para Excel. En modo `lazy` solo contiene las filas cargadas. */
  exportCsv(filename = 'datos.csv', options: JvCsvOptions & { selected?: boolean } = {}): void {
    // La marca BOM hace que Excel lea bien las tildes.
    downloadText(filename, `\ufeff${this.toCsv(options)}`, 'text/csv;charset=utf-8');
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

  protected updated(): void {
    this.syncLayout();
    const menu = this.renderRoot.querySelector<HTMLElement>('.columns-list');
    const button = this.renderRoot.querySelector<HTMLElement>('.columns-btn');
    if (menu && button) {
      this.floating.show(button, menu, { align: 'end', maxHeight: 360, onDetach: () => (this.columnsOpen = false) });
    } else this.floating.hide();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.searchTimer);
    document.removeEventListener('click', this.handleOutsideClick);
    this.columnsOpen = false;
    this.resizes?.disconnect();
    this.resizes = undefined;
  }

  /** Todas las columnas tienen ancho elegido: la tabla mide exactamente su suma. */
  private get isFixed(): boolean {
    const cols = this.shownColumns;
    return cols.length > 0 && cols.every((c) => this.columnWidths[c.key] > 0);
  }

  /** Ancho total, zona visible y distancia de cada columna fija a su borde (dependen del contenido). */
  private syncLayout = () => {
    const table = this.renderRoot.querySelector<HTMLElement>('table');
    if (!table) return;
    const cols = this.shownColumns;
    const width = cols.reduce((sum, c) => sum + (this.columnWidths[c.key] ?? 0), this.leadCount * LEAD_WIDTH);
    table.style.width = this.isFixed ? `${width}px` : '';

    table.style.setProperty('--wrap-width', `${table.parentElement!.clientWidth}px`);
    if (!this.rowDetail && !cols.some((c) => c.pinned)) {
      this.resizes?.disconnect();
      this.resizes = undefined;
      return;
    }
    const cells = Array.from(this.renderRoot.querySelectorAll<HTMLElement>('thead th'));
    const place = (list: HTMLElement[], side: 'left' | 'right') => {
      let offset = 0;
      list.forEach((cell, i) => {
        table.style.setProperty(`--pin-${side}-${i}`, `${offset}px`);
        offset += cell.getBoundingClientRect().width;
      });
    };
    place(cells.filter((c) => c.classList.contains('pin-left')), 'left');
    place(cells.filter((c) => c.classList.contains('pin-right')).reverse(), 'right');
    if (!this.resizes && typeof ResizeObserver === 'function') {
      this.resizes = new ResizeObserver(this.syncLayout);
      this.resizes.observe(table);
      this.resizes.observe(table.parentElement!);
    }
  };

  // ---------- Columnas ----------

  private toggleColumns(open = !this.columnsOpen) {
    this.columnsOpen = open;
    if (open) {
      document.addEventListener('click', this.handleOutsideClick);
      this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('.columns-list input:not(:disabled)')?.focus());
    } else document.removeEventListener('click', this.handleOutsideClick);
  }

  private handleOutsideClick = (e: MouseEvent) => {
    const inside = e.composedPath().some((n) => n instanceof Element && n.matches('.columns-list, .columns-btn') && n.getRootNode() === this.renderRoot);
    if (!inside) this.toggleColumns(false);
  };

  private handleColumnsKey(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !this.columnsOpen) return;
    e.preventDefault();
    e.stopPropagation(); // que no cierre también el modal que la contiene
    this.toggleColumns(false);
    this.renderRoot.querySelector<HTMLElement>('.columns-btn')?.focus();
  }

  private setColumnVisible(key: string, visible: boolean) {
    this.hiddenColumns = visible ? this.hiddenColumns.filter((k) => k !== key) : [...this.hiddenColumns, key];
    emitEvent(this, 'jv-columns-change', { hidden: [...this.hiddenColumns] });
  }

  /** Fija el ancho actual de todas las columnas, para que cambiar una no mueva las demás. */
  private freezeWidths(): Record<string, number> {
    const widths = { ...this.columnWidths };
    this.renderRoot.querySelectorAll<HTMLElement>('thead th[data-key]').forEach((th) => {
      widths[th.dataset.key!] = Math.round(th.getBoundingClientRect().width);
    });
    return widths;
  }

  private setWidth(key: string, width: number) {
    this.columnWidths = { ...this.columnWidths, [key]: Math.max(MIN_WIDTH, Math.round(width)) };
  }

  private emitResize(key: string) {
    emitEvent(this, 'jv-column-resize', { key, width: this.columnWidths[key], widths: { ...this.columnWidths } });
  }

  private startResize(e: PointerEvent, key: string) {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const widths = this.freezeWidths();
    this.drag = { key, x: e.clientX, width: widths[key] };
  }

  private moveResize(e: PointerEvent) {
    if (!this.drag || e.clientX === this.drag.x) return;
    this.columnWidths = this.freezeWidths();
    this.setWidth(this.drag.key, this.drag.width + e.clientX - this.drag.x);
  }

  private endResize(e: PointerEvent) {
    const drag = this.drag;
    this.drag = undefined;
    if (drag && e.clientX !== drag.x) this.emitResize(drag.key);
  }

  private resizeByKey(e: KeyboardEvent, key: string) {
    const step = { ArrowLeft: -16, ArrowRight: 16 }[e.key];
    if (!step) return;
    e.preventDefault();
    this.columnWidths = this.freezeWidths();
    this.setWidth(key, this.columnWidths[key] + step);
    this.emitResize(key);
  }

  private resetWidths(key: string) {
    this.columnWidths = {};
    this.emitResize(key);
  }

  private renderResizer(col: JvTableColumn) {
    return html`<span
      class="resizer"
      role="separator"
      tabindex="0"
      aria-orientation="vertical"
      aria-label=${this.i18n.t.table.resize(col.label)}
      aria-valuemin=${MIN_WIDTH}
      aria-valuenow=${this.columnWidths[col.key] ?? nothing}
      @pointerdown=${(e: PointerEvent) => this.startResize(e, col.key)}
      @pointermove=${this.moveResize}
      @pointerup=${this.endResize}
      @pointercancel=${this.endResize}
      @dblclick=${() => this.resetWidths(col.key)}
      @keydown=${(e: KeyboardEvent) => this.resizeByKey(e, col.key)}
    ></span>`;
  }

  private renderColumnsMenu() {
    const shown = this.shownColumns.length;
    const label = this.i18n.t.table.columns;
    return html`<div @keydown=${this.handleColumnsKey}>
      <button
        type="button"
        class="columns-btn jv-focus-ring"
        aria-haspopup="true"
        aria-expanded=${this.columnsOpen ? 'true' : 'false'}
        @click=${() => this.toggleColumns()}
      ><jv-icon name="columns-3" size="sm"></jv-icon>${label}</button>
      ${this.columnsOpen
        ? html`<div class="columns-list" popover="manual" role="group" aria-label=${label}>
            ${this.columns
              .filter((c) => c.hideable !== false && c.label)
              .map((c) => {
                const visible = !this.hiddenColumns.includes(c.key);
                return html`<label
                  ><input
                    type="checkbox"
                    .checked=${visible}
                    ?disabled=${visible && shown === 1}
                    @change=${(e: Event) => this.setColumnVisible(c.key, (e.target as HTMLInputElement).checked)}
                  />${c.label}</label
                >`;
              })}
          </div>`
        : nothing}
    </div>`;
  }

  // ---------- Detalle ----------

  private toggleRowDetail(row: JvTableRow, key: unknown) {
    const expanded = !this.expandedKeys.includes(key);
    this.expandedKeys = expanded ? [...this.expandedKeys, key] : this.expandedKeys.filter((k) => k !== key);
    emitEvent<JvRowExpandDetail>(this, 'jv-row-expand', { row, key, expanded });
  }

  private renderExpander(row: JvTableRow, key: unknown) {
    if (this.rowExpandable?.(row) === false) return nothing;
    const open = this.expandedKeys.includes(key);
    const t = this.i18n.t.table;
    return html`<button
      type="button"
      class="expander jv-focus-ring"
      aria-expanded=${open ? 'true' : 'false'}
      aria-label=${open ? t.collapseRow : t.expandRow}
      @click=${() => this.toggleRowDetail(row, key)}
    ><jv-icon name="chevron-right" size="sm"></jv-icon></button>`;
  }

  // ---------- Columnas fijas ----------

  /** Clases y posición de la celda `i` de la fila, contando las de detalle y selección. */
  private pin(i: number, cols = this.shownColumns): { cls: string; style: string } {
    const lead = this.leadCount;
    const left = cols.filter((c) => c.pinned === 'left').length;
    const right = cols.filter((c) => c.pinned === 'right').length;
    const leftCells = left ? left + lead : 0;
    if (i < leftCells) {
      return { cls: `pin pin-left ${i === leftCells - 1 ? 'edge-left' : ''}`, style: `left:var(--pin-left-${i});` };
    }
    const fromEnd = lead + cols.length - 1 - i;
    if (fromEnd < right) {
      return { cls: `pin pin-right ${fromEnd === right - 1 ? 'edge-right' : ''}`, style: `right:var(--pin-right-${fromEnd});` };
    }
    return { cls: '', style: '' };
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
    const lead = this.leadCount;
    const detailPin = this.pin(0);
    const selPin = this.pin(lead - 1);
    return html`<tr>
      ${this.rowDetail
        ? html`<th class="sel ${detailPin.cls}" style=${detailPin.style}>
            <span class="jv-sr-only">${this.i18n.t.table.expandRow}</span>
          </th>`
        : nothing}
      ${this.selectable === 'multiple'
        ? html`<th class="sel ${selPin.cls}" style=${selPin.style}>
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
          ? html`<th class="sel ${selPin.cls}" style=${selPin.style}><span class="jv-sr-only">${this.i18n.t.table.selectColumn}</span></th>`
          : nothing}
      ${this.shownColumns.map((col, i) => {
        const pin = this.pin(lead + i);
        const width = this.columnWidths[col.key] ? `${this.columnWidths[col.key]}px` : col.width;
        const sorted = this.sortKey === col.key;
        return html`<th
          class=${pin.cls}
          data-key=${col.key}
          style="text-align:${this.align(col)};${pin.style}${width ? `width:${width}` : ''}"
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
              : col.label}${this.resizable ? this.renderResizer(col) : nothing}
        </th>`;
      })}
    </tr>`;
  }

  private renderBody(rows: JvTableRow[]): TemplateResult {
    const cols = this.shownColumns;
    const lead = this.leadCount;
    const colspan = cols.length + lead;
    if (this.loading) {
      const count = this.pageSize || Math.max(3, Math.min(rows.length, 8)) || 5;
      return html`${Array.from(
        { length: count },
        (_, r) => html`<tr class=${r % 2 ? 'even' : ''} aria-hidden="true">
          ${Array.from({ length: lead }, () => html`<td class="sel"><span class="sk" style="width:1rem"></span></td>`)}
          ${cols.map(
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
    const expanded = new Set(this.rowDetail ? this.expandedKeys : []);
    const pins = Array.from({ length: colspan }, (_, i) => this.pin(i, cols));
    return html`${rows.map((row, index) => {
      const key = this.keyOf(row, index);
      const selected = keys.has(key);
      return html`<tr
        class="data ${index % 2 ? 'even' : ''} ${selected ? 'selected' : ''} ${this.clickableRows ? 'clickable' : ''}"
        tabindex=${this.clickableRows ? '0' : nothing}
        aria-selected=${this.selectable === 'none' ? nothing : selected ? 'true' : 'false'}
        @click=${() => emitEvent(this, 'jv-row-click', { row, index })}
        @contextmenu=${(e: MouseEvent) => emitEvent(this, 'jv-row-contextmenu', { row, index, originalEvent: e })}
        @keydown=${(e: KeyboardEvent) => {
          if (this.clickableRows && e.key === 'Enter' && e.target === e.currentTarget) emitEvent(this, 'jv-row-click', { row, index });
        }}
      >
        ${this.rowDetail
          ? html`<td class="sel ${pins[0].cls}" style=${pins[0].style} @click=${(e: Event) => e.stopPropagation()}>
              ${this.renderExpander(row, key)}
            </td>`
          : nothing}
        ${this.selectable === 'none'
          ? nothing
          : html`<td class="sel ${pins[lead - 1].cls}" style=${pins[lead - 1].style} @click=${(e: Event) => e.stopPropagation()}>
              <input
                type=${this.selectable === 'single' ? 'radio' : 'checkbox'}
                name="jv-table-sel"
                aria-label=${this.i18n.t.table.selectRow}
                .checked=${selected}
                @change=${(e: Event) => this.toggleRow(row, index, (e.target as HTMLInputElement).checked)}
              />
            </td>`}
        ${cols.map(
          (col, i) =>
            html`<td
              class="${col.type === 'number' ? 'num' : ''} ${pins[lead + i].cls}"
              style="text-align:${this.align(col)};${pins[lead + i].style}"
            >
              ${this.renderCell(col, row, index)}
            </td>`
        )}
      </tr>
      ${expanded.has(key) && this.rowExpandable?.(row) !== false
        ? html`<tr class="detail"><td colspan=${colspan}><div class="detail-body">${this.rowDetail!(row)}</div></td></tr>`
        : nothing}`;
    })}`;
  }

  private renderFooterCell(col: JvTableColumn, rows: JvTableRow[]): unknown {
    if (typeof col.footer === 'function') return col.footer(rows);
    if (!col.footer) return nothing;
    const value = aggregate(rows, col.key, col.footer);
    if (value === null) return '—';
    return col.footer === 'count' ? value.toLocaleString(this.locale || this.i18n.locale) : this.formatValue(col, {}, value);
  }

  /** Totales del resultado completo (todas las páginas); en modo lazy, de las filas cargadas. */
  private renderFoot() {
    const cols = this.shownColumns;
    if (this.loading || !cols.some((c) => c.footer)) return nothing;
    const rows = this.processedRows;
    const lead = this.leadCount;
    return html`<tfoot>
      <tr>
        ${Array.from({ length: lead }, (_, i) => html`<td class="sel ${this.pin(i, cols).cls}" style=${this.pin(i, cols).style}></td>`)}
        ${cols.map((col, i) => {
          const pin = this.pin(lead + i, cols);
          return html`<td
            class="${col.type === 'number' ? 'num' : ''} ${pin.cls}"
            style="text-align:${this.align(col)};${pin.style}"
          >${i === 0 && !col.footer ? this.i18n.t.table.total : this.renderFooterCell(col, rows)}</td>`;
        })}
      </tr>
    </tfoot>`;
  }

  render() {
    const rows = this.visibleRows;
    const showToolbar = this.searchable || this.columnsMenu || this.hasToolbarSlot;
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
          ${this.columnsMenu ? this.renderColumnsMenu() : nothing}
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
        <table class=${this.isFixed ? 'fixed' : ''} aria-busy=${this.loading ? 'true' : 'false'}>
          ${this.caption ? html`<caption>${this.caption}</caption>` : nothing}
          <thead>${this.renderHeader(rows)}</thead>
          <tbody>${this.renderBody(rows)}</tbody>
          ${this.renderFoot()}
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
