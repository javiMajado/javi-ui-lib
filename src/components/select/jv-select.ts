import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import '../spinner/jv-spinner.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';
import { FloatingController } from '../../utils/floating.js';
import { Typeahead, nextEnabled } from '../../utils/list-navigation.js';
import { normalizeText } from '../table/table-pipeline.js';

export interface JvSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
  /** Encabezado bajo el que se agrupa. */
  group?: string;
  /** Icono antes del texto. */
  icon?: string;
  /** Segunda línea, más pequeña. También se usa al buscar. */
  description?: string;
}

export interface JvSelectChangeDetail {
  /** Valor elegido (con `multiple`, cadena vacía). */
  value: string;
  /** Valores elegidos (sin `multiple`, uno o ninguno). */
  values: string[];
  /** Opción que ha cambiado; falta al vaciar la selección. */
  option?: JvSelectOption;
}

/** Filtra por texto (todas las palabras, sin acentos) y junta las opciones de cada grupo. */
export function arrangeOptions(options: readonly JvSelectOption[], query = ''): JvSelectOption[] {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  const matches = options.filter((o) => {
    const text = normalizeText(`${o.label} ${o.description ?? ''} ${o.group ?? ''}`);
    return terms.every((t) => text.includes(t));
  });
  const groups = [...new Set(matches.map((o) => o.group ?? ''))];
  return groups.length > 1 ? groups.flatMap((g) => matches.filter((o) => (o.group ?? '') === g)) : matches;
}

/**
 * Selector de una o varias opciones, con el patrón «combobox» de WAI-ARIA.
 *
 * - `multiple`: varias opciones en `values`, mostradas como etiquetas que se pueden quitar.
 * - `searchable`: buscador dentro del menú. Con `remote`, no filtra: emite `jv-search` para que
 *   cargues las opciones (y `loading` mientras llegan).
 * - Teclado: flechas, Inicio, Fin, Enter o espacio para elegir, Escape para cerrar, búsqueda al
 *   teclear y Retroceso para quitar la última etiqueta.
 * - La lista se pinta en la capa superior del navegador: no la recortan tarjetas, modales ni tablas.
 */
