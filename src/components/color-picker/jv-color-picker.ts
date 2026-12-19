import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { baseStyles } from '../../styles/shared.js';
import { controlStyles } from '../../styles/field.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';
import { FloatingController } from '../../utils/floating.js';
import { JvFormControl, fieldStyles, type JvValidityResult } from '../../utils/form-control.js';
import { hexToHsv, hsvToHex, normalizeHex, prefersLightText, type Hsv } from './color-logic.js';

export { normalizeHex } from './color-logic.js';

interface EyeDropperResult {
  sRGBHex: string;
}
type EyeDropperCtor = new () => { open(): Promise<EyeDropperResult> };

const eyeDropper = (): EyeDropperCtor | undefined =>
  (globalThis as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Selector de color: el código se escribe en el campo o se elige en el panel, con la zona de
 * saturación y brillo, la barra de tono, colores predefinidos (`swatches`) y, en los navegadores
 * que lo tienen, el cuentagotas para tomar un color de la pantalla.
 *
 * `value` es siempre `#rrggbb` en minúsculas, o cadena vacía si no hay color. Al escribir se admite
 * también `#abc` o sin almohadilla. Mientras se arrastra emite `jv-input`; al soltar, `jv-change`.
 */
@customElement('jv-color-picker')
export class JvColorPicker extends JvFormControl {
  @property({ type: String }) value = '';
  /** Colores predefinidos, en hexadecimal. Como atributo, separados por comas. */
  @property({
    converter: { fromAttribute: (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean) },
  })
  swatches: string[] = [];
  @property({ type: String }) placeholder = '#000000';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  /** Botón para quitar el color. */
  @property({ type: Boolean }) clearable = false;

  @state() private open = false;
  /** Lo escrito en el campo, aunque aún no sea un color válido. */
  @state() private draft = '';
  /** Se guarda aparte del valor: con gris o negro, el tono no se puede deducir del color. */
  @state() private hsv: Hsv = { h: 0, s: 0, v: 0 };

  @query('.control') private controlEl!: HTMLElement | null;
  @query('.hex') private hexInput!: HTMLInputElement | null;
  @query('.swatch-btn') private swatchButton!: HTMLButtonElement | null;
  @query('.panel') private panel!: HTMLElement | null;
  @query('.area') private area!: HTMLElement | null;

  private readonly floating = new FloatingController(this);
  private dragging = false;
  private focusOnOpen = false;

  static styles = [
    baseStyles,
    fieldStyles,
    controlStyles,
    css`
      :host {
        display: block;
      }

      .swatch-btn {
        appearance: none;
        flex-shrink: 0;
        width: 26px;
        height: 26px;
        margin-left: -0.25rem;
        padding: 0;
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        background-color: var(--jv-surface, #ffffff);
        background-image: var(--chosen, none), var(--checker);
        background-size: cover, 10px 10px;
        --checker: conic-gradient(var(--jv-border-color, #e2e8f0) 25%, transparent 0 50%, var(--jv-border-color, #e2e8f0) 0 75%, transparent 0);
      }

      .size-sm .swatch-btn {
        width: 22px;
        height: 22px;
      }

      .size-lg .swatch-btn {
        width: 30px;
        height: 30px;
      }

      .swatch-btn:disabled {
        cursor: not-allowed;
      }

      .hex {
        font-family: var(--jv-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
        text-transform: lowercase;
      }

      .panel {
        position: fixed;
        inset: auto;
        margin: 0;
        z-index: var(--jv-z-dropdown, 1000);
        width: 248px;
        padding: 0.75rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
        overflow: visible;
      }

      .area {
        position: relative;
        height: 150px;
        border-radius: var(--jv-radius-sm, 6px);
        background:
          linear-gradient(to top, #000, transparent),
          linear-gradient(to right, #fff, transparent),
          hsl(var(--hue) 100% 50%);
        cursor: crosshair;
        touch-action: none;
        outline: none;
      }

      .area:focus-visible {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .thumb {
        position: absolute;
        width: 16px;
        height: 16px;
        margin: -8px 0 0 -8px;
        border: 2px solid #fff;
        border-radius: 50%;
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.3);
        pointer-events: none;
      }

      .row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .hue {
        flex: 1;
        min-width: 0;
        height: 14px;
        margin: 0;
        appearance: none;
        background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);
        border-radius: 7px;
        outline: none;
        cursor: pointer;
      }

      .hue:focus-visible {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .hue::-webkit-slider-thumb {
        appearance: none;
        width: 16px;
        height: 16px;
        border: 2px solid #fff;
        border-radius: 50%;
        background: hsl(var(--hue) 100% 50%);
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.3);
      }

      .hue::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border: 2px solid #fff;
        border-radius: 50%;
        background: hsl(var(--hue) 100% 50%);
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.3);
      }

      .tool {
        appearance: none;
        flex-shrink: 0;
        width: 30px;
        height: 30px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .tool:hover {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .swatches {
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        gap: 6px;
      }

      .swatch {
        appearance: none;
        aspect-ratio: 1;
        padding: 0;
        display: grid;
        place-items: center;
        border: 1px solid color-mix(in srgb, var(--jv-ink, #0f172a) 22%, transparent);
        border-radius: 5px;
        cursor: pointer;
      }

      .swatch:hover {
        transform: scale(1.1);
      }

      .swatch.light {
        color: #fff;
      }

      .swatch.dark {
        color: #0f172a;
      }

      @media (prefers-reduced-motion: no-preference) {
        .swatch {
          transition: transform var(--jv-transition-fast, 140ms ease);
        }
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

  // ---------- Formulario ----------

  protected formValue(): string {
    return this.value ?? '';
  }

  protected getState(): unknown {
    return this.value;
  }

  protected setState(value: unknown): void {
    this.value = normalizeHex(String(value ?? '')) ?? '';
    this.draft = this.value;
  }

  protected get controlElement(): HTMLElement | null {
    return this.hexInput;
  }

  protected computeValidity(): JvValidityResult {
    const draft = (this.draft ?? '').trim();
    if (draft && !normalizeHex(draft)) return { flags: { badInput: true }, message: this.i18n.t.color.invalid };
    if (this.required && !this.value) return { flags: { valueMissing: true }, message: this.i18n.t.form.required };
    return { flags: {}, message: '' };
  }

  // ---------- Estado ----------

  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('value')) {
      const hex = normalizeHex(this.value ?? '');
      if (hex !== this.value) this.value = hex ?? '';
      // Un valor que llega de fuera (o al escribir) recoloca el panel; uno que sale del propio panel, no.
      if (hex && hex !== hsvToHex(this.hsv)) this.hsv = hexToHsv(hex);
      // El campo conserva lo escrito («#abc») mientras represente el mismo color.
      if ((normalizeHex(this.draft) ?? '') !== (hex ?? '')) this.draft = hex ?? '';
    }
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.open && this.panel && this.controlEl) {
      this.floating.show(this.controlEl, this.panel, { gap: 6, onDetach: () => this.close(false) });
      if (this.focusOnOpen) {
        this.focusOnOpen = false;
        this.area?.focus();
      }
    } else {
      this.floating.hide();
    }
  }

  /** Cambia el color desde el panel. `commit`: además de `jv-input`, emite `jv-change`. */
  private setFromPanel(hsv: Hsv, commit: boolean) {
    this.hsv = hsv;
    const hex = hsvToHex(hsv);
    const changed = hex !== this.value;
    this.value = hex;
    this.draft = hex;
    if (changed) {
      this.userChanged();
      emitEvent(this, 'jv-input', { value: hex });
    }
    if (commit) emitEvent(this, 'jv-change', { value: this.value });
  }

  private setHex(hex: string) {
    this.hsv = hexToHsv(hex);
    this.value = hex;
    this.draft = hex;
    this.userChanged();
    emitEvent(this, 'jv-input', { value: hex });
    emitEvent(this, 'jv-change', { value: hex });
  }

  // ---------- Abrir y cerrar ----------

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.close(false);
  };

  private toggle(e: MouseEvent) {
    if (this.isDisabled) return;
    if (this.open) {
      this.close(false);
      return;
    }
    if (!this.value) this.hsv = { ...this.hsv, s: this.hsv.s || 1, v: this.hsv.v || 1 };
    this.focusOnOpen = e.detail === 0; // con el teclado, el foco entra en el panel
    this.open = true;
  }

  private close(returnFocus: boolean) {
    this.open = false;
    if (returnFocus) this.swatchButton?.focus();
  }

  private handlePanelKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    this.close(true);
  }

  // ---------- Campo de texto ----------

  private handleHexInput(e: Event) {
    this.draft = (e.target as HTMLInputElement).value;
    const hex = normalizeHex(this.draft);
    if (hex && hex !== this.value) {
      this.hsv = hexToHsv(hex);
      this.value = hex;
      emitEvent(this, 'jv-input', { value: hex });
    }
    this.userChanged();
  }

  private handleHexChange() {
    const draft = this.draft.trim();
    const hex = normalizeHex(draft);
    if (hex) this.draft = hex;
    else if (!draft) this.value = '';
    this.userChanged();
    emitEvent(this, 'jv-change', { value: this.value });
  }

  private clear() {
    this.value = '';
    this.draft = '';
    this.userChanged();
    emitEvent(this, 'jv-input', { value: '' });
    emitEvent(this, 'jv-change', { value: '' });
    this.hexInput?.focus();
  }

  // ---------- Zona de saturación y brillo ----------

  private pointAt(e: PointerEvent, commit: boolean) {
    const rect = this.area!.getBoundingClientRect();
    const s = clamp01((e.clientX - rect.left) / rect.width);
    const v = clamp01(1 - (e.clientY - rect.top) / rect.height);
    this.setFromPanel({ h: this.hsv.h, s, v }, commit);
  }

  private handleAreaDown(e: PointerEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    this.dragging = true;
    this.area?.focus();
    this.area?.setPointerCapture?.(e.pointerId);
    this.pointAt(e, false);
  }

  private handleAreaMove(e: PointerEvent) {
    if (this.dragging) this.pointAt(e, false);
  }

  private handleAreaUp(e: PointerEvent) {
    if (!this.dragging) return;
    this.dragging = false;
    this.pointAt(e, true);
  }

  private handleAreaKeyDown(e: KeyboardEvent) {
    const step = e.shiftKey ? 0.1 : 0.01;
    const { h, s, v } = this.hsv;
    const moves: Record<string, Hsv> = {
      ArrowLeft: { h, s: clamp01(s - step), v },
      ArrowRight: { h, s: clamp01(s + step), v },
      ArrowUp: { h, s, v: clamp01(v + step) },
      ArrowDown: { h, s, v: clamp01(v - step) },
    };
    const next = moves[e.key];
    if (!next) return;
    e.preventDefault();
    this.setFromPanel(next, true);
  }

  // ---------- Tono y cuentagotas ----------

  private handleHue(e: Event, commit: boolean) {
    const h = Number((e.target as HTMLInputElement).value);
    this.setFromPanel({ ...this.hsv, h }, commit);
  }

  private async pickFromScreen() {
    const Ctor = eyeDropper();
    if (!Ctor) return;
    try {
      const { sRGBHex } = await new Ctor().open();
      const hex = normalizeHex(sRGBHex);
      if (hex) this.setHex(hex);
    } catch {
      // Cancelado con Escape: no cambia nada.
    }
  }

  // ---------- Render ----------

  private renderPanel() {
    const t = this.i18n.t.color;
    const { h, s, v } = this.hsv;
    const current = this.value;
    const swatches = this.swatches.map((c) => normalizeHex(c)).filter((c): c is string => Boolean(c));
    return html`<div
      class="panel"
      popover="manual"
      role="dialog"
      aria-label=${this.label || t.open}
      style="--hue:${Math.round(h)}"
      @keydown=${this.handlePanelKeyDown}
    >
      <div
        class="area"
        role="slider"
        tabindex="0"
        aria-label=${t.area}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${Math.round(s * 100)}
        aria-valuetext=${t.areaValue(Math.round(s * 100), Math.round(v * 100))}
        @pointerdown=${this.handleAreaDown}
        @pointermove=${this.handleAreaMove}
        @pointerup=${this.handleAreaUp}
        @pointercancel=${this.handleAreaUp}
        @keydown=${this.handleAreaKeyDown}
      >
        <span class="thumb" style="left:${s * 100}%;top:${(1 - v) * 100}%;background:${hsvToHex(this.hsv)}"></span>
      </div>
      <div class="row">
        <input
          class="hue"
          type="range"
          min="0"
          max="360"
          step="1"
          aria-label=${t.hue}
          .value=${live(String(Math.round(h)))}
          @input=${(e: Event) => this.handleHue(e, false)}
          @change=${(e: Event) => this.handleHue(e, true)}
        />
        ${eyeDropper()
          ? html`<button type="button" class="tool" aria-label=${t.eyedropper} title=${t.eyedropper} @click=${this.pickFromScreen}>
              <jv-icon name="pipette" size="sm"></jv-icon>
            </button>`
          : nothing}
      </div>
      ${swatches.length
        ? html`<div class="swatches" role="group" aria-label=${t.swatches}>
            ${swatches.map(
              (c) => html`<button
                type="button"
                class="swatch ${prefersLightText(c) ? 'light' : 'dark'}"
                style="background:${c}"
                aria-label=${c}
                title=${c}
                aria-pressed=${c === current ? 'true' : 'false'}
                @click=${() => this.setHex(c)}
              >
                ${c === current ? html`<jv-icon name="check" size="12" stroke-width="3"></jv-icon>` : nothing}
              </button>`
            )}
          </div>`
        : nothing}
    </div>`;
  }

  render() {
    const hasError = Boolean(this.shownError);
    const t = this.i18n.t.color;
    return html`
      <div class="field">
        ${this.renderLabel('hex')}
        <div class="control size-${this.size} ${hasError ? 'has-error' : ''} ${this.isDisabled ? 'disabled' : ''}">
          <button
            type="button"
            class="swatch-btn jv-focus-ring"
            style=${this.value ? `--chosen:linear-gradient(${this.value},${this.value})` : ''}
            aria-label=${t.open}
            aria-haspopup="dialog"
            aria-expanded=${this.open ? 'true' : 'false'}
            ?disabled=${this.isDisabled}
            @click=${this.toggle}
          ></button>
          <input
            id="hex"
            class="hex"
            type="text"
            autocomplete="off"
            spellcheck="false"
            maxlength="7"
            placeholder=${this.placeholder}
            .value=${live(this.draft)}
            ?disabled=${this.isDisabled}
            ?required=${this.required}
            aria-label=${this.hostAriaLabel}
            aria-describedby=${this.describedBy}
            aria-invalid=${hasError ? 'true' : 'false'}
            @input=${this.handleHexInput}
            @change=${this.handleHexChange}
            @keydown=${(e: KeyboardEvent) => {
              // Enter completa lo escrito («f0a» → «#ff00aa»), como al salir del campo.
              if (e.key === 'Enter' && !e.isComposing) this.handleHexChange();
            }}
          />
          ${this.clearable && this.value && !this.isDisabled
            ? html`<button type="button" class="icon-btn" aria-label=${t.clear} @click=${this.clear}>
                <jv-icon name="x" size="sm"></jv-icon>
              </button>`
            : nothing}
        </div>
        ${this.renderMessage()}
      </div>
      ${this.open ? this.renderPanel() : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-color-picker': JvColorPicker;
  }
}
