// @vitest-environment happy-dom
import type { LitElement } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import './dropdown/jv-dropdown.js';
import './dropdown/jv-context-menu.js';
import './split-button/jv-split-button.js';
import './segmented/jv-segmented.js';
import './listbox/jv-listbox.js';
import './otp-input/jv-otp-input.js';
import './input/jv-input.js';
import './toolbar/jv-toolbar.js';
import type { JvDropdown } from './dropdown/jv-dropdown.js';
import type { JvContextMenu } from './dropdown/jv-context-menu.js';
import type { JvSplitButton } from './split-button/jv-split-button.js';
import type { JvSegmented } from './segmented/jv-segmented.js';
import type { JvListbox } from './listbox/jv-listbox.js';
import { cleanCode, type JvOtpInput } from './otp-input/jv-otp-input.js';
import { passwordStrength, type JvInput } from './input/jv-input.js';
import type { JvToolbar } from './toolbar/jv-toolbar.js';
import { computeSubmenuPosition } from '../utils/floating.js';

async function settle(el: LitElement) {
  for (let i = 0; i < 4; i++) await el.updateComplete;
}
async function mount<T extends LitElement>(markup: string): Promise<T> {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as T;
  await settle(el);
  return el;
}
const press = (target: EventTarget, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
const details = (el: HTMLElement, name: string) => {
  const log: Record<string, unknown>[] = [];
  el.addEventListener(name, (e) => log.push((e as CustomEvent).detail));
  return log;
};
const $ = <T extends HTMLElement>(el: HTMLElement, sel: string) => el.shadowRoot!.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement = HTMLElement>(el: HTMLElement, sel: string) => [
  ...el.shadowRoot!.querySelectorAll<T>(sel),
];
const focused = (el: HTMLElement) => el.shadowRoot!.activeElement as HTMLElement;
/** happy-dom no implementa ElementInternals: se mira lo que el control entregaría al formulario. */
const formValue = (el: HTMLElement) => (el as unknown as { formValue(): unknown }).formValue();
const invalidMessage = (el: HTMLElement) => (el as unknown as { computeValidity(): { message: string } }).computeValidity().message;
const text = (el: HTMLElement | null) => el?.querySelector('.text')?.textContent?.trim();

afterEach(() => {
  document.body.innerHTML = '';
});

const MENU = [
  { label: 'Editar', value: 'edit', icon: 'plus', shortcut: 'Ctrl+E' },
  {
    label: 'Mover a',
    value: 'move',
    children: [
      { label: 'Archivo', value: 'archive' },
      { label: 'Papelera', value: 'trash', danger: true },
    ],
  },
  { label: '', value: '-', divider: true },
  { label: 'Eliminar', value: 'delete', danger: true },
];

describe('<jv-dropdown> con submenús', () => {
  async function open() {
    const el = await mount<JvDropdown>('<jv-dropdown label="Acciones"></jv-dropdown>');
    el.items = MENU;
    await settle(el);
    press($(el, '.default-trigger'), 'ArrowDown');
    await settle(el);
    return el;
  }

  it('pinta icono, atajo y flecha de submenú', async () => {
    const el = await open();
    const [edit, move] = $$(el, '.menu[data-level="0"] .item');
    expect(edit.querySelector('kbd')!.textContent).toBe('Ctrl+E');
    expect(move.getAttribute('aria-haspopup')).toBe('menu');
    expect(move.getAttribute('aria-expanded')).toBe('false');
    expect(move.querySelector('.chevron')).not.toBeNull();
  });

  it('flecha derecha entra en el submenú y flecha izquierda vuelve', async () => {
    const el = await open();
    press(focused(el), 'ArrowDown');
    expect(text(focused(el))).toBe('Mover a');
    press(focused(el), 'ArrowRight');
    await settle(el);
    expect($$(el, '.menu')).toHaveLength(2);
    expect(text(focused(el))).toBe('Archivo');
    expect($(el, '.item[aria-haspopup]').getAttribute('aria-expanded')).toBe('true');
    press(focused(el), 'ArrowLeft');
    await settle(el);
    expect($$(el, '.menu')).toHaveLength(1);
    expect(text(focused(el))).toBe('Mover a');
  });

  it('elegir una opción del submenú la emite y cierra todo', async () => {
    const el = await open();
    const log = details(el, 'jv-select');
    $$(el, '.item')[1].click();
    await settle(el);
    $<HTMLButtonElement>(el, '.menu[data-level="1"] .item[data-index="1"]').click();
    await settle(el);
    expect(log.map((d) => d.value)).toEqual(['trash']);
    expect($$(el, '.menu')).toHaveLength(0);
  });

  it('Escape en el submenú cierra solo ese nivel', async () => {
    const el = await open();
    $$(el, '.item')[1].click();
    await settle(el);
    press($(el, '.menu[data-level="1"]'), 'Escape');
    await settle(el);
    expect($$(el, '.menu')).toHaveLength(1);
  });

  it('con disabled no se abre', async () => {
    const el = await mount<JvDropdown>('<jv-dropdown disabled></jv-dropdown>');
    el.items = MENU;
    press($(el, '.default-trigger'), 'ArrowDown');
    await settle(el);
    expect($$(el, '.menu')).toHaveLength(0);
  });
});

describe('<jv-context-menu>', () => {
  async function setup() {
    const el = await mount<JvContextMenu>('<jv-context-menu><p id="zona">Fila</p></jv-context-menu>');
    el.items = MENU;
    await settle(el);
    return el;
  }
  const rightClick = (target: Element, x = 120, y = 80) => {
    const e = new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true, clientX: x, clientY: y });
    target.dispatchEvent(e);
    return e;
  };

  it('abre con el botón derecho, avisa antes y quita el menú del navegador', async () => {
    const el = await setup();
    const opened = details(el, 'jv-open');
    const zona = document.getElementById('zona')!;
    const e = rightClick(zona);
    await settle(el);
    expect(e.defaultPrevented).toBe(true);
    expect(opened).toEqual([{ target: zona }]);
    expect($$(el, '.menu')).toHaveLength(1);
  });

  it('emite la opción con el elemento pulsado y cierra', async () => {
    const el = await setup();
    const log = details(el, 'jv-select');
    rightClick(document.getElementById('zona')!);
    await settle(el);
    $$<HTMLButtonElement>(el, '.item')[0].click();
    await settle(el);
    expect(log[0]).toMatchObject({ value: 'edit', target: document.getElementById('zona') });
    expect($$(el, '.menu')).toHaveLength(0);
  });

  it('se cierra al pulsar fuera y con Escape', async () => {
    const el = await setup();
    rightClick(document.getElementById('zona')!);
    await settle(el);
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    await settle(el);
    expect($$(el, '.menu')).toHaveLength(0);
    rightClick(document.getElementById('zona')!);
    await settle(el);
    press($(el, '.menu'), 'Escape');
    await settle(el);
    expect($$(el, '.menu')).toHaveLength(0);
  });

  it('con disabled deja el menú del navegador', async () => {
    const el = await setup();
    el.disabled = true;
    const e = rightClick(document.getElementById('zona')!);
    await settle(el);
    expect(e.defaultPrevented).toBe(false);
    expect($$(el, '.menu')).toHaveLength(0);
  });
});

