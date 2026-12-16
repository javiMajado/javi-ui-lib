import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import '../icon/jv-icon.js';
import './jv-step.js';
import type { JvStep } from './jv-step.js';
import { canNavigateTo, findNavigable, stepStatus, type NavState, type StepStatus } from './stepper-logic.js';
import { I18nController } from '../../i18n/config.js';

export interface JvStepChangeDetail {
  value: string;
  index: number;
  previousValue: string;
  previousIndex: number;
}

/**
 * <jv-stepper value="datos" linear>
 *   <jv-step value="datos" label="Datos" icon="user">…</jv-step>
 *   <jv-step value="plan" label="Plan">…</jv-step>
 * </jv-stepper>
 *
 * Emite `jv-step-change` (cancelable) antes de cambiar de paso: llama a `preventDefault()`
 * para bloquear el cambio, por ejemplo si el formulario del paso no es válido.
 */
@customElement('jv-stepper')
export class JvStepper extends LitElement {
  private readonly i18n = new I18nController(this);
  /** Valor del paso activo. */
  @property({ type: String, reflect: true }) value = '';
  @property({ type: String, reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';
  /** Obliga a avanzar en orden (solo se puede ir al siguiente o a pasos ya visitados). */
  @property({ type: Boolean, reflect: true }) linear = false;

  @state() private steps: JvStep[] = [];
  private maxVisited = 0;
  private observer?: MutationObserver;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }

      ol {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        gap: 0.5rem;
      }

      :host([orientation='vertical']) ol {
        flex-direction: column;
        gap: 0;
      }

      li {
        flex: 1 1 0;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
      }

      li:last-child {
        flex: 0 0 auto;
      }

      :host([orientation='vertical']) li {
        display: grid;
        grid-template-columns: 2.5rem minmax(0, 1fr);
        column-gap: 0.75rem;
        align-items: start;
        position: relative;
        padding-bottom: 1.25rem;
      }

      .head {
        appearance: none;
        background: none;
        border: 0;
        padding: 0.25rem;
        margin: 0;
        border-radius: var(--jv-radius-md, 8px);
        display: flex;
        align-items: center;
        gap: 0.625rem;
        font: inherit;
        color: inherit;
        text-align: start;
        cursor: pointer;
        min-width: 0;
        flex: none;
        max-width: 100%;
      }

      :host([orientation='vertical']) .head {
        grid-column: 1 / -1;
      }

      .head:disabled {
        cursor: default;
      }

      .marker {
        flex: none;
        width: 2rem;
        height: 2rem;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-size: 0.85rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 2px solid var(--jv-border-strong, #cbd5e1);
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink-muted, #475569);
        transition:
          background-color var(--jv-transition-fast, 140ms ease),
          border-color var(--jv-transition-fast, 140ms ease),
          color var(--jv-transition-fast, 140ms ease);
      }

      .s-active .marker {
        border-color: var(--jv-primary, #4338ca);
        background: var(--jv-primary, #4338ca);
        color: var(--jv-on-primary, #ffffff);
        box-shadow: 0 0 0 4px var(--jv-primary-soft, #eef2ff);
      }

      .s-completed .marker {
        border-color: var(--jv-primary, #4338ca);
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      .s-error .marker {
        border-color: var(--jv-danger, #dc2626);
        background: var(--jv-danger-soft, #fef2f2);
        color: var(--jv-danger, #dc2626);
      }

      .s-disabled .marker {
        opacity: 0.5;
      }

      .head:not(:disabled):hover .marker {
        border-color: var(--jv-primary, #4338ca);
      }

      .text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .label {
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--jv-ink, #0f172a);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .s-upcoming .label,
      .s-disabled .label {
        color: var(--jv-ink-muted, #475569);
      }

      .s-error .label {
        color: var(--jv-danger, #dc2626);
      }

      .desc {
        font-size: 0.78rem;
        color: var(--jv-ink-subtle, #64748b);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .line {
        flex: 1 1 auto;
        height: 2px;
        min-width: 1rem;
        border-radius: 2px;
        background: var(--jv-border-color, #e2e8f0);
      }

      li:last-child .line {
        display: none;
      }

      .s-completed .line {
        background: var(--jv-primary, #4338ca);
      }

      :host([orientation='vertical']) .line {
        position: absolute;
        left: calc(1.25rem - 1px);
        top: calc(2.5rem + 4px);
        bottom: 4px;
        width: 2px;
        height: auto;
        min-width: 0;
      }

      .panel {
        margin-top: 1.25rem;
      }

      :host([orientation='vertical']) .panel {
        grid-column: 2;
        margin: 0.5rem 0 0.75rem;
      }

      @container (max-width: 560px) {
        :host(:not([orientation='vertical'])) li:not(.s-active) .text {
          display: none;
        }
        :host(:not([orientation='vertical'])) .desc {
          display: none;
        }
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.syncSteps();
    this.observer = new MutationObserver(this.onStepUpdate);
    this.observer.observe(this, { childList: true });
    this.addEventListener('jv-step-update', this.onStepUpdate);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.removeEventListener('jv-step-update', this.onStepUpdate);
  }

  get activeIndex(): number {
    const i = this.steps.findIndex((s, idx) => this.stepValue(s, idx) === this.value);
    return i;
  }

  /** Avanza al siguiente paso navegable. Devuelve false si no se pudo. */
  next(): boolean {
    return this.goToIndex(findNavigable(this.navState(), 1));
  }

  /** Vuelve al paso anterior navegable. */
  prev(): boolean {
    return this.goToIndex(findNavigable(this.navState(), -1));
  }

  /** Va a un paso por su valor, respetando `linear`, `disabled` y el evento cancelable. */
  goTo(value: string): boolean {
    return this.goToIndex(this.steps.findIndex((s, i) => this.stepValue(s, i) === value));
  }

  /** Vuelve al primer paso y olvida el progreso del modo lineal. */
  reset(): void {
    this.maxVisited = 0;
    const first = this.steps.findIndex((s) => !s.disabled);
    if (first >= 0) this.value = this.stepValue(this.steps[first], first);
  }

  private stepValue(step: JvStep, index: number): string {
    return step.value || String(index + 1);
  }

  private navState(): NavState {
    return {
      steps: this.steps.map((s) => ({ disabled: s.disabled, error: s.error })),
      active: this.activeIndex,
      maxVisited: this.maxVisited,
      linear: this.linear,
    };
  }

  private goToIndex(index: number): boolean {
    if (index < 0 || !canNavigateTo(this.navState(), index)) return false;
    const previousIndex = this.activeIndex;
    const detail: JvStepChangeDetail = {
      value: this.stepValue(this.steps[index], index),
      index,
      previousValue: this.value,
      previousIndex,
    };
    const event = emitEvent(this, 'jv-step-change', detail, { cancelable: true });
    if (event.defaultPrevented) return false;
    this.value = detail.value;
    this.maxVisited = Math.max(this.maxVisited, index);
    return true;
  }

  private syncQueued = false;

  /** Agrupa en un microtask las actualizaciones de varios pasos (evita repintar dentro de su ciclo). */
  private onStepUpdate = () => {
    if (this.syncQueued) return;
    this.syncQueued = true;
    queueMicrotask(() => {
      this.syncQueued = false;
      this.syncSteps();
    });
  };

  private syncSteps() {
    const steps = Array.from(this.children).filter((c): c is JvStep => c.tagName === 'JV-STEP');
    steps.forEach((s, i) => (s.slot = `step-${i}`));
    this.steps = steps;
    this.ensureActive();
    this.requestUpdate();
  }

  private ensureActive() {
    if (!this.steps.length) return;
    if (this.activeIndex === -1) {
      const first = this.steps.findIndex((s) => !s.disabled);
      if (first >= 0) this.value = this.stepValue(this.steps[first], first);
    }
    const active = this.activeIndex;
    this.steps.forEach((s, i) => (s.active = i === active));
    this.maxVisited = Math.max(this.maxVisited, active);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value')) this.ensureActive();
  }

  private onKeydown(e: KeyboardEvent) {
    const heads = Array.from(this.renderRoot.querySelectorAll<HTMLButtonElement>('.head'));
    const current = heads.indexOf(e.target as HTMLButtonElement);
    if (current < 0) return;
    const forward = this.orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const back = this.orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    let target = -1;
    if (e.key === forward) target = Math.min(heads.length - 1, current + 1);
    else if (e.key === back) target = Math.max(0, current - 1);
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = heads.length - 1;
    if (target >= 0) {
      e.preventDefault();
      heads[target].focus();
    }
  }

  private renderMarker(step: JvStep, index: number, status: StepStatus) {
    if (status === 'error') return html`<jv-icon name="x" size="16" stroke-width="2.5"></jv-icon>`;
    if (status === 'completed') return html`<jv-icon name="check" size="16" stroke-width="2.5"></jv-icon>`;
    if (step.icon) return html`<jv-icon name=${step.icon} size="16"></jv-icon>`;
    return index + 1;
  }

  render() {
    const t = this.i18n.t;
    const nav = this.navState();
    const vertical = this.orientation === 'vertical';
    return html`
      <ol aria-label=${t.stepper.label} @keydown=${this.onKeydown}>
        ${this.steps.map((step, i) => {
          const status = stepStatus(nav, i);
          const navigable = i === nav.active || canNavigateTo(nav, i);
          const label = step.label || t.stepper.step(i + 1);
          return html`
            <li class="s-${status}">
              <button
                class="head jv-focus-ring"
                type="button"
                aria-current=${i === nav.active ? 'step' : nothing}
                aria-label=${`${label}. ${t.stepper.position(i + 1, this.steps.length)}${
                  status === 'completed' ? `, ${t.stepper.completed}` : status === 'error' ? `, ${t.stepper.error}` : ''
                }`}
                ?disabled=${!navigable}
                @click=${() => this.goToIndex(i)}
              >
                <span class="marker" aria-hidden="true">${this.renderMarker(step, i, status)}</span>
                <span class="text" aria-hidden="true">
                  <span class="label">${label}</span>
                  ${step.description || step.optional
                    ? html`<span class="desc">${step.description || t.stepper.optional}</span>`
                    : nothing}
                </span>
              </button>
              <span class="line" aria-hidden="true"></span>
              ${vertical
                ? html`<div class="panel" ?hidden=${i !== nav.active}><slot name=${`step-${i}`}></slot></div>`
                : nothing}
            </li>
          `;
        })}
      </ol>
      ${vertical
        ? nothing
        : html`<div class="panel">
            ${this.steps.map((_, i) => html`<slot name=${`step-${i}`}></slot>`)}
          </div>`}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-stepper': JvStepper;
  }
}
