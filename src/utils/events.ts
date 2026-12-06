/**
 * Emite un CustomEvent tipado que atraviesa Shadow DOM (composed) y burbujea (bubbles),
 * facilitando la escucha tanto en Angular `(jv-change)="..."` como en JS nativo o React.
 */
export function emitEvent<T = unknown>(
  host: HTMLElement,
  name: string,
  detail?: T,
  options: Omit<CustomEventInit<T>, 'detail'> = {}
): CustomEvent<T> {
  const event = new CustomEvent<T>(name, {
    bubbles: true,
    composed: true,
    cancelable: false,
    ...options,
    detail,
  });
  host.dispatchEvent(event);
  return event;
}
