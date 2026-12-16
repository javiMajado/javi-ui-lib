import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { I18nController } from '../i18n/config.js';
import { registerInvalid, withReporting } from './form-submit.js';

/** Estilos comunes de etiqueta, ayuda y error. */
export const fieldStyles = css`
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .field-label {
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--jv-ink, #0f172a);
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }

  .req {
    color: var(--jv-danger, #dc2626);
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
`;

export interface JvValidityResult {
  flags: ValidityStateFlags;
  message: string;
}

const VALID: JvValidityResult = { flags: {}, message: '' };

/**
 * Base de todos los controles de formulario: valor en el `<form>`, validación, reset,
 * `<fieldset disabled>`, restauración del navegador y mensajes de ayuda o error.
 *
 * Cada control define su valor (`formValue`, `getState`, `setState`) y sus reglas (`computeValidity`).
 * El error automático aparece al intentar enviar o al salir del campo tras modificarlo; la prop
 * `error` siempre tiene prioridad y es solo visual: no bloquea el envío (usa `setCustomValidity`).
 */
export abstract class JvFormControl extends LitElement {
  static formAssociated = true;
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  protected readonly i18n = new I18nController(this);
  protected readonly internals: ElementInternals | null = null;

  @property({ type: String }) label = '';
  /** Se refleja porque el navegador envía el valor con el atributo `name`. */
  @property({ type: String, reflect: true }) name = '';
  @property({ type: String }) hint = '';
  @property({ type: String }) error = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;

  @state() private formDisabled = false;
  @state() private revealed = false;

  private dirty = false;
  private initialState: unknown;
  private customMessage = '';
  private autoMessage = '';

  constructor() {
    super();
    if ('attachInternals' in this) this.internals = this.attachInternals();
    this.addEventListener('invalid', this.handleInvalid);
    this.addEventListener('focusout', this.handleFocusOut);
  }

  // ---------- Lo que define cada control ----------

  /** Valor que se envía con el formulario (null = no se envía). */
  protected abstract formValue(): string | FormData | null;
  /** Estado que se guarda como inicial y se recupera con `form.reset()`. */
  protected abstract getState(): unknown;
  protected abstract setState(value: unknown): void;
  /** Elemento interno que representa al control (ancla del aviso nativo). */
  protected abstract get controlElement(): HTMLElement | null;
  protected abstract computeValidity(): JvValidityResult;

  /** Convierte lo que guarda el navegador (recarga, atrás) en el estado del control. */
  protected parseRestored(state: string | FormData): unknown {
    return state;
  }

  // ---------- API estándar de validación ----------

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  get validity(): ValidityState | undefined {
    this.flush();
    return this.internals?.validity;
  }

  get validationMessage(): string {
    this.flush();
    return this.internals?.validationMessage ?? this.autoMessage;
  }

  get willValidate(): boolean {
    return this.internals?.willValidate ?? false;
  }

  /** Comprueba sin mostrar nada. */
  checkValidity(): boolean {
    this.flush();
    return this.internals?.checkValidity() ?? true;
  }

  /** Comprueba y, si no es válido, muestra el error y enfoca el campo. */
  reportValidity(): boolean {
    this.flush();
    let ok = true;
    withReporting(() => (ok = this.internals?.reportValidity() ?? true));
    if (!ok) this.focus();
    return ok;
  }

  /** Error propio que sí bloquea el envío. Cadena vacía para quitarlo. */
  setCustomValidity(message: string): void {
    this.customMessage = message;
    this.syncForm();
    this.requestUpdate();
  }

  // ---------- Callbacks del navegador ----------

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  formResetCallback(): void {
    this.setState(this.initialState);
    this.dirty = false;
    this.revealed = false;
  }

  formStateRestoreCallback(restored: unknown): void {
    if (typeof restored === 'string' || restored instanceof FormData) this.setState(this.parseRestored(restored));
  }

  // ---------- Ayudas para los controles ----------

  /** Deshabilitado por su propia prop o por un `<fieldset disabled>`. */
  protected get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  /** Error visible: el de la app o, si toca, el de la validación. */
  protected get shownError(): string {
    return this.error || (this.revealed ? this.autoMessage : '');
  }

  protected get describedBy(): string | typeof nothing {
    return this.shownError || this.hint ? 'message' : nothing;
  }

  /** `aria-label` puesto en el propio componente, cuando no hay etiqueta visible. */
  protected get hostAriaLabel(): string | typeof nothing {
    return (!this.label && this.getAttribute('aria-label')) || nothing;
  }

  /** Llamar tras cada cambio hecho por el usuario. */
  protected userChanged(): void {
    this.dirty = true;
    this.syncForm();
  }

  protected renderLabel(forId: string) {
    return this.label
      ? html`<label id="label" class="field-label" for=${forId}
          >${this.label}${this.renderRequiredMark()}</label
        >`
      : nothing;
  }

  protected renderRequiredMark() {
    return this.required ? html`<span class="req" aria-hidden="true">*</span>` : nothing;
  }

  protected renderMessage() {
    const error = this.shownError;
    if (error) return html`<span id="message" class="error-msg" role="alert">${error}</span>`;
    return this.hint ? html`<span id="message" class="hint">${this.hint}</span>` : nothing;
  }

  // ---------- Ciclo de vida ----------

  protected willUpdate(_changed: PropertyValues): void {
    if (!this.hasUpdated) this.initialState = this.getState();
  }

  protected updated(_changed: PropertyValues): void {
    this.syncForm();
  }

  private flush() {
    if (this.hasUpdated && this.isUpdatePending) this.performUpdate();
  }

  private syncForm() {
    this.internals?.setFormValue(this.formValue());
    if (!this.hasUpdated) return;

    const { flags, message } = this.isDisabled
      ? VALID
      : this.customMessage
        ? { flags: { customError: true }, message: this.customMessage }
        : this.computeValidity();
    const anchor = this.controlElement;
    if (message && anchor) this.internals?.setValidity(flags, message, anchor);
    else this.internals?.setValidity({});

    if (message !== this.autoMessage) {
      this.autoMessage = message;
      if (this.revealed) this.requestUpdate();
    }
  }

  private handleInvalid = (e: Event) => {
    if (e.target !== this || !registerInvalid(this)) return;
    e.preventDefault(); // el mensaje se pinta bajo el campo, en vez del globo del navegador
    this.revealed = true;
  };

  private handleFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (this.dirty && !(next && (next === this || this.contains(next)))) this.revealed = true;
  };
}

/** Copia la validez de un `<input>` o `<textarea>` nativo interno. */
export function nativeValidity(
  el: HTMLInputElement | HTMLTextAreaElement | null,
  requiredMessage: string
): JvValidityResult {
  const v = el?.validity;
  if (!el || !v || v.valid) return VALID;
  if (v.valueMissing) return { flags: { valueMissing: true }, message: requiredMessage };
  return {
    flags: {
      badInput: v.badInput,
      patternMismatch: v.patternMismatch,
      rangeOverflow: v.rangeOverflow,
      rangeUnderflow: v.rangeUnderflow,
      stepMismatch: v.stepMismatch,
      tooLong: v.tooLong,
      tooShort: v.tooShort,
      typeMismatch: v.typeMismatch,
    },
    message: el.validationMessage || requiredMessage,
  };
}

/** Validez de los controles que solo entienden `required`. */
export function requiredValidity(missing: boolean, message: string): JvValidityResult {
  return missing ? { flags: { valueMissing: true }, message } : VALID;
}
