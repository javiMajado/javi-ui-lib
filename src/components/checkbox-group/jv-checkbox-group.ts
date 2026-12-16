import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { JvFormControl, fieldStyles, type JvValidityResult } from '../../utils/form-control.js';
import '../checkbox/jv-checkbox.js';
import type { JvCheckbox } from '../checkbox/jv-checkbox.js';

/**
 * Varias casillas que forman un solo campo: sus valores marcados están en `values`.
 *
 *   <jv-checkbox-group label="Avisos" name="avisos" values="email" required>
 *     <jv-checkbox value="email" label="Correo"></jv-checkbox>
 *     <jv-checkbox value="sms" label="SMS"></jv-checkbox>
 *   </jv-checkbox-group>
 *
 * Se envía una entrada por valor marcado. Emite `jv-change` con `{ values }`.
 */
@customElement('jv-checkbox-group')
export class JvCheckboxGroup extends JvFormControl {
  /** Valores marcados. Como atributo, separados por comas. */
  @property({
    converter: { fromAttribute: (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean) },
  })
  values: string[] = [];
  @property({ type: String, reflect: true }) orientation: 'vertical' | 'horizontal' = 'vertical';
  /** Mínimo de casillas marcadas. */
  @property({ type: Number }) min = 0;
  /** Máximo de casillas marcadas (0 = sin límite). Al llegar, las demás se deshabilitan. */
  @property({ type: Number }) max = 0;

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: block;
      }

      .group:focus {
        outline: none;
      }

      .field-label {
        margin-bottom: 0.5rem;
      }

      .items {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .items.horizontal {
        flex-flow: row wrap;
        gap: 0.5rem 1.125rem;
      }

      .hint,
      .error-msg {
        display: block;
        margin-top: 0.375rem;
      }
    `,
  ];

  constructor() {
    super();
    // En el constructor para ir antes que cualquier otro listener: el jv-change de cada casilla no
    // debe llegar a quien escucha al grupo.
    this.addEventListener('jv-change', this.handleItemChange as EventListener);
  }

  focus(options?: FocusOptions): void {
    (this.boxes.find((b) => !b.disabled && !b.groupDisabled) as HTMLElement | undefined)?.focus(options);
  }

  protected formValue(): FormData | null {
    if (!this.values?.length) return null;
    const data = new FormData();
    this.values.forEach((v) => data.append(this.name, v));
    return data;
  }

  protected getState(): unknown {
    return this.values;
  }

  protected setState(value: unknown): void {
    this.values = Array.isArray(value) ? value : [];
    // Al restablecer el formulario cada casilla vuelve por su cuenta a su estado: hay que alinearlas.
    this.requestUpdate();
  }

  protected parseRestored(state: string | FormData): unknown {
    return state instanceof FormData ? state.getAll(this.name) : [];
  }

  protected get controlElement(): HTMLElement | null {
    return this.renderRoot.querySelector('.group');
  }

  protected computeValidity(): JvValidityResult {
    const count = this.values?.length ?? 0;
    const t = this.i18n.t.form;
    const min = Math.max(this.min || 0, this.required ? 1 : 0);
    // Como en HTML: un mínimo sin `required` solo cuenta si se ha marcado algo.
    if (count < min && (this.required || count > 0)) {
      return { flags: count ? { rangeUnderflow: true } : { valueMissing: true }, message: t.minSelected(min) };
    }
    if (this.max > 0 && count > this.max) return { flags: { rangeOverflow: true }, message: t.maxSelected(this.max) };
    return { flags: {}, message: '' };
  }

  protected willUpdate(changed: PropertyValues): void {
    // Sin `values`, valen las casillas que ya vienen marcadas en el HTML.
    if (!this.hasUpdated && !this.values.length) {
      const checked = this.boxes.filter((b) => b.hasAttribute('checked'));
      if (checked.length) this.values = checked.map((b) => b.getAttribute('value') ?? 'on');
    }
    super.willUpdate(changed);
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    this.syncBoxes();
  }

  private get boxes(): JvCheckbox[] {
    return Array.from(this.querySelectorAll('jv-checkbox')).filter((b) => b.closest('jv-checkbox-group') === this);
  }

  private syncBoxes = () => {
    const values = this.values ?? [];
    const full = this.max > 0 && values.length >= this.max;
    this.boxes.forEach((box) => {
      box.checked = values.includes(box.value);
      box.groupDisabled = this.isDisabled || (full && !box.checked);
    });
  };

  private handleItemChange = (e: CustomEvent<{ checked: boolean }>) => {
    if (e.target === this) return;
    const box = e.target as JvCheckbox;
    if (!this.boxes.includes(box)) return;
    e.stopImmediatePropagation();
    // En el orden en que se ven, no en el que se marcan.
    const checked = new Set(this.boxes.filter((b) => b.checked).map((b) => b.value));
    const known = new Set(this.boxes.map((b) => b.value));
    this.values = [...this.values.filter((v) => !known.has(v)), ...checked];
    this.syncBoxes();
    this.userChanged();
    emitEvent(this, 'jv-change', { values: [...this.values] });
  };

  render() {
    return html`
      <div
        class="group"
        role="group"
        tabindex="-1"
        aria-labelledby=${this.label ? 'label' : nothing}
        aria-label=${this.hostAriaLabel}
        aria-describedby=${this.describedBy}
      >
        ${this.label
          ? html`<span id="label" class="field-label">${this.label}${this.renderRequiredMark()}</span>`
          : nothing}
        <div class="items ${this.orientation}"><slot @slotchange=${this.syncBoxes}></slot></div>
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-checkbox-group': JvCheckboxGroup;
  }
}
