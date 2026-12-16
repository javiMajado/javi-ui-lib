const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

/** «5MB», «500 kB» o un número de bytes. 0 = sin límite. */
export function parseSize(size: string | number | null | undefined): number {
  if (typeof size === 'number') return size;
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*([kmgt]?b)?\s*$/i.exec(size ?? '');
  if (!m) return 0;
  return Math.round(Number(m[1].replace(',', '.')) * 1024 ** Math.max(0, UNITS.indexOf((m[2] ?? 'B').toUpperCase())));
}

export function formatSize(bytes: number, locale: string): string {
  const i = bytes > 0 ? Math.min(UNITS.length - 1, Math.floor(Math.log2(bytes) / 10)) : 0;
  const n = bytes / 1024 ** i;
  return `${n.toLocaleString(locale, { maximumFractionDigits: n < 10 && i > 0 ? 1 : 0 })} ${UNITS[i]}`;
}

/** `.pdf,image/*` → «PDF, imágenes». */
export function describeAccept(accept: string, families: Record<string, string>): string {
  const names = accept.split(',').map((r) => r.trim()).filter((r) => r && r !== '*/*').map((r) => {
    if (r.startsWith('.')) return r.slice(1).toUpperCase();
    const [family, subtype] = r.split('/');
    return subtype === '*' ? (families[family] ?? family) : (subtype ?? r).toUpperCase();
  });
  return [...new Set(names)].join(', ');
}

/** Comprueba el atributo `accept`: extensiones (`.pdf`), tipos (`image/png`) y familias (`image/*`). */
export function matchesAccept(file: { name: string; type: string }, accept: string): boolean {
  const rules = accept.toLowerCase().split(',').map((r) => r.trim()).filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((r) =>
    r.startsWith('.') ? name.endsWith(r) : r === '*/*' || (r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r)
  );
}
