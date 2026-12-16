import { LitElement, css, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';

/**
 * Dos paneles con un divisor que se arrastra o se mueve con las flechas.
 *
 *   <jv-splitter position="30" style="height:400px">
 *     <div slot="start">Lista</div>
 *     <div slot="end">Detalle</div>
 *   </jv-splitter>
 *
 * Emite `jv-resize` con `{ position }` al soltar. Doble clic vuelve a la posición inicial.
 */
@customElement('jv-splitter')
export class JvSplitter extends LitElement {
  private readonly i18n = new I18nController(this);

  /** Tamaño del primer panel, en porcentaje. */
  @property({ type: Number }) position = 50;
  /** Límites del primer panel, en porcentaje. */
  @property({ type: Number }) min = 10;
  @property({ type: Number }) max = 90;
  /** `vertical` pone un panel encima del otro. */
  @property({ type: String, reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: String }) label = '';

  @state() private dragging = false;
  private initial = 50;
  private dragFrom = 50;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        height: 100%;
        min-height: 0;
      }

      .split {
        display: flex;
        width: 100%;
        height: 100%;
      }

      .vertical {
        flex-direction: column;
      }

      .pane {
        min-width: 0;
        min-height: 0;
        overflow: auto;
      }

      .end {
        flex: 1;
      }

      .dragging {
        user-select: none;
      }

      .bar {
        position: relative;
        flex: 0 0 9px;
        cursor: col-resize;
        touch-action: none;
        outline: none;
      }

      .vertical .bar {
        cursor: row-resize;
      }

      .bar::before {
        content: '';
        position: absolute;
        inset: 0 4px;
        background: var(--jv-border-color, #e2e8f0);
      }

      .vertical .bar::before {
        inset: 4px 0;
      }

      .bar::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 5px;
        height: 28px;
        background: var(--jv-border-strong, #cbd5e1);
        border-radius: 3px;
        transform: translate(-50%, -50%);
      }

      .vertical .bar::after {
        width: 28px;
        height: 5px;
      }

      .bar:hover::before,
      .bar:hover::after,
      .bar:focus-visible::before,
      .bar:focus-visible::after,
      .dragging .bar::before,
      .dragging .bar::after {
        background: var(--jv-primary, #4338ca);
      }

      .bar:focus-visible::after {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .bar.disabled {
        pointer-events: none;
      }

      .bar.disabled::after {
        display: none;
      }
    `,
  ];

  private clamp(position: number): number {
    const n = Number.isFinite(position) ? position : 50;
    return Math.round(Math.min(Math.max(n, this.min), this.max) * 10) / 10;
  }

  protected willUpdate(): void {
    if (!this.hasUpdated) this.initial = this.clamp(this.position);
  }

  private commit(position: number) {
    const next = this.clamp(position);
    if (next === this.position) return;
    this.position = next;
    emitEvent(this, 'jv-resize', { position: next });
  }

  private handlePointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.dragging = true;
    this.dragFrom = this.position;
  }

  private handlePointerMove(e: PointerEvent) {
    if (!this.dragging) return;
    const box = this.renderRoot.querySelector('.split')!.getBoundingClientRect();
    const vertical = this.orientation === 'vertical';
    const ratio = vertical ? (e.clientY - box.top) / box.height : (e.clientX - box.left) / box.width;
    this.position = this.clamp(ratio * 100);
  }

  private handlePointerUp() {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.position !== this.dragFrom) emitEvent(this, 'jv-resize', { position: this.position });
  }

  private handleKeyDown(e: KeyboardEvent) {
    const vertical = this.orientation === 'vertical';
    const step = e.shiftKey ? 10 : 2;
    const current = this.clamp(this.position);
    const targets: Record<string, number> = {
      [vertical ? 'ArrowUp' : 'ArrowLeft']: current - step,
      [vertical ? 'ArrowDown' : 'ArrowRight']: current + step,
      Home: this.min,
      End: this.max,
    };
    if (!(e.key in targets)) return;
    e.preventDefault();
    this.commit(targets[e.key]);
  }

  render() {
    const position = this.clamp(this.position);
    const vertical = this.orientation === 'vertical';
    return html`<div class="split ${this.orientation} ${this.dragging ? 'dragging' : ''}">
      <div id="start" class="pane" style="flex:0 0 calc(${position}% - 4.5px)"><slot name="start"></slot></div>
      <div
        class="bar ${this.disabled ? 'disabled' : ''}"
        role="separator"
        tabindex=${this.disabled ? '-1' : '0'}
        aria-orientation=${vertical ? 'horizontal' : 'vertical'}
        aria-label=${this.label || this.i18n.t.splitter.label}
        aria-controls="start"
        aria-valuenow=${Math.round(position)}
        aria-valuemin=${this.min}
        aria-valuemax=${this.max}
        @pointerdown=${this.handlePointerDown}
        @pointermove=${this.handlePointerMove}
        @pointerup=${this.handlePointerUp}
        @pointercancel=${this.handlePointerUp}
        @dblclick=${() => this.commit(this.initial)}
        @keydown=${this.handleKeyDown}
      ></div>
      <div class="pane end"><slot name="end"></slot></div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-splitter': JvSplitter;
  }
}
