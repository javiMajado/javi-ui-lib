import { icons } from 'lucide';
import { describe, expect, it, vi } from 'vitest';
import { IconRegistry, toIconName, type JvIconNode } from './icon-registry.js';

const CHECK: JvIconNode = [['path', { d: 'M20 6 9 17l-5-5' }]];
const STAR: JvIconNode = [['polygon', { points: '12 2 15 9 22 9' }]];

describe('toIconName', () => {
  it.each([
    ['ChevronDown', 'chevron-down'],
    ['chevronDown', 'chevron-down'],
    ['chevron-down', 'chevron-down'],
    ['ALargeSmall', 'a-large-small'],
    ['Trash2', 'trash-2'],
    ['circle_check', 'circle-check'],
  ])('%s -> %s', (input, expected) => {
    expect(toIconName(input)).toBe(expected);
  });
});

describe('IconRegistry', () => {
  it('registra y resuelve con cualquier convención de nombre', () => {
    const r = new IconRegistry();
    r.register({ CircleCheck: CHECK });
    expect(r.get('circle-check')).toBe(CHECK);
    expect(r.get('CircleCheck')).toBe(CHECK);
    expect(r.has('circleCheck')).toBe(true);
    expect(r.names()).toEqual(['circle-check']);
  });

  it('encuentra los iconos cuyo nombre acaba en letras o cifras sueltas', () => {
    const r = new IconRegistry();
    r.register({ ArrowDownAZ: CHECK, ArrowDown01: STAR });
    expect(r.get('arrow-down-a-z')).toBe(CHECK);
    expect(r.get('arrow-down-0-1')).toBe(STAR);
  });

  it('encuentra todos los iconos de Lucide por el nombre de su web, sin mezclarlos', () => {
    const r = new IconRegistry();
    r.register(icons);
    const wrong = Object.entries(icons).filter(([name, node]) => r.get(name) !== node);
    expect(wrong.map(([name]) => name)).toEqual([]);
  });

  it('devuelve undefined para nombres vacíos o desconocidos', () => {
    const r = new IconRegistry();
    expect(r.get('')).toBeUndefined();
    expect(r.get('no-existe')).toBeUndefined();
  });

  it('usa los resolvers solo cuando no hay icono registrado y se pueden quitar', () => {
    const r = new IconRegistry();
    r.register({ star: CHECK });
    const resolver = vi.fn((name: string) => (name === 'star' || name === 'extra' ? STAR : undefined));
    const remove = r.addResolver(resolver);
    expect(r.get('star')).toBe(CHECK);
    expect(r.get('extra')).toBe(STAR);
    remove();
    expect(r.get('extra')).toBeUndefined();
  });

  it('notifica a los suscriptores al registrar y permite desuscribirse', () => {
    const r = new IconRegistry();
    const listener = vi.fn();
    const off = r.subscribe(listener);
    r.register({ a: CHECK });
    expect(listener).toHaveBeenCalledTimes(1);
    off();
    r.register({ b: STAR });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignora entradas que no son iconos', () => {
    const r = new IconRegistry();
    const listener = vi.fn();
    r.subscribe(listener);
    r.register({ raro: 'no-soy-un-icono' as unknown as JvIconNode });
    expect(r.names()).toEqual([]);
    expect(listener).not.toHaveBeenCalled();
  });
});
