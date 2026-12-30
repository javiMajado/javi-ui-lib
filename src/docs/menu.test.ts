import { describe, expect, it } from 'vitest';
import { ALL_STORIES } from './stories.js';
import { COMPONENT_GROUPS, DOC_LINKS, EXAMPLES, groupOf } from './menu.js';

describe('menú de la web', () => {
  it('cada ficha está en un grupo, y solo en uno', () => {
    const ids = COMPONENT_GROUPS.flatMap((g) => g.ids);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(ALL_STORIES.map((s) => s.id).sort());
  });

  it('las páginas sueltas no chocan con las fichas', () => {
    const extra = [...DOC_LINKS, ...EXAMPLES].map((l) => l.id);
    expect(extra.filter((id) => ALL_STORIES.some((s) => s.id === id))).toEqual([]);
  });

  it('da el grupo de cada página', () => {
    expect([groupOf('tokens'), groupOf('example-listado'), groupOf('input'), groupOf('nada')]).toEqual([
      'Documentación',
      'Dashboards',
      'Formularios',
      '',
    ]);
  });
});
