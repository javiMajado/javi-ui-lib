import { normalizeText } from '../components/table/table-pipeline.js';

/** Índice del siguiente elemento habilitado, dando la vuelta. -1 si no hay ninguno. */
export function nextEnabled(disabled: readonly boolean[], from: number, step: 1 | -1): number {
  const n = disabled.length;
  for (let k = 1; k <= n; k++) {
    const i = (((from + step * k) % n) + n) % n;
    if (!disabled[i]) return i;
  }
  return -1;
}

/** Búsqueda al teclear: acumula letras seguidas («ma» → Madrid), sin distinguir acentos. */
export class Typeahead {
  private buffer = '';
  private timer?: ReturnType<typeof setTimeout>;

  /** True si la tecla escribe una letra y no es un atajo. */
  static accepts(e: KeyboardEvent): boolean {
    return e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey;
  }

  find(key: string, labels: readonly string[], disabled: readonly boolean[], current: number): number {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (this.buffer = ''), 500);
    this.buffer += normalizeText(key);
    if (!this.buffer) return -1;
    // Repetir la misma letra recorre las opciones que empiezan por ella.
    const repeated = [...this.buffer].every((c) => c === this.buffer[0]);
    const term = repeated ? this.buffer[0] : this.buffer;
    const start = repeated ? current + 1 : Math.max(0, current);
    for (let k = 0; k < labels.length; k++) {
      const i = (start + k) % labels.length;
      if (!disabled[i] && normalizeText(labels[i]).startsWith(term)) return i;
    }
    return -1;
  }
}
