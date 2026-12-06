// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import {
  configureJvUi,
  getLocale,
  getStrings,
  onJvUiConfigChange,
  registerJvLocale,
  resetJvUiConfig,
  resolveCatalog,
} from './config.js';
import { en } from './en.js';
import { es } from './es.js';
import '../components/table/jv-table.js';
import '../components/paginator/jv-paginator.js';
import '../components/modal/jv-modal.js';
import { jvConfirm } from '../components/modal/confirm.js';
import type { JvTable } from '../components/table/jv-table.js';
import type { JvPaginator } from '../components/paginator/jv-paginator.js';
import type { JvModal } from '../components/modal/jv-modal.js';

afterEach(() => resetJvUiConfig());

describe('configuración de idioma', () => {
  it('es español por defecto', () => {
    expect(getLocale()).toBe('es-ES');
    expect(getStrings().common.cancel).toBe('Cancelar');
  });

  it('elige el catálogo más concreto y cae a español', () => {
    expect(resolveCatalog('en-GB')).toBe(en);
    expect(resolveCatalog('EN')).toBe(en);
    expect(resolveCatalog('fr-FR')).toBe(es);
  });

  it('cambia de idioma y sobrescribe textos sueltos sin perder el resto', () => {
    configureJvUi({ locale: 'en-US', strings: { table: { search: 'Find customers…' } } });
    expect(getStrings().table.search).toBe('Find customers…');
    expect(getStrings().table.empty).toBe(en.table.empty);
    expect(getStrings().table.selected(2)).toBe('2 rows selected');
    // los textos sobrescritos se mantienen al cambiar de idioma
    configureJvUi({ locale: 'es' });
    expect(getStrings().table.search).toBe('Find customers…');
    expect(getStrings().common.cancel).toBe('Cancelar');
  });

  it('permite registrar idiomas nuevos partiendo del inglés', () => {
    registerJvLocale('pt', { common: { cancel: 'Cancelar', close: 'Fechar' }, table: { selected: (n) => `${n} selecionadas` } });
    configureJvUi({ locale: 'pt-BR' });
    expect(getStrings().common.close).toBe('Fechar');
    expect(getStrings().table.selected(3)).toBe('3 selecionadas');
    expect(getStrings().paginator.first).toBe(en.paginator.first);
  });

  it('auto usa el lang del documento', () => {
    document.documentElement.lang = 'en';
    configureJvUi({ locale: 'auto' });
    expect(getLocale()).toBe('en');
    document.documentElement.lang = '';
  });

  it('avisa a los suscriptores', () => {
    let calls = 0;
    const off = onJvUiConfigChange(() => calls++);
    configureJvUi({ locale: 'en' });
    off();
    configureJvUi({ locale: 'es' });
    expect(calls).toBe(1);
  });
});

describe('componentes en vivo', () => {
  it('la tabla y el paginador se traducen y formatean al cambiar el idioma', async () => {
    document.body.innerHTML = '<jv-table searchable page-size="2"></jv-table>';
    const t = document.querySelector('jv-table') as JvTable;
    t.columns = [{ key: 'n', label: 'N', type: 'number' }];
    t.data = [{ id: 1, n: 1234.5 }, { id: 2, n: 2 }, { id: 3, n: 3 }];
    await t.updateComplete;
    const cell = () => t.shadowRoot!.querySelector('tbody td')!.textContent!.trim();
    const pag = () => t.shadowRoot!.querySelector('jv-paginator') as JvPaginator;
    await pag().updateComplete;
    expect(cell()).toBe('1234,5');
    expect(pag().shadowRoot!.querySelector('.summary')!.textContent).toContain('de');

    configureJvUi({ locale: 'en-US' });
    await t.updateComplete;
    await pag().updateComplete;
    expect(cell()).toBe('1,234.5');
    expect(pag().shadowRoot!.querySelector('.summary')!.textContent).toContain('of');
    expect(pag().shadowRoot!.querySelector('nav')!.getAttribute('aria-label')).toBe('Pagination');
    expect(t.shadowRoot!.querySelector('jv-input')!.getAttribute('placeholder')).toBe('Search…');
  });

  it('las props explícitas ganan al catálogo', async () => {
    configureJvUi({ locale: 'en' });
    document.body.innerHTML = '<jv-modal confirm-text="OK" cancel-text="Mejor no"></jv-modal>';
    const m = document.querySelector('jv-modal') as JvModal;
    m.open = true;
    await m.updateComplete;
    expect(m.shadowRoot!.querySelector('.btn-cancel')!.textContent!.trim()).toBe('Mejor no');
  });

  it('jvConfirm usa los textos del idioma', async () => {
    configureJvUi({ locale: 'en' });
    const p = jvConfirm({ title: 'Delete?', variant: 'danger' });
    const all = document.querySelectorAll('jv-modal');
    const m = all[all.length - 1] as JvModal;
    await m.updateComplete;
    expect(m.confirmText).toBe('Delete');
    expect(m.cancelText).toBe('Cancel');
    m.close('cancel');
    expect(await p).toBe(false);
  });
});
