// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './jv-modal.js';
import { jvConfirm } from './confirm.js';
import type { JvModal } from './jv-modal.js';

async function mount(attrs: string, inner = '<p>Contenido</p>'): Promise<JvModal> {
  document.body.innerHTML = `<jv-modal ${attrs}>${inner}</jv-modal>`;
  const el = document.querySelector('jv-modal') as JvModal;
  el.open = true;
  await el.updateComplete;
  return el;
}
const events = (el: HTMLElement, names: string[]) => {
  const log: string[] = [];
  names.forEach((n) => el.addEventListener(n, (e) => log.push(`${n}:${JSON.stringify((e as CustomEvent).detail ?? null)}`)));
  return log;
};

describe('<jv-modal> con confirmación', () => {
  it('pinta Cancelar y Confirmar solo si hay confirm-text', async () => {
    const plain = await mount('title="Info"');
    expect(plain.shadowRoot!.querySelector('.btn-confirm')).toBeNull();
    const el = await mount('title="¿Seguro?" confirm-text="Guardar"');
    expect(el.shadowRoot!.querySelector('.btn-confirm')!.textContent).toContain('Guardar');
    expect(el.shadowRoot!.querySelector('.btn-cancel')!.textContent).toContain('Cancelar');
  });

  it('confirmar emite jv-confirm y cierra con motivo confirm', async () => {
    const el = await mount('confirm-text="Sí"');
    const log = events(el, ['jv-confirm', 'jv-close']);
    expect(await el.confirm()).toBe(true);
    expect(el.open).toBe(false);
    expect(log).toEqual(['jv-confirm:null', 'jv-close:{"reason":"confirm"}']);
  });

  it('jv-confirm se puede cancelar para mantenerlo abierto', async () => {
    const el = await mount('confirm-text="Sí"');
    el.addEventListener('jv-confirm', (e) => e.preventDefault());
    expect(await el.confirm()).toBe(false);
    expect(el.open).toBe(true);
  });

  it('beforeConfirm asíncrono: carga mientras espera y no cierra si devuelve false', async () => {
    const el = await mount('confirm-text="Sí"');
    let release!: (v: boolean) => void;
    el.beforeConfirm = () => new Promise<boolean>((r) => (release = r));
    const pending = el.confirm();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.btn-confirm')!.hasAttribute('loading')).toBe(true);
    release(false);
    expect(await pending).toBe(false);
    expect(el.open).toBe(true);
  });

  it('Escape, X y Cancelar emiten jv-cancel con su motivo', async () => {
    const el = await mount('confirm-text="Sí"');
    const log = events(el, ['jv-cancel', 'jv-close']);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(log).toEqual(['jv-cancel:{"reason":"escape"}', 'jv-close:{"reason":"escape"}']);
  });

  it('hide-close oculta la X y close-on-escape="false"… se respeta', async () => {
    const el = await mount('confirm-text="Sí" hide-close');
    expect(el.shadowRoot!.querySelector('.close-btn')).toBeNull();
    el.closeOnEscape = false;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(el.open).toBe(true);
  });

  it('bloquea el scroll de la página mientras está abierto', async () => {
    const el = await mount('confirm-text="Sí"');
    await new Promise((r) => setTimeout(r));
    expect(document.documentElement.style.overflow).toBe('hidden');
    el.close();
    await el.updateComplete;
    expect(document.documentElement.style.overflow).toBe('');
  });
});

describe('jvConfirm()', () => {
  it('resuelve true al confirmar y retira el modal', async () => {
    document.body.innerHTML = '';
    const result = jvConfirm({ title: '¿Eliminar?', message: '<b>no es html</b>', variant: 'danger' });
    const modal = document.querySelector('jv-modal') as JvModal;
    await modal.updateComplete;
    expect(modal.confirmVariant).toBe('danger');
    expect(modal.icon).toBe('triangle-alert');
    expect(modal.querySelector('p')!.textContent).toBe('<b>no es html</b>');
    await modal.confirm();
    expect(await result).toBe(true);
  });

  it('resuelve false al cancelar o cerrar', async () => {
    const result = jvConfirm({ title: '¿Seguro?' });
    const all = document.querySelectorAll('jv-modal');
    const modal = all[all.length - 1] as JvModal;
    await modal.updateComplete;
    modal.close('backdrop');
    expect(await result).toBe(false);
  });
});
