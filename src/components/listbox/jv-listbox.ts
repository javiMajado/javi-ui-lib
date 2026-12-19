import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import { menuStyles } from '../../styles/field.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';
import { Typeahead, nextEnabled } from '../../utils/list-navigation.js';
import { arrangeOptions, type JvSelectChangeDetail, type JvSelectOption } from '../select/jv-select.js';

/**
 * Lista de opciones siempre a la vista, sin desplegable: asignar permisos, roles o elementos
 * viendo todas las opciones a la vez. Mismo formato de opciones que `jv-select`.
 *
 * - `multiple`: casillas y `values`; si no, una opción en `value`.
 * - `searchable`: buscador encima de la lista.
 * - Teclado: flechas, Inicio, Fin y letras para moverse; espacio o Enter para elegir.
 */
@customElement('jv-listbox')
export class JvListbox extends JvFormControl {
  @property({ type: Array }) options: JvSelectOption[] = [];
  @property({ type: String }) value = '';
  /** Valores elegidos con `multiple`. Como atributo, separados por comas. */
  @property({
    converter: { fromAttribute: (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean) },
  })
  values: string[] = [];
  @property({ type: Boolean, reflect: true }) multiple = false;
  @property({ type: Boolean, reflect: true }) searchable = false;
  /** Altura máxima de la lista (CSS). Con más opciones, hace scroll. */
  @property({ type: String, attribute: 'max-height' }) maxHeight = '280px';
  /** Texto cuando no hay opciones. Por defecto, el del idioma configurado. */
  @property({ type: String, attribute: 'empty-text' }) emptyText = '';

  @state() private query = '';
  @state() private activeIndex = -1;

  @query('.list') private listEl!: HTMLElement | null;
  @query('.search input') private searchInput!: HTMLInputElement | null;

  private readonly typeahead = new Typeahead();

  static styles = [
    baseStyles,
    fieldStyles,
    menuStyles,
    css`
      :host {
        display: block;
      }

      .box-wrap {
        display: flex;
        flex-direction: column;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        overflow: hidden;
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      .box-wrap:focus-within:not(.disabled) {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .box-wrap.has-error {
        border-color: var(--jv-danger, #dc2626);
      }

      .box-wrap.disabled {
        opacity: 0.6;
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .disabled .option {
        cursor: not-allowed;
      }

      .list {
        outline: none;
      }

      .option[aria-disabled='true'] {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .search {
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

      .multiple .option.selected {
        background: none;
        color: var(--jv-ink, #0f172a);
      }

      .multiple .option.selected.active,
      .multiple .option.selected:hover {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      /* La opción activa solo se marca mientras se usa el teclado en la lista. */
      .box-wrap:not(:focus-within) .option.active:not(:hover):not(.selected) {
        background: none;
      }

      .box-wrap:focus-within .option.active {
        box-shadow: inset 0 0 0 1px var(--jv-primary, #4338ca);
      }
    `,
  ];

  private get selection(): string[] {
    if (this.multiple) return this.values ?? [];
    return (this.value ?? '') === '' ? [] : [this.value];
  }

  /** Opciones visibles, filtradas por el buscador y agrupadas. */
  private get visible(): JvSelectOption[] {
    return arrangeOptions(this.options, this.searchable ? this.query : '');
  }

