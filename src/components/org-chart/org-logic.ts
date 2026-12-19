import type { JvNodeCard } from './node-card.js';

export interface JvOrgNode extends JvNodeCard {
  /** Único en todo el organigrama. */
  id: string;
  children?: JvOrgNode[];
}

export interface OrgEntry {
  node: JvOrgNode;
  parent: JvOrgNode | null;
  /** Hermanos, incluido el propio nodo, en orden. */
  siblings: readonly JvOrgNode[];
  level: number;
}

/** Índice de todos los nodos por `id`, con su padre y sus hermanos. */
export function indexNodes(roots: readonly JvOrgNode[]): Map<string, OrgEntry> {
  const map = new Map<string, OrgEntry>();
  const walk = (list: readonly JvOrgNode[], parent: JvOrgNode | null, level: number) =>
    list.forEach((node) => {
      map.set(node.id, { node, parent, siblings: list, level });
      walk(node.children ?? [], node, level + 1);
    });
  walk(roots, null, 1);
  return map;
}

/** Nodos que dependen de uno, a cualquier nivel. */
export function countDescendants(node: JvOrgNode): number {
  return (node.children ?? []).reduce((n, child) => n + 1 + countDescendants(child), 0);
}

/** `id` de los nodos con hijos que hay hasta `depth` niveles (1 = solo las raíces). */
export function idsWithChildren(roots: readonly JvOrgNode[], fromLevel = 1): string[] {
  const out: string[] = [];
  const walk = (list: readonly JvOrgNode[], level: number) =>
    list.forEach((node) => {
      if (node.children?.length) {
        if (level >= fromLevel) out.push(node.id);
        walk(node.children, level + 1);
      }
    });
  walk(roots, 1);
  return out;
}

/** Antecesores de un nodo, de la raíz hacia abajo, sin incluirlo. */
export function ancestorIds(index: Map<string, OrgEntry>, id: string): string[] {
  const out: string[] = [];
  for (let parent = index.get(id)?.parent; parent; parent = index.get(parent.id)?.parent ?? null) out.unshift(parent.id);
  return out;
}
