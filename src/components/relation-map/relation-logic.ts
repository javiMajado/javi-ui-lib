import type { JvNodeCard, JvNodeColor } from '../org-chart/node-card.js';

export interface JvRelationColumn {
  id: string;
  /** Encabezado de la columna, como «Sedes» o «Servicios». */
  title: string;
}

export interface JvRelationNode extends JvNodeCard {
  /** Único en todo el mapa. */
  id: string;
  /** `id` de su columna. */
  column: string;
}

export interface JvRelationLink {
  /** `id` del elemento de origen. */
  from: string;
  /** `id` del elemento de destino. */
  to: string;
  /** Texto corto sobre la línea. */
  label?: string;
  /** Color de la línea. */
  color?: JvNodeColor;
  /** Línea discontinua, por ejemplo para una relación de respaldo o prevista. */
  dashed?: boolean;
  /** Lo que necesite tu aplicación. */
  data?: unknown;
}

/** `id` de los elementos de cada columna, en el orden en que se pintan. */
export type ColumnOrder = Map<string, string[]>;

/** Orden de partida: el de `nodes`, repartido por columnas. Ignora los de columnas que no existen. */
export function initialOrder(columns: readonly JvRelationColumn[], nodes: readonly JvRelationNode[]): ColumnOrder {
  const order: ColumnOrder = new Map(columns.map((c) => [c.id, []]));
  nodes.forEach((n) => order.get(n.column)?.push(n.id));
  return order;
}

/** Cruces entre líneas que unen el mismo par de columnas. */
export function countCrossings(order: ColumnOrder, links: readonly JvRelationLink[]): number {
  const where = new Map<string, [string, number]>();
  order.forEach((ids, col) => ids.forEach((id, i) => where.set(id, [col, i])));
  const groups = new Map<string, [number, number][]>();
  links.forEach((l) => {
    const a = where.get(l.from);
    const b = where.get(l.to);
    if (!a || !b || a[0] === b[0]) return;
    const [left, right] = a[0] < b[0] ? [a, b] : [b, a];
    const key = `${left[0]}\u0000${right[0]}`;
    const list = groups.get(key) ?? [];
    list.push([left[1], right[1]]);
    groups.set(key, list);
  });
  let crossings = 0;
  groups.forEach((list) => {
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const [a1, b1] = list[i];
        const [a2, b2] = list[j];
        if ((a1 - a2) * (b1 - b2) < 0) crossings++;
      }
  });
  return crossings;
}

/**
 * Reordena cada columna para que se crucen menos líneas (método del baricentro): cada elemento se
 * coloca a la altura media de aquellos con los que se relaciona, barriendo de izquierda a derecha y
 * de vuelta. Se queda con el mejor orden encontrado; a igualdad, respeta el orden de partida.
 */
export function orderColumns(
  columns: readonly JvRelationColumn[],
  nodes: readonly JvRelationNode[],
  links: readonly JvRelationLink[],
  sweeps = 4
): ColumnOrder {
  const start = initialOrder(columns, nodes);
  const colIndex = new Map(columns.map((c, i) => [c.id, i]));
  const colOf = new Map(nodes.map((n) => [n.id, colIndex.get(n.column) ?? -1]));
  const neighbours = new Map<string, string[]>();
  links.forEach(({ from, to }) => {
    if (!colOf.has(from) || !colOf.has(to)) return;
    neighbours.set(from, [...(neighbours.get(from) ?? []), to]);
    neighbours.set(to, [...(neighbours.get(to) ?? []), from]);
  });

  let order = start;
  let best = start;
  let bestCrossings = countCrossings(start, links);
  if (bestCrossings === 0) return start;

  const position = (o: ColumnOrder) => {
    const pos = new Map<string, number>();
    o.forEach((ids) => ids.forEach((id, i) => pos.set(id, (i + 0.5) / ids.length)));
    return pos;
  };
  const reorder = (o: ColumnOrder, c: number, side: 'left' | 'right'): ColumnOrder => {
    const pos = position(o);
    const col = columns[c].id;
    const ids = o.get(col) ?? [];
    const keyed = ids.map((id, i) => {
      const near = (neighbours.get(id) ?? []).filter((n) => (side === 'left' ? colOf.get(n)! < c : colOf.get(n)! > c));
      const bary = near.length ? near.reduce((s, n) => s + pos.get(n)!, 0) / near.length : pos.get(id)!;
      return { id, bary, i };
    });
    keyed.sort((a, b) => a.bary - b.bary || a.i - b.i);
    const next = new Map(o);
    next.set(col, keyed.map((k) => k.id));
    return next;
  };

  for (let s = 0; s < sweeps; s++) {
    for (let c = 1; c < columns.length; c++) order = reorder(order, c, 'left');
    for (let c = columns.length - 2; c >= 0; c--) order = reorder(order, c, 'right');
    const crossings = countCrossings(order, links);
    if (crossings < bestCrossings) {
      best = order;
      bestCrossings = crossings;
      if (crossings === 0) break;
    }
  }
  return best;
}

export interface Related {
  /** Todo lo que lleva hasta el elemento, siguiendo las líneas hacia atrás. */
  upstream: Set<string>;
  /** Todo lo que sale del elemento, siguiendo las líneas hacia delante. */
  downstream: Set<string>;
}

/** Elementos relacionados con uno a cualquier distancia, por delante y por detrás. */
export function relatedTo(id: string, links: readonly JvRelationLink[]): Related {
  const walk = (start: string, next: (l: JvRelationLink) => [string, string]) => {
    const seen = new Set<string>();
    const queue = [start];
    while (queue.length) {
      const current = queue.shift()!;
      links.forEach((l) => {
        const [a, b] = next(l);
        if (a === current && b !== start && !seen.has(b)) {
          seen.add(b);
          queue.push(b);
        }
      });
    }
    return seen;
  };
  return { downstream: walk(id, (l) => [l.from, l.to]), upstream: walk(id, (l) => [l.to, l.from]) };
}

/** Si una línea forma parte de algún camino que pasa por el elemento. */
export function onPath(link: JvRelationLink, id: string, related: Related): boolean {
  const { upstream, downstream } = related;
  const toward = upstream.has(link.from) && (link.to === id || upstream.has(link.to));
  const away = (link.from === id || downstream.has(link.from)) && downstream.has(link.to);
  return toward || away;
}
