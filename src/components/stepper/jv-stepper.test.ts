// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './jv-stepper.js';
import type { JvStepper } from './jv-stepper.js';

async function mount(markup: string): Promise<JvStepper> {
  document.body.innerHTML = markup;
  const el = document.querySelector('jv-stepper')!;
  await el.updateComplete;
  await new Promise((r) => setTimeout(r));
  await el.updateComplete;
  return el;
}

const THREE = `
  <jv-stepper>
    <jv-step value="a" label="Datos">A</jv-step>
    <jv-step value="b" label="Plan">B</jv-step>
    <jv-step value="c" label="Pago">C</jv-step>
  </jv-stepper>`;

describe('<jv-stepper>', () => {
  it('activa el primer paso y pinta una cabecera por paso', async () => {
    const el = await mount(THREE);
    expect(el.value).toBe('a');
    expect(el.shadowRoot!.querySelectorAll('.head').length).toBe(3);
    const steps = el.querySelectorAll('jv-step');
    expect(steps[0].active).toBe(true);
    expect(steps[1].active).toBe(false);
    expect(el.shadowRoot!.querySelector('[aria-current="step"]')).not.toBeNull();
  });

  it('next() y prev() mueven el paso activo y marcan los completados', async () => {
    const el = await mount(THREE);
    expect(el.next()).toBe(true);
    await el.updateComplete;
    expect(el.value).toBe('b');
    expect(el.shadowRoot!.querySelectorAll('li')[0].className).toContain('s-completed');
    expect(el.prev()).toBe(true);
    expect(el.value).toBe('a');
  });

  it('en modo lineal no deja saltar pasos', async () => {
    const el = await mount(THREE.replace('<jv-stepper>', '<jv-stepper linear>'));
    expect(el.goTo('c')).toBe(false);
    expect(el.next()).toBe(true);
    expect(el.goTo('c')).toBe(true);
    expect(el.goTo('a')).toBe(true);
    expect(el.goTo('c')).toBe(true);
  });

  it('el evento jv-step-change se puede cancelar para validar', async () => {
    const el = await mount(THREE);
    let detail: unknown;
    el.addEventListener('jv-step-change', (e) => {
      detail = (e as CustomEvent).detail;
      e.preventDefault();
    });
    expect(el.next()).toBe(false);
    expect(el.value).toBe('a');
    expect(detail).toEqual({ value: 'b', index: 1, previousValue: 'a', previousIndex: 0 });
  });

  it('usa la posición como valor si los pasos no tienen value', async () => {
    const el = await mount('<jv-stepper><jv-step label="Uno"></jv-step><jv-step label="Dos"></jv-step></jv-stepper>');
    expect(el.value).toBe('1');
    el.next();
    expect(el.value).toBe('2');
  });

  it('reacciona a pasos añadidos después', async () => {
    const el = await mount(THREE);
    const extra = document.createElement('jv-step');
    extra.label = 'Confirmación';
    el.append(extra);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.head').length).toBe(4);
  });
});