@customElement('jv-select')
export class JvSelect extends JvFormControl {
  @property({ type: String }) value = '';
  /** Valores elegidos con `multiple`. Como atributo, separados por comas. */
  @property({
    converter: { fromAttribute: (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean) },
  })
  values: string[] = [];
  /** Por defecto, el del idioma configurado. */
  @property({ type: String }) placeholder = '';
  @property({ type: Array }) options: JvSelectOption[] = [];
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, reflect: true }) multiple = false;
  /** Muestra un buscador dentro del menú. */
  @property({ type: Boolean, reflect: true }) searchable = false;
  /** Botón para vaciar la selección. */
  @property({ type: Boolean }) clearable = false;
  /** Opciones en servidor: no filtra; emite `jv-search` al abrir y al escribir. */
  @property({ type: Boolean }) remote = false;
  /** Muestra «Cargando…» dentro del menú. */
  @property({ type: Boolean }) loading = false;
  /** Con `multiple`, etiquetas visibles antes de resumir el resto en «+N» (0 = todas). */
  @property({ type: Number, attribute: 'max-chips' }) maxChips = 3;

  @state() private open = false;
  @state() private slottedOptions: JvSelectOption[] = [];
  @state() private activeIndex = -1;
  @state() private query = '';

  @query('.trigger') private trigger!: HTMLButtonElement | null;
  @query('.control') private control!: HTMLElement | null;
  @query('.menu') private menu!: HTMLElement | null;
  @query('.list') private list!: HTMLElement | null;
  @query('.search input') private searchInput!: HTMLInputElement | null;

  /** Opciones ya vistas: con `remote`, lo elegido puede no estar en la lista actual. */
  private readonly known = new Map<string, JvSelectOption>();
  private searchTimer?: ReturnType<typeof setTimeout>;

  private readonly floating = new FloatingController(this);
  private readonly typeahead = new Typeahead();

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: block;
        position: relative;
      }

      .select-wrap {
        position: relative;
      }

      .control {
        min-height: 40px;
        padding: 0 0.75rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        cursor: pointer;
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      .control.size-sm {
        min-height: 34px;
        padding: 0 0.625rem;
        font-size: 0.8125rem;
      }

      .control.size-lg {
        min-height: 46px;
        padding: 0 0.875rem;
        font-size: 0.95rem;
      }

      .control:hover:not(.disabled) {
        border-color: var(--jv-ink-subtle, #64748b);
      }

      .control.open,
      .control:has(.trigger:focus-visible) {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .control.has-error {
        border-color: var(--jv-danger, #dc2626);
      }

      .control.disabled {
        opacity: 0.6;
        background: var(--jv-surface-alt, #f1f5f9);
        cursor: not-allowed;
      }

      .content {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0;
      }

      .multiple .content {
        margin-left: -0.375rem;
      }

      .multiple .content.empty {
        margin-left: 0;
      }

      .trigger {
        appearance: none;
        flex: 1;
        min-width: 1.5rem;
        min-height: 1.5rem;
        padding: 0;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font: inherit;
        font-weight: 500;
        text-align: left;
        color: inherit;
        background: none;
        border: none;
        outline: none;
        cursor: inherit;
      }

      .trigger .text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .chip {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        max-width: 100%;
        padding: 0.15rem 0.25rem 0.15rem 0.5rem;
        font-size: 0.8125rem;
        font-weight: 500;
        line-height: 1.35;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-primary-soft, #eef2ff);
        border-radius: var(--jv-radius-sm, 6px);
      }

      .chip.more {
        padding-right: 0.5rem;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .chip .text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .icon-btn {
        appearance: none;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        padding: 0;
        color: inherit;
        background: none;
        border: none;
        border-radius: 4px;
        opacity: 0.7;
        cursor: pointer;
      }

      .icon-btn:hover {
        opacity: 1;
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .placeholder {
        color: var(--jv-ink-subtle, #64748b);
        font-weight: 400;
      }

      .chevron {
        flex-shrink: 0;
        color: var(--jv-ink-muted, #475569);
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      .chevron.open {
        transform: rotate(180deg);
      }

      .menu {
        position: fixed;
        inset: auto;
        margin: 0;
        z-index: var(--jv-z-dropdown, 1000);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
        display: flex;
        flex-direction: column;
        padding: 0;
        overflow: hidden;
        color: var(--jv-ink, #0f172a);
      }

      .search {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0 0.75rem;
        color: var(--jv-ink-muted, #475569);
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .search input {
        flex: 1;
        min-width: 0;
        height: 38px;
        padding: 0;
        font: inherit;
        font-size: 0.875rem;
        color: var(--jv-ink, #0f172a);
        background: none;
        border: none;
        outline: none;
      }

      .search input::placeholder {
        color: var(--jv-ink-subtle, #64748b);
      }

      .list {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 0.25rem;
      }

      .group-title {
        padding: 0.5rem 0.7rem 0.25rem;
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--jv-ink-muted, #475569);
      }

      .notice {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 0.875rem;
        font-size: 0.85rem;
        color: var(--jv-ink-muted, #475569);
      }

      .option {
        padding: 0.5rem 0.7rem;
        color: var(--jv-ink, #0f172a);
        font-size: 0.875rem;
        font-weight: 500;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.6rem;
      }

      .option jv-icon {
        flex-shrink: 0;
      }

      .option .body {
        flex: 1;
        min-width: 0;
      }

      .option .desc {
        display: block;
        margin-top: 0.1rem;
        font-size: 0.78rem;
        font-weight: 400;
        color: var(--jv-ink-muted, #475569);
      }

      .box {
        flex-shrink: 0;
        width: 16px;
        height: 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--jv-on-primary, #ffffff);
        background: var(--jv-surface, #ffffff);
        border: 1.5px solid var(--jv-border-strong, #cbd5e1);
        border-radius: 4px;
      }

      .selected .box {
        background: var(--jv-primary, #4338ca);
        border-color: var(--jv-primary, #4338ca);
      }

      .option:hover:not([aria-disabled='true']),
      .option.active {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .option.selected {
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        font-weight: 600;
      }

      .multiple .option.selected {
        background: none;
        color: var(--jv-ink, #0f172a);
      }

      .multiple .option.selected.active,
      .multiple .option.selected:hover {
        background: var(--jv-surface-alt, #f1f5f9);
        box-shadow: none;
      }

      .option.selected.active {
        box-shadow: inset 0 0 0 1px var(--jv-primary, #4338ca);
      }

      .option[aria-disabled='true'] {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .hidden-slot {
        display: none;
      }

    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this.handleOutsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this.handleOutsideClick);
    clearTimeout(this.searchTimer);
    this.open = false;
  }

  /** Valores elegidos, haya uno o varios. */
  private get selection(): string[] {
    if (this.multiple) return this.values ?? [];
    return (this.value ?? '') === '' ? [] : [this.value];
  }

  /** Con `multiple` se envía una entrada por valor, como un `<select multiple>`. */
  protected formValue(): string | FormData | null {
    if (!this.multiple) return this.value ?? '';
    if (!this.selection.length) return null;
    const data = new FormData();
    this.selection.forEach((v) => data.append(this.name, v));
    return data;
  }

  protected getState(): unknown {
    return this.multiple ? this.values : this.value;
  }

  protected setState(value: unknown): void {
    if (this.multiple) this.values = Array.isArray(value) ? value : [];
    else this.value = String(value ?? '');
  }

  protected parseRestored(state: string | FormData): unknown {
    return state instanceof FormData ? state.getAll(this.name) : state;
  }

  protected get controlElement(): HTMLElement | null {
    return this.trigger;
  }

  protected computeValidity() {
    return requiredValidity(this.required && !this.selection.length, this.i18n.t.form.requiredOption);
  }

  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (this.isDisabled) this.open = false;
    if (changed.has('options') || changed.has('slottedOptions')) {
      this.allOptions.forEach((o) => this.known.set(o.value, o));
      // Han llegado otras opciones con el menú abierto: la activa puede ya no existir.
      if (this.open && !this.resolvedOptions[this.activeIndex]) {
        this.activeIndex = nextEnabled(this.disabledMap, -1, 1);
      }
    }
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.open && this.control && this.menu) {
      this.floating.show(this.control, this.menu, {
        matchWidth: true,
        maxHeight: this.searchable ? 300 : 240,
        scroller: this.list,
        onDetach: () => (this.open = false),
      });
      if (changed.has('activeIndex') || changed.has('open')) {
        this.menu.querySelector('.option.active')?.scrollIntoView?.({ block: 'nearest' });
      }
      if (changed.has('open')) this.searchInput?.focus();
    } else {
      this.floating.hide();
    }
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) {
      this.open = false;
    }
  };

  private get allOptions(): JvSelectOption[] {
    return this.options.length > 0 ? this.options : this.slottedOptions;
  }

  /** Opciones tal como se ven en el menú: filtradas y agrupadas. */
  private get resolvedOptions(): JvSelectOption[] {
    return arrangeOptions(this.allOptions, this.open && this.searchable && !this.remote ? this.query : '');
  }

  private handleSlotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const nodes = slot.assignedElements({ flatten: true });
    const read = (opt: HTMLOptionElement, group?: string): JvSelectOption => ({
      label: opt.textContent?.trim() || opt.value,
      value: opt.value,
      disabled: opt.disabled,
      group,
    });
    this.slottedOptions = nodes.flatMap((el) => {
      if (el.tagName === 'OPTION') return [read(el as HTMLOptionElement)];
      if (el.tagName !== 'OPTGROUP') return [];
      const label = el.getAttribute('label') ?? '';
      return Array.from(el.querySelectorAll('option'), (opt) => read(opt, label));
    });
  }

  private openMenu(activeIndex = this.selectedIndex, query = '') {
    if (this.isDisabled) return;
    if (!this.open) {
      this.query = query;
      this.open = true;
      if (this.remote) this.emitSearch(0);
    }
    this.activeIndex = activeIndex >= 0 ? activeIndex : nextEnabled(this.disabledMap, -1, 1);
  }

  private closeMenu() {
    // Con buscador, el foco estaba dentro del menú: hay que devolverlo antes de que desaparezca.
    if (this.open && this.searchable) this.trigger?.focus();
    this.open = false;
  }

  private handleControlClick(e: Event) {
    if (e.composedPath().some((n) => (n as Element).classList?.contains('icon-btn'))) return;
    if (this.open) this.closeMenu();
    else {
      this.trigger?.focus();
      this.openMenu();
    }
  }

  private handleSearchInput(e: Event) {
    this.query = (e.target as HTMLInputElement).value;
    this.activeIndex = nextEnabled(this.disabledMap, -1, 1);
    if (this.remote) this.emitSearch(250);
  }

  private emitSearch(delay: number) {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => emitEvent(this, 'jv-search', { query: this.query }), delay);
  }

  private get selectedIndex(): number {
    return this.resolvedOptions.findIndex((o) => this.selection.includes(o.value));
  }

  private get disabledMap(): boolean[] {
    return this.resolvedOptions.map((o) => Boolean(o.disabled));
  }

  private selectOption(opt: JvSelectOption) {
    if (opt.disabled) return;
    if (this.multiple) {
      const has = this.selection.includes(opt.value);
      this.commit(has ? this.selection.filter((v) => v !== opt.value) : [...this.selection, opt.value], opt);
      return;
    }
    this.closeMenu();
    if (opt.value !== this.value) this.commit([opt.value], opt);
  }

  private commit(values: string[], option?: JvSelectOption) {
    if (this.multiple) this.values = values;
    else this.value = values[0] ?? '';
    this.userChanged();
    emitEvent<JvSelectChangeDetail>(this, 'jv-change', {
      value: this.multiple ? '' : this.value,
      values: [...values],
      option,
    });
  }

  private optionFor(value: string): JvSelectOption {
    return this.allOptions.find((o) => o.value === value) ?? this.known.get(value) ?? { value, label: value };
  }

  private removeValue(value: string) {
    this.commit(this.selection.filter((v) => v !== value), this.optionFor(value));
    this.trigger?.focus();
  }

  private clear() {
    this.commit([]);
    this.trigger?.focus();
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.isDisabled) return;
    const opts = this.resolvedOptions;

    if (e.key === 'Escape' || e.key === 'Tab') {
      if (this.open && e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation(); // que no cierre también el modal que lo contiene
      }
      this.closeMenu(); // con Tab, el navegador sigue desde el disparador
      return;
    }

    const searching = e.target === this.searchInput;
    if (searching && (e.isComposing || [' ', 'Home', 'End'].includes(e.key) || Typeahead.accepts(e))) return;

    if (e.key === 'Backspace') {
      const last = this.selection[this.selection.length - 1];
      if (last === undefined || (searching && this.query) || !(this.multiple || this.clearable)) return;
      e.preventDefault();
      this.commit(this.selection.slice(0, -1), this.optionFor(last));
      return;
    }

    if (this.searchable && Typeahead.accepts(e)) {
      e.preventDefault();
      this.openMenu(-1, e.key);
      return;
    }

    if (Typeahead.accepts(e)) {
      const from = this.open ? this.activeIndex : this.selectedIndex;
      const match = this.typeahead.find(e.key, opts.map((o) => o.label), this.disabledMap, from);
      if (match >= 0) this.openMenu(match);
      return;
    }

    const disabled = this.disabledMap;
    const first = () => nextEnabled(disabled, -1, 1);
    const last = () => nextEnabled(disabled, opts.length, -1);
    switch (e.key) {
      case 'ArrowDown':
        this.openMenu(this.open ? nextEnabled(disabled, this.activeIndex, 1) : this.selectedIndex);
        break;
      case 'ArrowUp':
        this.openMenu(
          this.open
            ? nextEnabled(disabled, this.activeIndex, -1)
            : this.selectedIndex >= 0
              ? this.selectedIndex
              : last()
        );
        break;
      case 'Home':
        this.openMenu(first());
        break;
      case 'End':
        this.openMenu(last());
        break;
      case 'Enter':
      case ' ':
        if (!this.open) this.openMenu();
        else if (opts[this.activeIndex]) this.selectOption(opts[this.activeIndex]);
        break;
      default:
        return;
    }
    e.preventDefault();
  }

  private renderChips() {
    const values = this.selection;
    const limit = this.maxChips > 0 ? this.maxChips : values.length;
    const rest = values.length - limit;
    return html`
      ${values.slice(0, limit).map((v) => {
        const { label } = this.optionFor(v);
        return html`<span class="chip">
          <span class="text">${label}</span>
          <button
            type="button"
            class="icon-btn"
            tabindex="-1"
            aria-label=${this.i18n.t.select.remove(label)}
            ?disabled=${this.isDisabled}
            @click=${() => this.removeValue(v)}
          ><jv-icon name="x" size="12"></jv-icon></button>
        </span>`;
      })}
      ${rest > 0 ? html`<span class="chip more">${this.i18n.t.select.more(rest)}</span>` : nothing}
    `;
  }

  private renderOption(opt: JvSelectOption, idx: number) {
    const selected = this.selection.includes(opt.value);
    return html`
      <div
        id="option-${idx}"
        role="option"
        class="option ${selected ? 'selected' : ''} ${idx === this.activeIndex ? 'active' : ''}"
        aria-selected=${selected ? 'true' : 'false'}
        aria-disabled=${opt.disabled ? 'true' : 'false'}
        @click=${() => this.selectOption(opt)}
      >
        ${this.multiple
          ? html`<span class="box" aria-hidden="true"
              >${selected ? html`<jv-icon name="check" size="12" stroke-width="3"></jv-icon>` : nothing}</span
            >`
          : nothing}
        ${opt.icon ? html`<jv-icon name=${opt.icon} size="sm"></jv-icon>` : nothing}
        <span class="body"
          >${opt.label}${opt.description ? html`<span class="desc">${opt.description}</span>` : nothing}</span
        >
        ${selected && !this.multiple ? html`<jv-icon name="check" size="sm"></jv-icon>` : nothing}
      </div>
    `;
  }

  private renderList(opts: JvSelectOption[]) {
    const groups: { name: string; items: { opt: JvSelectOption; idx: number }[] }[] = [];
    opts.forEach((opt, idx) => {
      const name = opt.group ?? '';
      if (groups[groups.length - 1]?.name !== name) groups.push({ name, items: [] });
      groups[groups.length - 1].items.push({ opt, idx });
    });
    return groups.map(({ name, items }, g) => {
      const content = items.map(({ opt, idx }) => this.renderOption(opt, idx));
      return name
        ? html`<div role="group" aria-labelledby="group-${g}">
            <div id="group-${g}" class="group-title" role="presentation">${name}</div>
            ${content}
          </div>`
        : content;
    });
  }

  private renderMenu(activeId: string | typeof nothing) {
    const opts = this.resolvedOptions;
    const t = this.i18n.t;
    return html`
      <div
        class="menu ${this.multiple ? 'multiple' : ''}"
        popover="manual"
        @mousedown=${(e: Event) => {
          if (e.target !== this.searchInput) e.preventDefault(); // el foco se queda donde estaba
        }}
      >
        ${this.searchable
          ? html`<div class="search">
              <jv-icon name="search" size="sm"></jv-icon>
              <input
                type="text"
                role="combobox"
                autocomplete="off"
                spellcheck="false"
                placeholder=${t.select.search}
                aria-label=${t.select.search}
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls="listbox"
                aria-activedescendant=${activeId}
                .value=${live(this.query)}
                @input=${this.handleSearchInput}
                @keydown=${this.handleKeyDown}
              />
            </div>`
          : nothing}
        <div
          id="listbox"
          class="list"
          role="listbox"
          aria-multiselectable=${this.multiple ? 'true' : 'false'}
          aria-busy=${this.loading ? 'true' : 'false'}
          aria-labelledby=${this.label ? 'label' : nothing}
        >
          ${this.loading ? nothing : this.renderList(opts)}
        </div>
        ${this.loading || !opts.length
          ? html`<div class="notice" role="status">
              ${this.loading ? html`<jv-spinner size="sm" aria-hidden="true"></jv-spinner>${t.common.loading}` : t.select.noResults}
            </div>`
          : nothing}
      </div>
    `;
  }

  render() {
    const selected = this.selection.map((v) => this.optionFor(v));
    const hasError = Boolean(this.shownError);
    const placeholder = this.placeholder || this.i18n.t.select.placeholder;
    const activeId =
      this.open && !this.loading && this.activeIndex >= 0 ? `option-${this.activeIndex}` : nothing;
    const icon = !this.multiple && selected[0]?.icon;

    return html`
      <div class="field">
        ${this.label
          ? html`<label id="label" class="field-label" @click=${() => this.trigger?.focus()}
              >${this.label}${this.renderRequiredMark()}</label
            >`
          : nothing}
        <div class="select-wrap">
          <div
            class="control size-${this.size} ${this.multiple ? 'multiple' : ''} ${this.open ? 'open' : ''} ${hasError
              ? 'has-error'
              : ''} ${this.isDisabled ? 'disabled' : ''}"
            @click=${this.handleControlClick}
          >
            <div class="content ${selected.length ? '' : 'empty'}">
              ${this.multiple ? this.renderChips() : nothing}
              <button
                type="button"
                class="trigger"
                ?disabled=${this.isDisabled}
                role="combobox"
                aria-haspopup="listbox"
                aria-controls="listbox"
                aria-labelledby=${this.label ? 'label' : nothing}
                aria-label=${this.label ? nothing : this.getAttribute('aria-label') || placeholder}
                aria-describedby=${this.describedBy}
                aria-required=${this.required ? 'true' : 'false'}
                aria-invalid=${hasError ? 'true' : 'false'}
                aria-activedescendant=${this.searchable ? nothing : activeId}
                aria-expanded=${this.open ? 'true' : 'false'}
                @keydown=${this.handleKeyDown}
              >
                ${icon ? html`<jv-icon name=${icon} size="sm"></jv-icon>` : nothing}
                ${selected.length
                  ? html`<span class=${this.multiple ? 'jv-sr-only' : 'text'}
                      >${selected.map((o) => o.label).join(', ')}</span
                    >`
                  : html`<span class="text placeholder">${placeholder}</span>`}
              </button>
            </div>
            ${this.clearable && selected.length && !this.isDisabled
              ? html`<button
                  type="button"
                  class="icon-btn jv-focus-ring"
                  aria-label=${this.i18n.t.select.clear}
                  @click=${this.clear}
                ><jv-icon name="x" size="14"></jv-icon></button>`
              : nothing}
            <jv-icon class="chevron ${this.open ? 'open' : ''}" name="chevron-down" size="sm"></jv-icon>
          </div>
          ${this.open ? this.renderMenu(activeId) : nothing}
        </div>
        <div class="hidden-slot"><slot @slotchange=${this.handleSlotChange}></slot></div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-select': JvSelect;
  }
}