describe('<jv-split-button>', () => {
  it('el botón emite jv-click y la flecha abre el menú sin emitirlo', async () => {
    const el = await mount<JvSplitButton>('<jv-split-button>Guardar</jv-split-button>');
    el.items = [{ label: 'Guardar y cerrar', value: 'close' }];
    await settle(el);
    const clicks = details(el, 'jv-click');
    const selects = details(el, 'jv-select');
    const [main, toggle] = $$(el, 'jv-button');
    main.click();
    toggle.click();
    expect(clicks).toHaveLength(1);
    expect(toggle.getAttribute('slot')).toBe('trigger');
    expect(toggle.getAttribute('aria-label')).toBe('Más opciones');
    // happy-dom no hace pasar el clic por el slot del desplegable: se abre desde dentro.
    const dropdown = $(el, 'jv-dropdown') as JvDropdown;
    dropdown.shadowRoot!.querySelector<HTMLElement>('.anchor')!.click();
    await settle(dropdown);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    dropdown.shadowRoot!.querySelector<HTMLButtonElement>('.item')!.click();
    expect(selects).toHaveLength(1);
    expect(selects[0].value).toBe('close');
  });
});

describe('<jv-segmented>', () => {
  const OPTIONS = [
    { label: 'Lista', value: 'list' },
    { label: 'Tarjetas', value: 'cards' },
    { label: 'Mapa', value: 'map', disabled: true },
    { label: 'Tabla', value: 'table' },
  ];

  it('funciona como un grupo de radios', async () => {
    const el = await mount<JvSegmented>('<jv-segmented value="list"></jv-segmented>');
    el.options = OPTIONS;
    await settle(el);
    const log = details(el, 'jv-change');
    const segments = $$(el, '.segment');
    expect($(el, '.track').getAttribute('role')).toBe('radiogroup');
    expect(segments.map((s) => s.tabIndex)).toEqual([0, -1, -1, -1]);
    segments[1].click();
    await settle(el);
    expect(el.value).toBe('cards');
    // Las flechas saltan las deshabilitadas.
    press(segments[1], 'ArrowRight');
    await settle(el);
    expect(el.value).toBe('table');
    expect(log.map((d) => d.value)).toEqual(['cards', 'table']);
    expect($$(el, '.segment')[3].getAttribute('aria-checked')).toBe('true');
  });

  it('con multiple cada botón se activa por separado y se envía con el formulario', async () => {
    const el = await mount<JvSegmented>('<jv-segmented name="dias" multiple values="lu"></jv-segmented>');
    el.options = [
      { label: 'L', value: 'lu' },
      { label: 'M', value: 'ma' },
      { label: 'X', value: 'mi' },
    ];
    await settle(el);
    $$(el, '.segment')[2].click();
    $$(el, '.segment')[0].click();
    await settle(el);
    expect(el.values).toEqual(['mi']);
    expect($$(el, '.segment').map((s) => s.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true']);
    expect((formValue(el) as FormData).getAll('dias')).toEqual(['mi']);
  });
});

describe('<jv-listbox>', () => {
  const OPTIONS = [
    { label: 'Administración', value: 'admin', group: 'Roles' },
    { label: 'Edición', value: 'editor', group: 'Roles' },
    { label: 'Lectura', value: 'reader', group: 'Roles', disabled: true },
    { label: 'Facturación', value: 'billing', group: 'Módulos' },
  ];

  it('elige con el ratón y con el teclado', async () => {
    const el = await mount<JvListbox>('<jv-listbox label="Rol"></jv-listbox>');
    el.options = OPTIONS;
    await settle(el);
    const log = details(el, 'jv-change');
    $$(el, '[role=option]')[1].click();
    await settle(el);
    expect(el.value).toBe('editor');
    const list = $(el, '[role=listbox]');
    press(list, 'ArrowDown'); // salta la deshabilitada
    await settle(el);
    expect(list.getAttribute('aria-activedescendant')).toBe('option-3');
    press(list, 'Enter');
    await settle(el);
    expect(el.value).toBe('billing');
    expect(log.map((d) => d.value)).toEqual(['editor', 'billing']);
    expect($$(el, '.group-title').map((g) => g.textContent)).toEqual(['Roles', 'Módulos']);
  });

  it('con multiple y buscador filtra, marca casillas y se envía con el formulario', async () => {
    const el = await mount<JvListbox>('<jv-listbox name="permisos" multiple searchable required></jv-listbox>');
    el.options = OPTIONS;
    await settle(el);
    expect(invalidMessage(el)).toBe('Selecciona una opción.');
    const search = $<HTMLInputElement>(el, '.search input');
    search.value = 'fact';
    search.dispatchEvent(new Event('input'));
    await settle(el);
    expect($$(el, '[role=option]')).toHaveLength(1);
    press(search, 'Enter');
    await settle(el);
    expect(el.values).toEqual(['billing']);
    expect(invalidMessage(el)).toBe('');
    expect($(el, '[role=option]').getAttribute('aria-selected')).toBe('true');
    expect((formValue(el) as FormData).getAll('permisos')).toEqual(['billing']);
  });
});

describe('<jv-otp-input>', () => {
  const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
  };

  it('limpia lo escrito según el modo', () => {
    expect(cleanCode('12 a-34', 'numeric', 6)).toBe('1234');
    expect(cleanCode('ab 12 cd', 'text', 4)).toBe('ab12');
  });

  it('reparte un código pegado, avisa al completarlo y valida que esté entero', async () => {
    const el = await mount<JvOtpInput>('<jv-otp-input name="codigo" length="4"></jv-otp-input>');
    const complete = details(el, 'jv-complete');
    const inputs = $$<HTMLInputElement>(el, 'input');
    expect(inputs).toHaveLength(4);
    expect(inputs[0].autocomplete).toBe('one-time-code');
    type(inputs[0], '12');
    await settle(el);
    expect(el.value).toBe('12');
    expect(invalidMessage(el)).toBe('Escribe los 4 caracteres del código.');
    type(inputs[2], 'x'); // no es una cifra
    await settle(el);
    expect(el.value).toBe('12');
    type(inputs[2], '3456');
    await settle(el);
    expect(el.value).toBe('1234');
    expect(complete).toEqual([{ value: '1234' }]);
    expect(invalidMessage(el)).toBe('');
    expect(formValue(el)).toBe('1234');
  });

  it('Retroceso borra y vuelve a la casilla anterior', async () => {
    const el = await mount<JvOtpInput>('<jv-otp-input length="4"></jv-otp-input>');
    el.value = '12';
    await settle(el);
    const inputs = $$<HTMLInputElement>(el, 'input');
    press(inputs[2], 'Backspace');
    await settle(el);
    expect(el.value).toBe('1');
    press(inputs[0], 'Backspace');
    await settle(el);
    expect(el.value).toBe('');
  });
});

describe('<jv-input type="password">', () => {
  it('calcula la seguridad de forma orientativa', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('Ab1!')).toBe(1);
    expect(passwordStrength('abcdefgh')).toBe(2);
    expect(passwordStrength('abcdefgh1234')).toBe(3);
    expect(passwordStrength('Abcdefgh1')).toBe(3);
    expect(passwordStrength('Abcdefgh123!')).toBe(4);
  });

  it('revealable muestra y oculta lo escrito; strength pinta la barra', async () => {
    const el = await mount<JvInput>('<jv-input type="password" revealable strength value="abcdefgh"></jv-input>');
    const input = $<HTMLInputElement>(el, 'input');
    const eye = $<HTMLButtonElement>(el, '.icon-btn');
    expect(input.type).toBe('password');
    expect(eye.getAttribute('aria-label')).toBe('Mostrar contraseña');
    eye.click();
    await settle(el);
    expect(input.type).toBe('text');
    expect(eye.getAttribute('aria-pressed')).toBe('true');
    expect($$(el, '.bars .on')).toHaveLength(2);
    expect($(el, '.meter [aria-live]').textContent).toBe('Seguridad: aceptable');
  });

  it('en otros tipos no añade nada', async () => {
    const el = await mount<JvInput>('<jv-input revealable strength value="x"></jv-input>');
    expect($(el, '.icon-btn')).toBeNull();
    expect($(el, '.meter')).toBeNull();
  });
});

describe('<jv-toolbar>', () => {
  it('solo muestra la zona central si tiene contenido y nombra el grupo', async () => {
    const el = await mount<JvToolbar>('<jv-toolbar label="Acciones"><span>Filtros</span></jv-toolbar>');
    expect($(el, '.center').hidden).toBe(true);
    expect($(el, '.bar').getAttribute('role')).toBe('group');
    expect($(el, '.bar').getAttribute('aria-label')).toBe('Acciones');
  });
});

describe('computeSubmenuPosition', () => {
  const viewport = { width: 1000, height: 800 };
  const menu = { width: 200, height: 160 };

  it('se abre a la derecha si cabe y a la izquierda si no', () => {
    expect(computeSubmenuPosition({ top: 100, left: 100, width: 220, height: 34 }, menu, viewport)).toMatchObject({ left: 318, top: 95 });
    expect(computeSubmenuPosition({ top: 100, left: 700, width: 220, height: 34 }, menu, viewport)).toMatchObject({ left: 502 });
  });

  it('sube si no cabe por abajo', () => {
    expect(computeSubmenuPosition({ top: 760, left: 100, width: 220, height: 34 }, menu, viewport).top).toBe(632);
  });
});
