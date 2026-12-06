import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Inbox,
  SearchX,
  CircleCheck,
  CircleX,
  Info,
  Minus,
  Search,
  TriangleAlert,
  X,
} from 'lucide';
import type { JvIconSet } from './icon-registry.js';

/**
 * Iconos que usan los propios componentes de jv-ui. Se registran solos al importar `jv-icon`.
 * El resto de iconos de Lucide se registran a demanda (ver `@javimajado1/jv-ui/icons`).
 */
export const CORE_ICONS: JvIconSet = {
  'arrow-down': ArrowDown,
  'arrow-up': ArrowUp,
  'arrow-up-down': ArrowUpDown,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  'chevrons-left': ChevronsLeft,
  'chevrons-right': ChevronsRight,
  inbox: Inbox,
  'search-x': SearchX,
  'circle-check': CircleCheck,
  'circle-x': CircleX,
  info: Info,
  minus: Minus,
  search: Search,
  'triangle-alert': TriangleAlert,
  x: X,
};
