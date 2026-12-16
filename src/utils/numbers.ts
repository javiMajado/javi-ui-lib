/** Quita los restos binarios de los decimales (0.1 + 0.2 → 0.3). */
export const cleanFloat = (n: number): number => Number(n.toPrecision(15));

export function roundTo(n: number, decimals: number): number {
  const abs = Math.abs(n);
  // Desplazar la coma como texto evita 1.005 → 1.00; con notación exponencial no hace falta.
  const shifted = String(abs).includes('e') ? abs * 10 ** decimals : Number(`${abs}e${decimals}`);
  return cleanFloat((Math.sign(n) * Math.round(shifted)) / 10 ** decimals);
}

/** Decimales que tiene un número (para no perder precisión al sumar el paso). */
export function decimalsOf(n: number): number {
  const [mantissa, exponent] = String(n).split('e');
  return Math.max(0, (mantissa.split('.')[1]?.length ?? 0) - Number(exponent ?? 0));
}

function decimalSeparator(locale: string): string {
  return new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === 'decimal')?.value ?? '.';
}

/**
 * Lee un número escrito a mano según el idioma: `1.234,5` en español, `1,234.5` en inglés.
 * Si solo aparece el otro separador y no parece de millares, se toma como decimal: así «12.5»
 * escrito con el teclado numérico funciona también en español. Null si no es un número.
 */
export function parseNumber(text: string, locale: string): number | null {
  let s = text.replace(/[\s\u00a0\u202f%€$£¥'’]/g, '').replace(/\u2212/g, '-');
  const decimal = decimalSeparator(locale);
  const group = decimal === ',' ? '.' : ',';
  const escaped = group === '.' ? '\\.' : ',';
  if (!s.includes(decimal) && s.split(group).length === 2 && !new RegExp(`^[-+]?[1-9]\\d{0,2}${escaped}\\d{3}$`).test(s)) {
    s = s.replace(group, '.');
  } else {
    if (s.includes(group) && !new RegExp(`^[-+]?\\d{1,3}(${escaped}\\d{2,3})*(${decimal === '.' ? '\\.' : ','}\\d*)?$`).test(s)) {
      return null;
    }
    s = s.split(group).join('').replace(decimal, '.');
  }
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
}

/** Siguiente valor al pulsar + o −, dentro de los límites y sin restos decimales. */
export function stepValue(value: number | null, step: number, times: number, min?: number, max?: number): number {
  const from = value ?? (min !== undefined && min > 0 ? min : max !== undefined && max < 0 ? max : 0);
  const next = value === null && from !== 0 ? from : from + step * times;
  const rounded = roundTo(next, Math.max(decimalsOf(step), decimalsOf(from)));
  return Math.min(Math.max(rounded, min ?? -Infinity), max ?? Infinity);
}
