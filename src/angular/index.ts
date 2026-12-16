/**
 * Helpers de integración para aplicaciones Angular.
 * Los Web Components <jv-*> funcionan con CUSTOM_ELEMENTS_SCHEMA en Angular.
 * Consulta README.md para copiar la directiva ControlValueAccessor para Reactive Forms.
 */

export const JV_VALUE_FORM_TAGS = [
  'jv-input',
  'jv-textarea',
  'jv-select',
  'jv-radio-group',
  'jv-number-input',
  'jv-date-picker',
  'jv-autocomplete',
  'jv-checkbox-group',
  'jv-file-upload',
] as const;

export const JV_CHECKBOX_FORM_TAGS = ['jv-checkbox', 'jv-switch'] as const;

export type JvFormControlElement = HTMLElement & {
  /** Numérico (o null) en `<jv-number-input>`; texto en los demás. */
  value?: string | number | null;
  /** `<jv-select multiple>` y `<jv-checkbox-group>`. */
  values?: string[];
  /** `<jv-file-upload>`. */
  files?: File[];
  multiple?: boolean;
  checked?: boolean;
  disabled?: boolean;
};

const usesValues = (el: JvFormControlElement): boolean => el.tagName === 'JV-CHECKBOX-GROUP' || Boolean(el.multiple);

/** Escribe en el control el valor que llega del formulario (para `writeValue`). */
export function writeJvControlValue(el: JvFormControlElement, isBooleanControl: boolean, value: unknown): void {
  if (isBooleanControl) el.checked = Boolean(value);
  else if (el.tagName === 'JV-FILE-UPLOAD') el.files = Array.isArray(value) ? value : [];
  else if (usesValues(el)) el.values = Array.isArray(value) ? value : [];
  else if (el.tagName === 'JV-NUMBER-INPUT') el.value = (value as number) ?? null;
  else el.value = (value as string) ?? '';
}

/**
 * Conecta un elemento <jv-*> con callbacks estándar tipo Angular ControlValueAccessor.
 */
export function bindJvControlValueAccessor(
  el: JvFormControlElement,
  isBooleanControl: boolean,
  onChange: (val: unknown) => void,
  onTouched: () => void
): () => void {
  const handleInputOrChange = (ev: Event) => {
    const detail = (ev as CustomEvent<Pick<JvFormControlElement, 'value' | 'values' | 'files' | 'checked'>>).detail;
    if (isBooleanControl) {
      onChange(Boolean(detail?.checked ?? el.checked));
    } else if (el.tagName === 'JV-FILE-UPLOAD') {
      onChange(detail?.files ?? el.files ?? []);
    } else if (usesValues(el)) {
      onChange(detail?.values ?? el.values ?? []);
    } else {
      const value = detail && 'value' in detail ? detail.value : el.value;
      onChange(el.tagName === 'JV-NUMBER-INPUT' ? (value ?? null) : (value ?? ''));
    }
  };

  const handleBlur = () => onTouched();

  el.addEventListener('jv-input', handleInputOrChange);
  el.addEventListener('jv-change', handleInputOrChange);
  el.addEventListener('focusout', handleBlur);

  return () => {
    el.removeEventListener('jv-input', handleInputOrChange);
    el.removeEventListener('jv-change', handleInputOrChange);
    el.removeEventListener('focusout', handleBlur);
  };
}
