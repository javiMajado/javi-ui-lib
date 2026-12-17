export type JvKanbanColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface JvKanbanColumn {
  id: string;
  title: string;
  color?: JvKanbanColor;
  /** Tarjetas recomendadas como máximo. Al pasarse se avisa, pero no se impide. */
  limit?: number;
}

export interface JvKanbanCard {
  /** Único y obligatorio. */
  id: string;
  /** `id` de su columna. */
  column: string;
  title: string;
  description?: string;
  /** Dirección de una imagen, que se ve en la parte de arriba. */
  image?: string;
  tags?: string[];
  /** Nombre de la persona asignada: se muestra como avatar. */
  assignee?: string;
  /** Texto pequeño al pie, como la fecha de entrega. */
  meta?: string;
  /** No se puede mover. */
  locked?: boolean;
  /** Lo que necesite tu aplicación. El tablero lo conserva sin tocarlo. */
  data?: unknown;
}

export const cardsIn = (cards: readonly JvKanbanCard[], column: string): JvKanbanCard[] =>
  cards.filter((c) => c.column === column);

/**
 * Lleva una tarjeta a la posición `index` de una columna (contada sin ella). Devuelve otra lista, o la
 * misma si no cambia nada. El orden de las tarjetas es el de la lista.
 */
export function moveCard(cards: readonly JvKanbanCard[], id: string, column: string, index: number): readonly JvKanbanCard[] {
  const card = cards.find((c) => c.id === id);
  if (!card) return cards;
  const rest = cards.filter((c) => c !== card);
  const target = cardsIn(rest, column);
  const at = Math.min(target.length, Math.max(0, index));
  if (card.column === column && cardsIn(cards, column).indexOf(card) === at) return cards;
  const moved = card.column === column ? card : { ...card, column };
  // Delante de la que ocupa ese sitio o, al final, detrás de la última de la columna.
  const before = target[at];
  const last = target[target.length - 1];
  const position = before ? rest.indexOf(before) : last ? rest.indexOf(last) + 1 : rest.length;
  return [...rest.slice(0, position), moved, ...rest.slice(position)];
}
