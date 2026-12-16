/**
 * Envío de formularios desde los componentes.
 *
 * El evento `invalid` no distingue entre comprobar (`form.checkValidity()`) y enviar. Para no llenar
 * la pantalla de errores cuando la app solo pregunta si el formulario es válido, los campos muestran
 * su mensaje únicamente mientras hay un envío en curso iniciado por aquí.
 */
let reporting: HTMLElement[] | null = null;

/** Ejecuta `fn` como envío o informe; devuelve los campos que han mostrado su error, en orden. */
export function withReporting(fn: () => void): HTMLElement[] {
  const previous = reporting;
  const collected: HTMLElement[] = [];
  reporting = collected;
  try {
    fn();
  } finally {
    reporting = previous;
  }
  return collected;
}

/** Lo llama cada campo al recibir `invalid`. True si debe pintar el error él mismo. */
export function registerInvalid(control: HTMLElement): boolean {
  if (!reporting) return false;
  reporting.push(control);
  return true;
}

type ValidatableElement = HTMLElement & { willValidate?: boolean; validity?: ValidityState };

function focusFirstInvalid(form: HTMLFormElement, reported: HTMLElement[]): void {
  if (!reported.length) return;
  const first = (Array.from(form.elements) as ValidatableElement[]).find(
    (el) => el.willValidate && el.validity && !el.validity.valid
  );
  // Si el primero es un control nativo, el navegador ya lo ha enfocado.
  if (first === reported[0]) first.focus();
}

/** Valida y envía el formulario como lo haría un botón de envío nativo. */
export function submitForm(form: HTMLFormElement): void {
  focusFirstInvalid(form, withReporting(() => form.requestSubmit()));
}

type SubmitterElement = HTMLElement & { type?: string; disabled?: boolean; loading?: boolean };

const TEXT_FIELDS = 'jv-input, jv-number-input, jv-date-picker, jv-autocomplete, input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=hidden], [type=file], [type=range], [type=color], [type=image])';

/**
 * Envío implícito con Enter, con las reglas del HTML estándar: pulsa el primer botón de envío y,
 * si no hay ninguno, envía solo cuando el formulario tiene un único campo de texto.
 */
export function implicitSubmit(form: HTMLFormElement): void {
  const elements = Array.from(form.elements) as SubmitterElement[];
  const submitter = elements.find(
    (el) => ['BUTTON', 'INPUT', 'JV-BUTTON'].includes(el.tagName) && (el.type === 'submit' || el.type === 'image')
  );
  if (submitter) {
    if (submitter.matches(':disabled') || submitter.disabled || submitter.loading) return;
    focusFirstInvalid(form, withReporting(() => submitter.click()));
    return;
  }
  if (elements.filter((el) => el.matches(TEXT_FIELDS)).length <= 1) submitForm(form);
}
