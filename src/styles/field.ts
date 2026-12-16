import { css } from 'lit';

/** Caja de los campos de texto (jv-input, jv-number-input, jv-date-picker, jv-autocomplete). */
export const controlStyles = css`
  .control {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--jv-surface, #ffffff);
    border: var(--jv-border-width, 1px) solid var(--jv-border-strong, #cbd5e1);
    border-radius: var(--jv-radius-md, 8px);
    box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
    transition:
      border-color var(--jv-transition-fast, 140ms ease),
      box-shadow var(--jv-transition-fast, 140ms ease);
  }

  .control.size-sm {
    min-height: 34px;
    padding: 0 0.625rem;
    font-size: 0.8125rem;
  }

  .control.size-md {
    min-height: 40px;
    padding: 0 0.75rem;
    font-size: 0.875rem;
  }

  .control.size-lg {
    min-height: 46px;
    padding: 0 0.875rem;
    font-size: 0.95rem;
  }

  .control:focus-within:not(.disabled) {
    border-color: var(--jv-primary, #4338ca);
    box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
  }

  .control.has-error {
    border-color: var(--jv-danger, #dc2626);
  }

  .control.disabled {
    opacity: 0.6;
    background: var(--jv-surface-alt, #f1f5f9);
    cursor: not-allowed;
  }

  input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    color: var(--jv-ink, #0f172a);
    font-family: inherit;
    font-size: inherit;
    font-weight: 400;
    outline: none;
    padding: 0.4rem 0;
  }

  input::placeholder {
    color: var(--jv-ink-subtle, #64748b);
  }

  input:disabled {
    cursor: not-allowed;
  }

  .icon-btn {
    appearance: none;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    color: var(--jv-ink-muted, #475569);
    background: none;
    border: none;
    border-radius: var(--jv-radius-sm, 6px);
    cursor: pointer;
  }

  .icon-btn:hover:not(:disabled) {
    color: var(--jv-ink, #0f172a);
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .icon-btn:disabled {
    cursor: not-allowed;
  }
`;

/** Menú flotante y lista de opciones (jv-select, jv-autocomplete, jv-date-picker). */
export const menuStyles = css`
  .menu {
    position: fixed;
    inset: auto;
    margin: 0;
    z-index: var(--jv-z-dropdown, 1000);
    background: var(--jv-surface, #ffffff);
    border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
    border-radius: var(--jv-radius-md, 8px);
    box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
    color: var(--jv-ink, #0f172a);
  }

  .list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0.25rem;
  }

  .group-title {
    padding: 0.5rem 0.7rem 0.25rem;
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--jv-ink-muted, #475569);
  }

  .notice {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.875rem;
    font-size: 0.85rem;
    color: var(--jv-ink-muted, #475569);
  }

  .option {
    padding: 0.5rem 0.7rem;
    color: var(--jv-ink, #0f172a);
    font-size: 0.875rem;
    font-weight: 500;
    border-radius: var(--jv-radius-sm, 6px);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .option jv-icon {
    flex-shrink: 0;
  }

  .option .body {
    flex: 1;
    min-width: 0;
  }

  .option .desc {
    display: block;
    margin-top: 0.1rem;
    font-size: 0.78rem;
    font-weight: 400;
    color: var(--jv-ink-muted, #475569);
  }

  .option:hover:not([aria-disabled='true']),
  .option.active {
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .option.selected {
    background: var(--jv-primary-soft, #eef2ff);
    color: var(--jv-primary-text, var(--jv-primary, #4338ca));
    font-weight: 600;
  }

  .option[aria-disabled='true'] {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;
