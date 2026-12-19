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
  'jv-time-picker',
  'jv-slider',
  'jv-rating',
  'jv-segmented',
  'jv-listbox',
  'jv-otp-input',
  'jv-tree-select',
  'jv-color-picker',
] as const;

export const JV_CHECKBOX_FORM_TAGS = ['jv-checkbox', 'jv-switch'] as const;

export type JvFormControlElement = HTMLElement & {
  /** Numérico en `<jv-number-input>`, `<jv-slider>` y `<jv-rating>` (o null, si está vacío); texto en los demás. */
  value?: string | number | null;
  /** `<jv-select multiple>`, `<jv-segmented multiple>`, `<jv-listbox multiple>`, `<jv-tree-select multiple>` y `<jv-checkbox-group>`; números en `<jv-slider range>`. */
  values?: string[] | number[];
  /** `<jv-file-upload>`. */
  files?: File[];
  multiple?: boolean;
  /** `<jv-slider range>` entrega `values`; `<jv-date-picker range>`, un solo texto. */
  range?: boolean;
  checked?: boolean;
  disabled?: boolean;
};

const usesValues = (el: JvFormControlElement): boolean =>
  el.tagName === 'JV-CHECKBOX-GROUP' || Boolean(el.multiple) || (el.tagName === 'JV-SLIDER' && Boolean(el.range));

const isNumeric = (el: JvFormControlElement): boolean => ['JV-NUMBER-INPUT', 'JV-SLIDER', 'JV-RATING'].includes(el.tagName);

/** Escribe en el control el valor que llega del formulario (para `writeValue`). */
export function writeJvControlValue(el: JvFormControlElement, isBooleanControl: boolean, value: unknown): void {
  if (isBooleanControl) el.checked = Boolean(value);
  else if (el.tagName === 'JV-FILE-UPLOAD') el.files = Array.isArray(value) ? value : [];
  else if (usesValues(el)) el.values = Array.isArray(value) ? value : [];
  else if (isNumeric(el)) el.value = (value as number) ?? null;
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
      onChange(isNumeric(el) ? (value ?? null) : (value ?? ''));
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
