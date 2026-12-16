import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';
import { nextEnabled } from '../../utils/list-navigation.js';

@customElement('jv-radio')
export class JvRadio extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  @property({ type: String }) value = '';
  @property({ type: String }) label = '';
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Lo gestiona `<jv-radio-group>`: deshabilitado por el grupo, sin tocar `disabled`. */
  @property({ attribute: false }) groupDisabled = false;
  /** Lo gestiona `<jv-radio-group>`: Tab solo se detiene en una opción del grupo. */
  @property({ attribute: false }) tabbable = true;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      button {
        appearance: none;
        background: transparent;
        border: none;
        padding: 0;
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        cursor: pointer;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--jv-ink, #0f172a);
      }

      button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .circle {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--jv-surface, #ffffff);
        border: 1.5px solid var(--jv-border-strong, #cbd5e1);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: border-color var(--jv-transition-fast, 140ms ease);
      }

      :host([checked]) .circle {
        border-color: var(--jv-primary, #4338ca);
      }

      .dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--jv-primary, #4338ca);
        transform: scale(0);
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      :host([checked]) .dot {
        transform: scale(1);
      }
    `,
  ];

  /** Deshabilitado por sí mismo o por su grupo. */
  get inactive(): boolean {
    return this.disabled || this.groupDisabled;
  }

  private handleSelect() {
    if (this.inactive) return;
    emitEvent(this, 'jv-radio-select', { value: this.value });
  }

  render() {
    return html`
      <button
        type="button"
        role="radio"
        class="jv-focus-ring"
        aria-checked=${this.checked ? 'true' : 'false'}
        tabindex=${this.tabbable ? '0' : '-1'}
        ?disabled=${this.inactive}
        @click=${this.handleSelect}
      >
        <span class="circle" aria-hidden="true">
          <span class="dot"></span>
        </span>
        <span>${this.label}<slot></slot></span>
      </button>
    `;
  }
}

@customElement('jv-radio-group')
export class JvRadioGroup extends JvFormControl {
  @property({ type: String }) value = '';
  @property({ type: String, reflect: true }) orientation: 'vertical' | 'horizontal' = 'vertical';

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: block;
      }

      .group-label {
        font-size: 0.8125rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
        display: block;
      }

      .items {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .items.horizontal {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 1.125rem;
      }

      .group:focus {
        outline: none;
      }

      .hint,
      .error-msg {
        display: block;
        margin-top: 0.375rem;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('jv-radio-select', this.handleRadioSelect as EventListener);
    this.addEventListener('keydown', this.handleKeyDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('jv-radio-select', this.handleRadioSelect as EventListener);
    this.removeEventListener('keydown', this.handleKeyDown);
  }

  /** Enfoca la opción marcada o, si no hay, la primera disponible. */
  focus(options?: FocusOptions): void {
    this.radios.find((r) => r.tabbable && !r.inactive)?.focus(options);
  }

  protected formValue(): string | null {
    return this.value || null;
  }

  protected getState(): unknown {
    return this.value;
  }

  protected setState(value: unknown): void {
    this.value = String(value ?? '');
  }

  protected get controlElement(): HTMLElement | null {
    return this.renderRoot.querySelector('.group');
  }

  protected computeValidity() {
    return requiredValidity(this.required && (this.value ?? '') === '', this.i18n.t.form.requiredOption);
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    this.syncRadios();
  }

  /** Opciones de este grupo (sin las de otro grupo anidado). */
  private get radios(): JvRadio[] {
    return Array.from(this.querySelectorAll('jv-radio')).filter((r) => r.closest('jv-radio-group') === this);
  }

  private choose(value: string) {
    if (value === this.value) return;
    this.value = value;
    this.syncRadios();
    this.userChanged();
    emitEvent(this, 'jv-change', { value });
  }

  private handleRadioSelect = (e: CustomEvent<{ value: string }>) => {
    e.stopPropagation();
    if (!this.isDisabled) this.choose(e.detail.value);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key] as 1 | -1 | undefined;
    if (!step || this.isDisabled) return;
    const radios = this.radios;
    const current = radios.indexOf((e.target as Element).closest('jv-radio') as JvRadio);
    if (current < 0) return;
    e.preventDefault();
    const next = radios[nextEnabled(radios.map((r) => r.disabled), current, step)];
    if (!next) return;
    this.choose(next.value);
    next.focus();
  };

  private syncRadios() {
    const radios = this.radios;
    const stop = radios.find((r) => r.value === this.value && !r.disabled) ?? radios.find((r) => !r.disabled);
    radios.forEach((radio) => {
      radio.checked = radio.value === this.value;
      radio.groupDisabled = this.isDisabled;
      radio.tabbable = radio === stop;
    });
  }

  render() {
    return html`
      <div
        class="group"
        role="radiogroup"
        tabindex="-1"
        aria-labelledby=${this.label ? 'label' : nothing}
        aria-label=${this.hostAriaLabel}
        aria-describedby=${this.describedBy}
        aria-required=${this.required ? 'true' : 'false'}
        aria-invalid=${this.shownError ? 'true' : 'false'}
      >
        ${this.label ? html`<span id="label" class="group-label">${this.label} ${this.renderRequiredMark()}</span>` : nothing}
        <div class="items ${this.orientation}">
          <slot @slotchange=${this.syncRadios}></slot>
        </div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-radio': JvRadio;
    'jv-radio-group': JvRadioGroup;
  }
}
