import type { JvBadgeVariant } from '../badge/jv-badge.js';

export type JvTableRow = Record<string, unknown>;

/** Lo que puede devolver `render`: un TemplateResult de Lit, un nodo del DOM, texto o número. */
export type JvTableCellContent = unknown;

export type JvTableColumnType = 'text' | 'number' | 'badge' | 'boolean' | 'avatar' | 'actions';

export interface JvTableAction<T extends JvTableRow = JvTableRow> {
  /** Identificador que llega en el evento `jv-row-action`. */
  id: string;
  /** Texto del botón; si es solo icono, se usa como tooltip y aria-label. */
  label: string;
  icon?: string;
  /** Solo icono (por defecto, true si hay icono). */
  iconOnly?: boolean;
  /** Pinta la acción en rojo. */
  danger?: boolean;
  disabled?: (row: T) => boolean;
  hidden?: (row: T) => boolean;
}

/** Cálculo del pie de una columna. Ignora los valores que no son números (salvo `count`). */
export type JvTableAggregate = 'sum' | 'avg' | 'min' | 'max' | 'count';

export interface JvTableColumn<T extends JvTableRow = JvTableRow> {
  /** Campo de la fila. Admite rutas con puntos: `cliente.nombre`. */
  key: string;
  label: string;
  type?: JvTableColumnType;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  /** Ancho CSS de la columna (p. ej. '120px' o '20%'). */
  width?: string;
  /** Si la búsqueda global mira esta columna (por defecto sí, salvo acciones). */
  searchable?: boolean;
  /** Icono antes del valor: nombre fijo o calculado por fila. */
  icon?: string | ((row: T) => string | undefined);
  /** Color CSS del icono: fijo o por fila (p. ej. 'var(--jv-success)'). */
  iconColor?: string | ((row: T) => string | undefined);
  /** Texto a mostrar a partir del valor (moneda, fechas…). También se usa al buscar. */
  format?: (value: unknown, row: T) => string;
  /** type 'badge': variante por valor o calculada. */
  badge?: Partial<Record<string, JvBadgeVariant>> | ((row: T) => JvBadgeVariant);
  /** type 'avatar': campo con la URL de la imagen (opcional). */
  avatarSrc?: string;
  /** type 'actions': botones de la fila. */
  actions?: JvTableAction<T>[];
  /** Valor usado para ordenar, si no es el propio campo. */
  sortValue?: (row: T) => unknown;
  /** Se queda a la vista al desplazar la tabla en horizontal. */
  pinned?: 'left' | 'right';
  /** `false`: no se puede ocultar desde el menú de columnas. */
  hideable?: boolean;
  /** Pie de la columna: un cálculo (usa `format`, con la fila vacía) o una función con las filas. */
  footer?: JvTableAggregate | ((rows: T[]) => JvTableCellContent);
  /** Valor para exportar a CSV, si no es el propio campo. */
  exportValue?: (row: T) => unknown;
  /** Control total de la celda. */
  render?: (row: T, index: number) => JvTableCellContent;
}

/** Valor de filtro por columna: igualdad, lista de valores aceptados o predicado. */
export type JvTableFilterValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ReadonlyArray<string | number | boolean>
  | ((value: unknown, row: JvTableRow) => boolean);

export type JvTableFilters = Record<string, JvTableFilterValue>;

export type JvSortDirection = 'asc' | 'desc';