  // ---------- Formulario ----------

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
    return this.searchInput ?? this.listEl;
  }

  protected computeValidity() {
    return requiredValidity(this.required && !this.selection.length, this.i18n.t.form.requiredOption);
  }

  // ---------- Interacción ----------

  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const count = this.visible.length;
    if (this.activeIndex >= count) this.activeIndex = count - 1;
  }

  private choose(option: JvSelectOption) {
    if (option.disabled || this.isDisabled) return;
    let changed: JvSelectOption | undefined = option;
    if (this.multiple) {
      const on = this.values.includes(option.value);
      this.values = on ? this.values.filter((v) => v !== option.value) : [...this.values, option.value];
    } else if (this.value === option.value) {
      changed = undefined;
    } else {
      this.value = option.value;
    }
    if (!changed) return;
    this.userChanged();
    emitEvent<JvSelectChangeDetail>(this, 'jv-change', {
      value: this.multiple ? '' : this.value,
      values: this.selection,
      option,
    });
  }

  private moveTo(index: number) {
    this.activeIndex = index;
    this.updateComplete.then(() =>
      this.renderRoot.querySelector(`#option-${index}`)?.scrollIntoView?.({ block: 'nearest' })
    );
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.isDisabled) return;
    const opts = this.visible;
    const disabled = opts.map((o) => Boolean(o.disabled));
    const current = this.activeIndex;
    const inSearch = e.target === this.searchInput;
    let next = -1;
    if (e.key === 'ArrowDown') next = nextEnabled(disabled, current, 1);
    else if (e.key === 'ArrowUp') next = nextEnabled(disabled, current < 0 ? 0 : current, -1);
    else if (e.key === 'Home' && !inSearch) next = nextEnabled(disabled, -1, 1);
    else if (e.key === 'End' && !inSearch) next = nextEnabled(disabled, 0, -1);
    else if ((e.key === 'Enter' || (e.key === ' ' && !inSearch)) && current >= 0) {
      e.preventDefault();
      this.choose(opts[current]);
      return;
    } else if (!inSearch && Typeahead.accepts(e)) {
      next = this.typeahead.find(e.key, opts.map((o) => o.label), disabled, current);
    } else return;
    e.preventDefault();
    if (next >= 0) this.moveTo(next);
  }

  private handleListFocus() {
    if (this.activeIndex >= 0) return;
    const opts = this.visible;
    const chosen = opts.findIndex((o) => this.selection.includes(o.value) && !o.disabled);
    this.activeIndex = chosen >= 0 ? chosen : nextEnabled(opts.map((o) => Boolean(o.disabled)), -1, 1);
  }

  private handleSearchInput(e: Event) {
    this.query = (e.target as HTMLInputElement).value;
    this.activeIndex = this.query ? nextEnabled(this.visible.map((o) => Boolean(o.disabled)), -1, 1) : -1;
    emitEvent(this, 'jv-search', { query: this.query });
  }

  private renderOption(opt: JvSelectOption, idx: number) {
    const selected = this.selection.includes(opt.value);
    return html`
      <div
        id="option-${idx}"
        role="option"
        class="option ${selected ? 'selected' : ''} ${idx === this.activeIndex ? 'active' : ''}"
        aria-selected=${selected ? 'true' : 'false'}
        aria-disabled=${opt.disabled || this.isDisabled ? 'true' : 'false'}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => {
          if (opt.disabled || this.isDisabled) return;
          this.activeIndex = idx;
          this.choose(opt);
          (this.searchInput ?? this.listEl)?.focus();
        }}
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

  render() {
    const opts = this.visible;
    const hasError = Boolean(this.shownError);
    const t = this.i18n.t;
    const activeId = this.activeIndex >= 0 ? `option-${this.activeIndex}` : nothing;
    return html`
      <div class="field">
        ${this.label ? html`<span id="label" class="field-label">${this.label}${this.renderRequiredMark()}</span>` : nothing}
        <div class="box-wrap ${hasError ? 'has-error' : ''} ${this.isDisabled ? 'disabled' : ''} ${this.multiple ? 'multiple' : ''}">
          ${this.searchable
            ? html`<div class="search">
                <jv-icon name="search" size="sm"></jv-icon>
                <input
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder=${t.select.search}
                  aria-label=${t.select.search}
                  aria-controls="listbox"
                  aria-activedescendant=${activeId}
                  ?disabled=${this.isDisabled}
                  .value=${live(this.query)}
                  @input=${this.handleSearchInput}
                  @keydown=${this.handleKeyDown}
                  @focus=${this.handleListFocus}
                />
              </div>`
            : nothing}
          <div
            id="listbox"
            class="list"
            role="listbox"
            style="max-height:${this.maxHeight}"
            tabindex=${this.isDisabled || this.searchable ? '-1' : '0'}
            aria-multiselectable=${this.multiple ? 'true' : 'false'}
            aria-labelledby=${this.label ? 'label' : nothing}
            aria-label=${this.hostAriaLabel}
            aria-describedby=${this.describedBy}
            aria-required=${this.required ? 'true' : 'false'}
            aria-invalid=${hasError ? 'true' : 'false'}
            aria-disabled=${this.isDisabled ? 'true' : 'false'}
            aria-activedescendant=${this.searchable ? nothing : activeId}
            @keydown=${this.handleKeyDown}
            @focus=${this.handleListFocus}
          >
            ${this.renderList(opts)}
          </div>
          ${opts.length ? nothing : html`<div class="notice" role="status">${this.emptyText || t.select.noResults}</div>`}
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-listbox': JvListbox;
  }
}
