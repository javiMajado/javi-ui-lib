/**
 * Reglas de navegación del stepper, separadas del componente para poder testearlas sin DOM.
 */
export interface StepInfo {
  disabled: boolean;
  error: boolean;
}

export type StepStatus = 'active' | 'completed' | 'error' | 'upcoming' | 'disabled';

export interface NavState {
  steps: readonly StepInfo[];
  active: number;
  /** Paso más lejano visitado (para el modo lineal). */
  maxVisited: number;
  linear: boolean;
}

export function canNavigateTo(state: NavState, target: number): boolean {
  const step = state.steps[target];
  if (!step || step.disabled || target === state.active) return false;
  if (!state.linear) return true;
  // En modo lineal: se puede volver atrás, avanzar uno, o saltar a pasos ya visitados.
  return target <= Math.max(state.active + 1, state.maxVisited);
}

/** Siguiente índice navegable en una dirección, saltando pasos deshabilitados. -1 si no hay. */
export function findNavigable(state: NavState, direction: 1 | -1): number {
  for (let i = state.active + direction; i >= 0 && i < state.steps.length; i += direction) {
    if (!state.steps[i].disabled) return canNavigateTo(state, i) ? i : -1;
  }
  return -1;
}

export function stepStatus(state: Pick<NavState, 'steps' | 'active'>, index: number): StepStatus {
  const step = state.steps[index];
  if (index === state.active) return step.error ? 'error' : 'active';
  if (step.disabled) return 'disabled';
  if (step.error) return 'error';
  return index < state.active ? 'completed' : 'upcoming';
}
