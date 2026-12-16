import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { controlStyles, menuStyles } from '../../styles/field.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { FloatingController } from '../../utils/floating.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';
import { implicitSubmit } from '../../utils/form-submit.js';
import { nextEnabled } from '../../utils/list-navigation.js';
import { arrangeOptions, type JvSelectOption } from '../select/jv-select.js';
import '../icon/jv-icon.js';
import '../spinner/jv-spinner.js';

/**
 * Campo de texto libre con sugerencias: se puede elegir una o escribir otra cosa. El valor es el texto.
 * (Para obligar a elegir de una lista, usa `<jv-select searchable>`.)
 *
 * - `options`: textos u objetos como los de `jv-select` (`label`, `value`, `icon`, `description`, `group`).
 * - `remote`: no filtra; emite `jv-search` al escribir para que cargues las sugerencias.
 * - Al elegir una, `jv-change` lleva `option`, con el `value` que le hayas puesto (por ejemplo, un id).
 */
@customElement('jv-autocomplete')
export class JvAutocomplete extends JvFormControl {
  @property({ type: String }) value = '';
  @property({ type: Array }) options: (string | JvSelectOption)[] = [];
  @property({ type: String }) placeholder = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: Boolean, reflect: true }) readonly = false;
  @property({ type: Boolean }) clearable = false;
  /** Letras necesarias para sugerir. Con 0, se abre al pulsar el campo. */
  @property({ type: Number, attribute: 'min-chars' }) minChars = 1;
  /** Sugerencias como máximo (0 = todas). */
  @property({ type: Number }) limit = 50;
  @property({ type: Boolean }) remote = false;
  @property({ type: Boolean }) loading = false;

  @state() private open = false;
  @state() private activeIndex = -1;

  @query('input') private inputEl!: HTMLInputElement | null;
  @query('.control') private control!: HTMLElement | null;
  @query('.menu') private menu!: HTMLElement | null;
  @query('.list') private list!: HTMLElement | null;

  private readonly floating = new FloatingController(this);
  private searchTimer?: ReturnType<typeof setTimeout>;
  private committed = '';

  static styles = [
    baseStyles,
    fieldStyles,
    controlStyles,
    menuStyles,
    css`
      :host {
        display: block;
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

  protected formValue(): string {
    return this.value ?? '';
  }

  protected getState(): unknown {
    return this.value;
  }

  protected setState(value: unknown): void {
    this.value = String(value ?? '');
  }

  protected get controlElement(): HTMLElement | null {
    return this.inputEl;
  }

  protected computeValidity() {
    return requiredValidity(this.required && !(this.value ?? ''), this.i18n.t.form.required);
  }

  private get suggestions(): JvSelectOption[] {
    const all = this.options.map((o) => (typeof o === 'string' ? { label: o, value: o } : o));
    const found = arrangeOptions(all, this.remote ? '' : this.value);
    return this.limit > 0 ? found.slice(0, this.limit) : found;
  }

  /** Hay algo que enseñar: sugerencias o «Cargando…». */
  private get visible(): boolean {
    return this.open && (this.loading || this.suggestions.length > 0);
  }

  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (this.isDisabled || this.readonly) this.open = false;
    if (changed.has('options') && this.activeIndex >= this.suggestions.length) this.activeIndex = -1;
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.visible || !this.control || !this.menu) {
      this.floating.hide();
      return;
    }
    this.floating.show(this.control, this.menu, {
      matchWidth: true,
      maxHeight: 260,
      scroller: this.list,
      onDetach: () => (this.open = false),
    });
    if (changed.has('activeIndex')) {
      this.menu.querySelector('.option.active')?.scrollIntoView?.({ block: 'nearest' });
    }
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.open = false;
  };

  private suggest() {
    const enough = (this.value ?? '').length >= this.minChars;
    this.activeIndex = -1;
    this.open = enough;
    clearTimeout(this.searchTimer);
    if (!this.remote || !enough) return;
    this.searchTimer = setTimeout(() => emitEvent(this, 'jv-search', { query: this.value }), 250);
  }

  private handleInput(e: Event) {
    this.value = (e.target as HTMLInputElement).value;
    this.userChanged();
    emitEvent(this, 'jv-input', { value: this.value });
    this.suggest();
  }

  /** Emite `jv-change` si el texto ha cambiado desde la última vez. */
  private commit(option?: JvSelectOption) {
    if (!option && this.value === this.committed) return;
    this.committed = this.value;
    emitEvent(this, 'jv-change', { value: this.value, option });
  }

  private choose(option: JvSelectOption) {
    if (option.disabled) return;
    clearTimeout(this.searchTimer);
    this.value = option.label;
    this.open = false;
    this.userChanged();
    this.commit(option);
  }

  private clear() {
    this.value = '';
    this.userChanged();
    emitEvent(this, 'jv-input', { value: '' });
    this.commit();
    this.open = false;
    this.inputEl?.focus();
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.isComposing || this.readonly) return;
    const items = this.visible ? this.suggestions : [];
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        e.preventDefault();
        if (!this.open) {
          this.suggest();
          return;
        }
        const down = e.key === 'ArrowDown';
        const from = this.activeIndex < 0 && !down ? items.length : this.activeIndex;
        this.activeIndex = nextEnabled(items.map((o) => Boolean(o.disabled)), from, down ? 1 : -1);
        return;
      }
      case 'Enter':
        if (items[this.activeIndex]) {
          e.preventDefault();
          this.choose(items[this.activeIndex]);
          return;
        }
        this.open = false;
        this.commit();
        if (this.form) implicitSubmit(this.form);
        return;
      case 'Escape':
        if (!this.visible) return;
        e.preventDefault();
        e.stopPropagation(); // que no cierre también el modal que lo contiene
        this.open = false;
        return;
      case 'Tab':
        this.open = false;
    }
  }

  private renderMenu() {
    const items = this.suggestions;
    return html`
      <div class="menu" popover="manual" @mousedown=${(e: Event) => e.preventDefault()}>
        <div id="listbox" class="list" role="listbox" aria-label=${this.label || this.placeholder || nothing}>
          ${this.loading
            ? nothing
            : items.map(
                (o, i) => html`
                  ${o.group && o.group !== items[i - 1]?.group
                    ? html`<div class="group-title" role="presentation">${o.group}</div>`
                    : nothing}
                  <div
                    id="option-${i}"
                    role="option"
                    class="option ${i === this.activeIndex ? 'active' : ''}"
                    aria-selected=${i === this.activeIndex ? 'true' : 'false'}
                    aria-disabled=${o.disabled ? 'true' : 'false'}
                    @click=${() => this.choose(o)}
                  >
                    ${o.icon ? html`<jv-icon name=${o.icon} size="sm"></jv-icon>` : nothing}
                    <span class="body"
                      >${o.label}${o.description ? html`<span class="desc">${o.description}</span>` : nothing}</span
                    >
                  </div>
                `
              )}
        </div>
        ${this.loading
          ? html`<div class="notice" role="status">
              <jv-spinner size="sm" aria-hidden="true"></jv-spinner>${this.i18n.t.common.loading}
            </div>`
          : nothing}
      </div>
    `;
  }

  render() {
    const hasError = Boolean(this.shownError);
    const visible = this.visible;
    return html`
      <div class="field">
        ${this.renderLabel('input')}
        <div class="control size-${this.size} ${hasError ? 'has-error' : ''} ${this.isDisabled ? 'disabled' : ''}">
          <slot name="prefix"></slot>
          <input
            id="input"
            type="text"
            role="combobox"
            autocomplete="off"
            placeholder=${this.placeholder}
            .value=${live(this.value ?? '')}
            ?disabled=${this.isDisabled}
            ?readonly=${this.readonly}
            ?required=${this.required}
            aria-autocomplete="list"
            aria-expanded=${visible ? 'true' : 'false'}
            aria-controls="listbox"
            aria-activedescendant=${visible && this.activeIndex >= 0 ? `option-${this.activeIndex}` : nothing}
            aria-label=${this.hostAriaLabel}
            aria-describedby=${this.describedBy}
            aria-invalid=${hasError ? 'true' : 'false'}
            @input=${this.handleInput}
            @focus=${() => (this.committed = this.value)}
            @blur=${() => this.commit()}
            @click=${() => {
              if (this.minChars <= 0 && !this.open) this.suggest();
            }}
            @keydown=${this.handleKeyDown}
          />
          ${this.clearable && this.value && !this.isDisabled && !this.readonly
            ? html`<button
                type="button"
                class="icon-btn jv-focus-ring"
                aria-label=${this.i18n.t.common.clear}
                @click=${this.clear}
              ><jv-icon name="x" size="14"></jv-icon></button>`
            : nothing}
          <slot name="suffix"></slot>
        </div>
        ${visible ? this.renderMenu() : nothing} ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-autocomplete': JvAutocomplete;
  }
}
