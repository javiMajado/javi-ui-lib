// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../card/jv-card.js';
import type { JvCard } from '../card/jv-card.js';
import './jv-carousel.js';
import type { JvCarousel } from './jv-carousel.js';

async function settle(el: LitElement) {
  for (let i = 0; i < 4; i++) await el.updateComplete;
}
async function mount<T extends LitElement>(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as T;
  await settle(el);
  return el;
}
const $ = <T extends HTMLElement>(el: HTMLElement, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const $$ = (el: HTMLElement, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)];
const slides = (n: number) => Array.from({ length: n }, (_, i) => `<img src="${i}.jpg" alt="${i}" />`).join('');

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('<jv-carousel>', () => {
  it('pone los controles encima de las imágenes y debajo de lo demás', async () => {
    const where = async (markup: string) => $(await mount<JvCarousel>(markup), '.carousel').classList.contains('outside');
    expect(await where(`<jv-carousel>${slides(3)}</jv-carousel>`)).toBe(false);
    expect(await where('<jv-carousel><a href="#"><img src="a.jpg" alt="" /></a><img src="b.jpg" alt="" /></jv-carousel>')).toBe(false);
    expect(await where('<jv-carousel><div>Uno</div><div>Dos</div></jv-carousel>')).toBe(true);
    expect(await where('<jv-carousel controls="overlay"><div>Uno</div><div>Dos</div></jv-carousel>')).toBe(false);
  });

  it('avanza, se para en los extremos y avisa', async () => {
    const el = await mount<JvCarousel>(`<jv-carousel>${slides(3)}</jv-carousel>`);
    const seen: number[] = [];
    el.addEventListener('jv-change', (e) => seen.push((e as CustomEvent).detail.index));
    expect($<HTMLButtonElement>(el, '.previous').disabled).toBe(true);
    $(el, '.next').click();
    await settle(el);
    $$(el, '.dot')[2].click();
    await settle(el);
    expect($<HTMLButtonElement>(el, '.next').disabled).toBe(true);
    el.next();
    expect(seen).toEqual([1, 2]);
    expect($(el, '.dot[aria-current]').getAttribute('aria-label')).toBe('Ir al 3');
  });

  it('con loop da la vuelta', async () => {
    const el = await mount<JvCarousel>(`<jv-carousel loop>${slides(3)}</jv-carousel>`);
    el.previous();
    expect(el.index).toBe(2);
    el.next();
    expect(el.index).toBe(0);
  });

  it('con varias a la vista hay menos posiciones y avanza por grupos', async () => {
    const el = await mount<JvCarousel>(`<jv-carousel per-view="2">${slides(5)}</jv-carousel>`);
    expect($$(el, '.dot')).toHaveLength(4);
    el.next();
    el.next();
    expect(el.index).toBe(3);
  });

  it('si son muchas, escribe la posición; si cabe todo, no hay controles', async () => {
    const el = await mount<JvCarousel>(`<jv-carousel index="2">${slides(12)}</jv-carousel>`);
    expect($(el, '.position').textContent).toBe('3 / 12');
    const one = await mount<JvCarousel>(`<jv-carousel>${slides(1)}</jv-carousel>`);
    expect($$(one, 'button')).toHaveLength(0);
  });

  it('avanza solo, salvo en pausa o con el ratón encima', async () => {
    vi.useFakeTimers();
    const el = await mount<JvCarousel>(`<jv-carousel autoplay="2">${slides(2)}</jv-carousel>`);
    vi.advanceTimersByTime(2000);
    expect(el.index).toBe(1);
    vi.advanceTimersByTime(2000);
    expect(el.index).toBe(0);
    $(el, '.carousel').dispatchEvent(new Event('mouseenter'));
    await settle(el);
    vi.advanceTimersByTime(6000);
    expect(el.index).toBe(0);
    $(el, '.carousel').dispatchEvent(new Event('mouseleave'));
    $(el, '.pause').click();
    await settle(el);
    vi.advanceTimersByTime(6000);
    expect(el.index).toBe(0);
    expect($(el, '.pause').getAttribute('aria-label')).toBe('Reanudar el avance automático');
  });
});

describe('<jv-card> con imagen', () => {
  it('la pone arriba o a un lado, con su texto alternativo', async () => {
    const el = await mount<JvCard>('<jv-card title="Local" image="a.jpg" image-alt="Fachada" image-ratio="4/3"></jv-card>');
    expect($(el, 'img').getAttribute('alt')).toBe('Fachada');
    expect($(el, '.image').getAttribute('style')).toBe('aspect-ratio:4/3');
    el.imagePosition = 'end';
    await settle(el);
    expect($(el, 'article').className).toContain('side end');
  });

  it('si no carga enseña un icono, y lo reintenta con otra dirección', async () => {
    const el = await mount<JvCard>('<jv-card image="mal.jpg"></jv-card>');
    $(el, 'img').dispatchEvent(new Event('error'));
    await settle(el);
    expect($$(el, 'img')).toHaveLength(0);
    expect($$(el, '.image jv-icon')).toHaveLength(1);
    el.image = 'bien.jpg';
    await settle(el);
    expect($(el, 'img').getAttribute('src')).toBe('bien.jpg');
  });

  it('sin imagen no deja hueco', async () => {
    const el = await mount<JvCard>('<jv-card title="Nada" image-position="start"></jv-card>');
    expect($(el, '.media').hidden).toBe(true);
    expect($(el, 'article').className).not.toContain('side');
  });
});
