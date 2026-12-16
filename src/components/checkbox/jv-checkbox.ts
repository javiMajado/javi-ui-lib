import { css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';

@customElement('jv-checkbox')
export class JvCheckbox extends JvFormControl {
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) indeterminate = false;
  @property({ type: String }) value = 'on';
  /** Lo gestiona `<jv-checkbox-group>`: deshabilitada por el grupo, sin tocar `disabled`. */
  @property({ attribute: false }) groupDisabled = false;

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: inline-block;
      }

      .wrapper {
        display: inline-flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      label {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        cursor: pointer;
        user-select: none;
        font-weight: 500;
        font-size: 0.875rem;
      }

      label.disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      input {
        position: absolute;
        opacity: 0;
        width: 0;
        height: 0;
      }

      .box {
        width: 18px;
        height: 18px;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--jv-surface, #ffffff);
        border: 1.5px solid var(--jv-border-strong, #cbd5e1);
        border-radius: 5px;
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        transition:
          background-color var(--jv-transition-fast, 140ms ease),
          border-color var(--jv-transition-fast, 140ms ease);
        font-weight: 700;
        font-size: 0.72rem;
        color: var(--jv-on-primary, #ffffff);
      }

      input:checked + .box,
      input:indeterminate + .box {
        background: var(--jv-primary, #4338ca);
        border-color: var(--jv-primary, #4338ca);
      }

      input[aria-invalid='true']:not(:checked) + .box {
        border-color: var(--jv-danger, #dc2626);
      }

      input:focus-visible + .box {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

    `,
  ];

  protected get isDisabled(): boolean {
    return super.isDisabled || this.groupDisabled;
  }

  protected formValue(): string | null {
    return this.checked ? this.value : null;
  }

  protected getState(): unknown {
    return this.checked;
  }

  protected setState(value: unknown): void {
    this.checked = Boolean(value);
  }

  protected parseRestored(state: string): unknown {
    return state === this.value;
  }

  protected get controlElement(): HTMLElement | null {
    return this.renderRoot.querySelector('input');
  }

  protected computeValidity() {
    return requiredValidity(this.required && !this.checked, this.i18n.t.form.requiredCheck);
  }

  private handleChange(e: Event) {
    const target = e.target as HTMLInputElement;
    this.checked = target.checked;
    this.indeterminate = false;
    this.userChanged();
    emitEvent(this, 'jv-change', { checked: this.checked, value: this.value });
  }

  render() {
    return html`
      <div class="wrapper">
        <label class=${this.isDisabled ? 'disabled' : ''}>
          <input
            type="checkbox"
            .checked=${live(this.checked)}
            .indeterminate=${this.indeterminate}
            ?disabled=${this.isDisabled}
            ?required=${this.required}
            aria-label=${this.hostAriaLabel}
            aria-describedby=${this.describedBy}
            aria-invalid=${this.shownError ? 'true' : 'false'}
            @change=${this.handleChange}
          />
          <span class="box" aria-hidden="true">
            ${this.indeterminate
              ? html`<jv-icon name="minus" size="14" stroke-width="3"></jv-icon>`
              : this.checked
                ? html`<jv-icon name="check" size="14" stroke-width="3"></jv-icon>`
                : nothing}
          </span>
          <span>${this.label}<slot></slot> ${this.renderRequiredMark()}</span>
        </label>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-checkbox': JvCheckbox;
  }
}
