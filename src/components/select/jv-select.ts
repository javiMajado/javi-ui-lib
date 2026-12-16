import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';
import { FloatingController } from '../../utils/floating.js';
import { Typeahead, nextEnabled } from '../../utils/list-navigation.js';

export interface JvSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

/**
 * Selector de una opción, con el patrón «combobox de solo selección» de WAI-ARIA.
 *
 * - Teclado: flechas, Inicio, Fin, Enter o espacio para elegir, Escape para cerrar y búsqueda al teclear.
 * - La lista se pinta en la capa superior del navegador: no la recortan tarjetas, modales ni tablas.
 */
@customElement('jv-select')
export class JvSelect extends JvFormControl {
  @property({ type: String }) value = '';
  /** Por defecto, el del idioma configurado. */
  @property({ type: String }) placeholder = '';
  @property({ type: Array }) options: JvSelectOption[] = [];

  @state() private open = false;
  @state() private slottedOptions: JvSelectOption[] = [];
  @state() private activeIndex = -1;

  @query('.trigger') private trigger!: HTMLButtonElement | null;
  @query('.menu') private menu!: HTMLElement | null;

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

      .trigger {
        width: 100%;
        min-height: 40px;
        padding: 0.5rem 0.75rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        text-align: left;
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

      .trigger:hover:not(:disabled) {
        border-color: var(--jv-ink-subtle, #64748b);
      }

      .trigger.has-error {
        border-color: var(--jv-danger, #dc2626);
      }

      .trigger:disabled {
        opacity: 0.6;
        background: var(--jv-surface-alt, #f1f5f9);
        cursor: not-allowed;
      }

      .placeholder {
        color: var(--jv-ink-subtle, #64748b);
        font-weight: 400;
      }

      .chevron {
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
        overflow-y: auto;
        padding: 0.25rem;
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
        justify-content: space-between;
      }

      .option:hover:not([aria-disabled='true']),
      .option.active {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .option.selected {
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary, #4338ca);
        font-weight: 600;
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
    return this.trigger;
  }

  protected computeValidity() {
    return requiredValidity(this.required && (this.value ?? '') === '', this.i18n.t.form.requiredOption);
  }

  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (this.isDisabled) this.open = false;
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.open && this.trigger && this.menu) {
      this.floating.show(this.trigger, this.menu, {
        matchWidth: true,
        maxHeight: 240,
        onDetach: () => (this.open = false),
      });
      if (changed.has('activeIndex') || changed.has('open')) {
        this.menu.querySelector('.option.active')?.scrollIntoView?.({ block: 'nearest' });
      }
    } else {
      this.floating.hide();
    }
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) {
      this.open = false;
    }
  };

  private get resolvedOptions(): JvSelectOption[] {
    return this.options.length > 0 ? this.options : this.slottedOptions;
  }

  private handleSlotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const nodes = slot.assignedElements({ flatten: true });
    this.slottedOptions = nodes
      .filter((el): el is HTMLOptionElement => el.tagName === 'OPTION')
      .map((opt) => ({
        label: opt.textContent?.trim() || opt.value,
        value: opt.value,
        disabled: opt.disabled,
      }));
  }

  private openMenu(activeIndex = this.selectedIndex) {
    if (this.isDisabled) return;
    this.open = true;
    this.activeIndex = activeIndex >= 0 ? activeIndex : nextEnabled(this.disabledMap, -1, 1);
  }

  private toggleOpen() {
    if (this.open) this.open = false;
    else this.openMenu();
  }

  private get selectedIndex(): number {
    return this.resolvedOptions.findIndex((o) => o.value === this.value);
  }

  private get disabledMap(): boolean[] {
    return this.resolvedOptions.map((o) => Boolean(o.disabled));
  }

  private selectOption(opt: JvSelectOption) {
    if (opt.disabled) return;
    this.open = false;
    if (opt.value === this.value) return;
    this.value = opt.value;
    this.userChanged();
    emitEvent(this, 'jv-change', { value: this.value, option: opt });
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.isDisabled) return;
    const opts = this.resolvedOptions;

    if (e.key === 'Escape' || e.key === 'Tab') {
      if (this.open && e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation(); // que no cierre también el modal que lo contiene
      }
      this.open = false;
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

  render() {
    const opts = this.resolvedOptions;
    const selected = opts.find((o) => o.value === this.value);
    const hasError = Boolean(this.shownError);
    const placeholder = this.placeholder || this.i18n.t.select.placeholder;

    return html`
      <div class="field">
        ${this.label
          ? html`<label id="label" class="field-label" @click=${() => this.trigger?.focus()}
              >${this.label}${this.renderRequiredMark()}</label
            >`
          : nothing}
        <div class="select-wrap">
          <button
            type="button"
            class="trigger jv-focus-ring ${hasError ? 'has-error' : ''}"
            ?disabled=${this.isDisabled}
            role="combobox"
            aria-haspopup="listbox"
            aria-controls="listbox"
            aria-labelledby=${this.label ? 'label' : nothing}
            aria-label=${this.label ? nothing : this.getAttribute('aria-label') || placeholder}
            aria-describedby=${this.describedBy}
            aria-required=${this.required ? 'true' : 'false'}
            aria-invalid=${hasError ? 'true' : 'false'}
            aria-activedescendant=${this.open && this.activeIndex >= 0 ? `option-${this.activeIndex}` : nothing}
            aria-expanded=${this.open ? 'true' : 'false'}
            @click=${this.toggleOpen}
            @keydown=${this.handleKeyDown}
          >
            <span class=${selected ? '' : 'placeholder'}>
              ${selected ? selected.label : placeholder}
            </span>
            <jv-icon class="chevron ${this.open ? 'open' : ''}" name="chevron-down" size="sm"></jv-icon>
          </button>

          ${this.open
            ? html`
                <div
                  id="listbox"
                  class="menu"
                  role="listbox"
                  popover="manual"
                  aria-labelledby=${this.label ? 'label' : nothing}
                  @mousedown=${(e: Event) => e.preventDefault()}
                >
                  ${opts.map(
                    (opt, idx) => html`
                      <div
                        id="option-${idx}"
                        role="option"
                        class="option ${opt.value === this.value ? 'selected' : ''} ${idx === this.activeIndex
                          ? 'active'
                          : ''}"
                        aria-selected=${opt.value === this.value ? 'true' : 'false'}
                        aria-disabled=${opt.disabled ? 'true' : 'false'}
                        @click=${() => this.selectOption(opt)}
                      >
                        <span>${opt.label}</span>
                        ${opt.value === this.value ? html`<jv-icon name="check" size="sm"></jv-icon>` : nothing}
                      </div>
                    `
                  )}
                </div>
              `
            : nothing}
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
