import type { ComplexAttributeConverter } from 'lit';

/**
 * Para propiedades booleanas que valen `true` por defecto: permite apagarlas desde HTML con
 * `close-on-backdrop="false"` (con el conversor normal, cualquier valor del atributo es `true`).
 */
export const booleanAttribute: ComplexAttributeConverter<boolean> = {
  fromAttribute: (value) => value !== null && value !== 'false',
  toAttribute: (value) => (value ? '' : null),
};
