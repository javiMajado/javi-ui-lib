import { normalizeText } from '../table/table-pipeline.js';

export interface JvTreeItem {
  /** Único en todo el árbol. */
  id: string;
  label: string;
  icon?: string;
  children?: JvTreeItem[];
  disabled?: boolean;
  /** Texto a la derecha, como una cantidad. */
  badge?: string | number;
  /** Tiene hijos que aún no se han cargado: se piden a `loadChildren` al desplegarlo. */
  lazy?: boolean;
  /** Lo que necesite tu aplicación. */
  data?: unknown;
}

export interface TreeRow {
  item: JvTreeItem;
  level: number;
  parent: JvTreeItem | null;
  /** Posición entre sus hermanos visibles, desde 1. */
  position: number;
  siblings: number;
  expandable: boolean;
  open: boolean;
}

export type CheckState = 'on' | 'off' | 'mixed';

/** Hijos ya conocidos: los del propio elemento o los que se han cargado después. */
export type ChildrenOf = (item: JvTreeItem) => readonly JvTreeItem[];

/** Filas visibles, en orden. Con `query`, las que coinciden y sus antecesores, ya desplegados. */
export function visibleRows(
  items: readonly JvTreeItem[],
  childrenOf: ChildrenOf,
  expanded: ReadonlySet<string>,
  query = ''
): TreeRow[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  const matches = (item: JvTreeItem) => {
    const label = normalizeText(item.label);
    return words.every((w) => label.includes(w));
  };
  const keeps = (item: JvTreeItem): boolean => matches(item) || childrenOf(item).some(keeps);
  const rows: TreeRow[] = [];
  const walk = (list: readonly JvTreeItem[], level: number, parent: JvTreeItem | null, filtering: boolean) => {
    const shown = filtering ? list.filter(keeps) : list;
    shown.forEach((item, i) => {
      const children = childrenOf(item);
      // De un elemento que coincide se ven todos los hijos, pero plegados salvo que alguno coincida.
      const inside = filtering && children.some(keeps);
      const open = inside || expanded.has(item.id);
      const expandable = children.length > 0 || Boolean(item.lazy);
      rows.push({ item, level, parent, position: i + 1, siblings: shown.length, expandable, open: expandable && open });
      if (open) walk(children, level + 1, item, inside);
    });
  };
  walk(items, 1, null, words.length > 0);
  return rows;
}

/** Los que se pueden marcar de verdad: los que no tienen hijos. */
export function leavesOf(item: JvTreeItem, childrenOf: ChildrenOf): JvTreeItem[] {
  const children = childrenOf(item);
  return children.length ? children.flatMap((c) => leavesOf(c, childrenOf)) : [item];
}

export function checkState(item: JvTreeItem, childrenOf: ChildrenOf, checked: ReadonlySet<string>): CheckState {
  const leaves = leavesOf(item, childrenOf);
  const on = leaves.filter((l) => checked.has(l.id)).length;
  return on === 0 ? 'off' : on === leaves.length ? 'on' : 'mixed';
}

/** Marca o desmarca un elemento con todo lo que tiene dentro, sin tocar lo deshabilitado. */
export function toggleChecked(item: JvTreeItem, childrenOf: ChildrenOf, checked: readonly string[]): string[] {
  const open = (i: JvTreeItem): JvTreeItem[] => {
    if (i.disabled) return [];
    const children = childrenOf(i);
    return children.length ? children.flatMap(open) : [i];
  };
  const ids = open(item).map((l) => l.id);
  const current = new Set(checked);
  const turnOff = ids.length > 0 && ids.every((id) => current.has(id));
  ids.forEach((id) => (turnOff ? current.delete(id) : current.add(id)));
  return [...current];
}
