import { css } from 'lit';

/** Hora en el formato del idioma a partir de minutos: «9:30» o «9:30 AM». */
export function formatTime(minutes: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    numberingSystem: 'latn',
    timeZone: 'UTC',
  }).format(new Date(minutes * 60_000));
}

/** `--event` (color fuerte) y `--event-soft` (fondo) de cada color de evento. */
export const colorStyles = css`
  .color-primary {
    --event: var(--jv-primary, #4338ca);
    --event-soft: var(--jv-primary-soft, #eef2ff);
  }
  .color-secondary {
    --event: var(--jv-secondary, #0f766e);
    --event-soft: var(--jv-secondary-soft, #f0fdfa);
  }
  .color-success {
    --event: var(--jv-success, #15803d);
    --event-soft: var(--jv-success-soft, #f0fdf4);
  }
  .color-warning {
    --event: var(--jv-warning, #b45309);
    --event-soft: var(--jv-warning-soft, #fffbeb);
  }
  .color-danger {
    --event: var(--jv-danger, #dc2626);
    --event-soft: var(--jv-danger-soft, #fef2f2);
  }
  .color-info {
    --event: var(--jv-info, #0369a1);
    --event-soft: var(--jv-info-soft, #f0f9ff);
  }
  .color-neutral {
    --event: var(--jv-ink-subtle, #64748b);
    --event-soft: var(--jv-surface-alt, #f1f5f9);
  }
`;
