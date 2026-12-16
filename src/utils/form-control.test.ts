// @vitest-environment happy-dom
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { JvCheckbox } from '../components/checkbox/jv-checkbox.js';
import type { JvInput } from '../components/input/jv-input.js';
import type { JvSelect } from '../components/select/jv-select.js';
import type { JvFormControl } from './form-control.js';
import { registerInvalid, withReporting } from './form-submit.js';

/** happy-dom no implementa ElementInternals: doble mínimo que guarda lo que le pasan los controles. */
class FakeInternals {
  form = null;
  willValidate = true;
  formValue: unknown;
  flags: ValidityStateFlags = {};
  validationMessage = '';
  constructor(private host: HTMLElement) {}
  get validity() {
    return { ...this.flags, valid: !this.validationMessage };
  }
  setFormValue(v: unknown) {
    this.formValue = v;
  }
  setValidity(flags: ValidityStateFlags, message = '') {
    this.flags = flags;
    this.validationMessage = message;
  }
  checkValidity() {
    if (!this.validationMessage) return true;
    this.host.dispatchEvent(new Event('invalid', { cancelable: true }));
    return false;
  }
  reportValidity() {
    return this.checkValidity();
  }
}

const proto = HTMLElement.prototype as { attachInternals?: unknown };
const original = proto.attachInternals;
beforeAll(async () => {
  proto.attachInternals = function (this: HTMLElement) {
    return new FakeInternals(this);
  };
  await import('../components/checkbox/jv-checkbox.js');
  await import('../components/input/jv-input.js');
  await import('../components/select/jv-select.js');
});
afterAll(() => {
  if (original) proto.attachInternals = original;
  else delete proto.attachInternals;
});
beforeEach(() => {
  document.body.innerHTML = '';
});

async function mount<T extends JvFormControl>(html: string): Promise<T> {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild as T;
  await el.updateComplete;
  return el;
}
const internals = (el: JvFormControl) => (el as unknown as { internals: FakeInternals }).internals;
const errorText = (el: JvFormControl) => el.shadowRoot!.querySelector('.error-msg')?.textContent ?? '';

describe('JvFormControl', () => {
  it('required marca el campo como inválido y se corrige al rellenarlo', async () => {
    const el = await mount<JvSelect>('<jv-select required><option value="a">A</option></jv-select>');
    expect(el.checkValidity()).toBe(false);
    expect(internals(el).flags.valueMissing).toBe(true);
    el.value = 'a';
    expect(el.checkValidity()).toBe(true); // sin esperar al repintado
    expect(internals(el).formValue).toBe('a');
  });

  it('checkValidity no muestra el error; reportValidity sí', async () => {
    const el = await mount<JvCheckbox>('<jv-checkbox required label="Acepto"></jv-checkbox>');
    el.checkValidity();
    await el.updateComplete;
    expect(errorText(el)).toBe('');
    expect(el.reportValidity()).toBe(false);
    await el.updateComplete;
    expect(errorText(el)).toBe('Marca esta casilla para continuar.');
    el.checked = true;
    await el.updateComplete;
    await el.updateComplete;
    expect(errorText(el)).toBe('');
  });

  it('la prop error manda sobre el mensaje automático y no bloquea el envío', async () => {
    const el = await mount<JvInput>('<jv-input error="Ya existe"></jv-input>');
    expect(errorText(el)).toBe('Ya existe');
    expect(el.checkValidity()).toBe(true);
  });

  it('setCustomValidity bloquea hasta que se limpia', async () => {
    const el = await mount<JvInput>('<jv-input value="x"></jv-input>');
    el.setCustomValidity('No disponible');
    expect(el.checkValidity()).toBe(false);
    expect(el.validationMessage).toBe('No disponible');
    el.setCustomValidity('');
    expect(el.checkValidity()).toBe(true);
  });

  it('un campo deshabilitado por un fieldset no valida y se pinta deshabilitado', async () => {
    const el = await mount<JvCheckbox>('<jv-checkbox required></jv-checkbox>');
    el.formDisabledCallback(true);
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    expect(el.shadowRoot!.querySelector('input')!.disabled).toBe(true);
    expect(el.disabled).toBe(false);
  });

  it('reset vuelve al valor inicial y oculta el error', async () => {
    const el = await mount<JvInput>('<jv-input value="inicial"></jv-input>');
    el.value = 'otro';
    await el.updateComplete;
    el.formResetCallback();
    await el.updateComplete;
    expect(el.value).toBe('inicial');
    expect(el.shadowRoot!.querySelector('input')!.value).toBe('inicial');
  });

  it('el mensaje queda enlazado al control con aria-describedby', async () => {
    const el = await mount<JvInput>('<jv-input hint="Ayuda"></jv-input>');
    const id = el.shadowRoot!.querySelector('input')!.getAttribute('aria-describedby')!;
    expect(el.shadowRoot!.getElementById(id)!.textContent).toBe('Ayuda');
  });

  it('refleja name aunque se asigne como propiedad', async () => {
    const el = await mount<JvInput>('<jv-input></jv-input>');
    el.name = 'email';
    await el.updateComplete;
    expect(el.getAttribute('name')).toBe('email');
  });
});

describe('withReporting', () => {
  it('solo recoge campos mientras dura el envío, aunque falle', () => {
    const el = document.createElement('div');
    expect(registerInvalid(el)).toBe(false);
    expect(withReporting(() => registerInvalid(el))).toEqual([el]);
    expect(() =>
      withReporting(() => {
        throw new Error('x');
      })
    ).toThrow();
    expect(registerInvalid(el)).toBe(false);
  });
});
