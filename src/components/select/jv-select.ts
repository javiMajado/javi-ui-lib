import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';

export interface JvSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

@customElement('jv-select')
export class JvSelect extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  private readonly i18n = new I18nController(this);
  static formAssociated = true;

  private internals: ElementInternals | null = null;

  @property({ type: String }) label = '';
  @property({ type: String }) value = '';
  @property({ type: String }) name = '';
  /** Por defecto, el del idioma configurado. */
  @property({ type: String }) placeholder = '';
  @property({ type: String }) hint = '';
  @property({ type: String }) error = '';
  @property({ type: Array }) options: JvSelectOption[] = [];
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;

  @state() private open = false;
  @state() private slottedOptions: JvSelectOption[] = [];
  @state() private activeIndex = -1;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        position: relative;
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }

      label {
        font-size: 0.8125rem;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
      }

      .req {
        color: var(--jv-danger, #dc2626);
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
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        right: 0;
        z-index: var(--jv-z-dropdown, 1000);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
        max-height: 240px;
        overflow-y: auto;
        padding: 0.25rem;
      }

      .option {
        width: 100%;
        text-align: left;
        padding: 0.5rem 0.7rem;
        border: none;
        background: transparent;
        color: var(--jv-ink, #0f172a);
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .option:hover:not(:disabled),
      .option.active:not(:disabled) {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .option.selected {
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary, #4338ca);
        font-weight: 600;
      }

      .option:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .hidden-slot {
        display: none;
      }

      .hint {
        font-size: 0.75rem;
        color: var(--jv-ink-muted, #475569);
      }

      .error-msg {
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--jv-danger, #dc2626);
      }
    `,
  ];

  constructor() {
    super();
    if ('attachInternals' in this) {
      this.internals = this.attachInternals();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this.handleOutsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this.handleOutsideClick);
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has('value')) {
      this.internals?.setFormValue(this.value);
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

  private toggleOpen() {
    if (this.disabled) return;
    this.open = !this.open;
    if (this.open) {
      const idx = this.resolvedOptions.findIndex((o) => o.value === this.value);
      this.activeIndex = idx >= 0 ? idx : 0;
    }
  }

  private selectOption(opt: JvSelectOption) {
    if (opt.disabled) return;
    this.value = opt.value;
    this.open = false;
    this.internals?.setFormValue(this.value);
    emitEvent(this, 'jv-change', { value: this.value, option: opt });
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.disabled) return;
    const opts = this.resolvedOptions;
    if (!opts.length) return;

    if (e.key === 'Escape') {
      this.open = false;
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!this.open) {
        this.open = true;
        this.activeIndex = 0;
      } else {
        this.activeIndex = (this.activeIndex + 1) % opts.length;
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!this.open) {
        this.open = true;
        this.activeIndex = opts.length - 1;
      } else {
        this.activeIndex = (this.activeIndex - 1 + opts.length) % opts.length;
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!this.open) {
        this.open = true;
      } else if (this.activeIndex >= 0 && opts[this.activeIndex]) {
        this.selectOption(opts[this.activeIndex]);
      }
    }
  }

  render() {
    const opts = this.resolvedOptions;
    const selected = opts.find((o) => o.value === this.value);
    const hasError = Boolean(this.error);

    return html`
      <div class="field">
        ${this.label
          ? html`<label
              >${this.label}${this.required ? html`<span class="req">*</span>` : nothing}</label
            >`
          : nothing}
        <div class="select-wrap">
          <button
            type="button"
            class="trigger jv-focus-ring ${hasError ? 'has-error' : ''}"
            ?disabled=${this.disabled}
            aria-haspopup="listbox"
            aria-expanded=${this.open ? 'true' : 'false'}
            @click=${this.toggleOpen}
            @keydown=${this.handleKeyDown}
          >
            <span class=${selected ? '' : 'placeholder'}>
              ${selected ? selected.label : this.placeholder || this.i18n.t.select.placeholder}
            </span>
            <jv-icon class="chevron ${this.open ? 'open' : ''}" name="chevron-down" size="sm"></jv-icon>
          </button>

          ${this.open
            ? html`
                <div class="menu" role="listbox">
                  ${opts.map(
                    (opt, idx) => html`
                      <button
                        type="button"
                        role="option"
                        class="option ${opt.value === this.value ? 'selected' : ''} ${idx ===
                        this.activeIndex
                          ? 'active'
                          : ''}"
                        aria-selected=${opt.value === this.value ? 'true' : 'false'}
                        ?disabled=${Boolean(opt.disabled)}
                        @click=${() => this.selectOption(opt)}
                      >
                        <span>${opt.label}</span>
                        ${opt.value === this.value ? html`<jv-icon name="check" size="sm"></jv-icon>` : nothing}
                      </button>
                    `
                  )}
                </div>
              `
            : nothing}
        </div>
        <div class="hidden-slot"><slot @slotchange=${this.handleSlotChange}></slot></div>
        ${hasError
          ? html`<span class="error-msg" role="alert">${this.error}</span>`
          : this.hint
            ? html`<span class="hint">${this.hint}</span>`
            : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-select': JvSelect;
  }
}
