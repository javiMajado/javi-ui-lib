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
] as const;

export const JV_CHECKBOX_FORM_TAGS = ['jv-checkbox', 'jv-switch'] as const;

export type JvFormControlElement = HTMLElement & {
  value?: string;
  checked?: boolean;
  disabled?: boolean;
};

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
    const detail = (ev as CustomEvent<{ value?: string; checked?: boolean }>).detail;
    if (isBooleanControl) {
      onChange(Boolean(detail?.checked ?? el.checked));
    } else {
      onChange(detail?.value ?? el.value ?? '');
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
