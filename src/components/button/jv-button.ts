import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { submitForm } from '../../utils/form-submit.js';

export type JvButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'outline'
  | 'ghost'
  | 'danger';

export type JvButtonSize = 'sm' | 'md' | 'lg';

@customElement('jv-button')
export class JvButton extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static formAssociated = true;

  private internals: ElementInternals | null = null;

  @property({ type: String, reflect: true }) variant: JvButtonVariant = 'primary';
  @property({ type: String, reflect: true }) size: JvButtonSize = 'md';
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) loading = false;
  @property({ type: Boolean, reflect: true, attribute: 'full-width' }) fullWidth = false;
  @property({ type: Boolean, reflect: true }) pill = false;
  @property({ type: String }) type: 'button' | 'submit' | 'reset' = 'button';
  // ARIA puesto en el componente: se pasa al botón real, que es el que anuncian los lectores.
  @property({ type: String, attribute: 'aria-label' }) ariaLabel: string | null = null;
  @property({ type: String, attribute: 'aria-haspopup' }) ariaHasPopup: string | null = null;
  @property({ type: String, attribute: 'aria-expanded' }) ariaExpanded: string | null = null;

  /** Dentro de un `<fieldset disabled>`. */
  @state() private formDisabled = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      :host([full-width]) {
        display: block;
        width: 100%;
      }

      button {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        width: 100%;
        font-family: inherit;
        font-weight: 600;
        letter-spacing: -0.005em;
        line-height: 1;
        cursor: pointer;
        user-select: none;
        border: var(--jv-border-width, 1px) solid transparent;
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        transition:
          background-color var(--jv-transition-fast, 140ms ease),
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease),
          transform var(--jv-transition-fast, 140ms ease);
      }

      /* Sizes */
      button.size-sm {
        font-size: 0.8125rem;
        padding: 0.45rem 0.75rem;
        min-height: 32px;
      }

      button.size-md {
        font-size: 0.875rem;
        padding: 0.575rem 1rem;
        min-height: 38px;
      }

      button.size-lg {
        font-size: 0.95rem;
        padding: 0.75rem 1.375rem;
        min-height: 44px;
      }

      button.pill {
        border-radius: var(--jv-radius-pill, 9999px);
      }

      /* Variants */
      button.variant-primary {
        background: var(--jv-primary, #4338ca);
        color: var(--jv-on-primary, #ffffff);
      }
      button.variant-primary:hover:not(:disabled) {
        background: var(--jv-primary-hover, #3730a3);
      }

      button.variant-secondary {
        background: var(--jv-secondary, #0f766e);
        color: var(--jv-on-secondary, #ffffff);
      }
      button.variant-secondary:hover:not(:disabled) {
        background: var(--jv-secondary-hover, #115e59);
      }

      button.variant-accent {
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        border-color: var(--jv-border-color, #e2e8f0);
      }
      button.variant-accent:hover:not(:disabled) {
        filter: brightness(0.97);
      }

      button.variant-neutral {
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        border-color: var(--jv-border-strong, #cbd5e1);
      }
      button.variant-neutral:hover:not(:disabled) {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      button.variant-outline {
        background: transparent;
        color: var(--jv-ink, #0f172a);
        border-color: var(--jv-border-strong, #cbd5e1);
        box-shadow: none;
      }
      button.variant-outline:hover:not(:disabled) {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      button.variant-ghost {
        background: transparent;
        color: var(--jv-ink-muted, #475569);
        border-color: transparent;
        box-shadow: none;
      }
      button.variant-ghost:hover:not(:disabled) {
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink, #0f172a);
      }

      button.variant-danger {
        background: var(--jv-danger, #dc2626);
        color: var(--jv-on-danger, #ffffff);
      }
      button.variant-danger:hover:not(:disabled) {
        filter: brightness(0.92);
      }

      button:active:not(:disabled) {
        transform: scale(0.985);
      }

      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        box-shadow: none;
      }

      .spinner {
        width: 1em;
        height: 1em;
        border: 2px solid currentColor;
        border-right-color: transparent;
        border-radius: 50%;
        animation: jv-spin 0.65s linear infinite;
        flex-shrink: 0;
      }

      @keyframes jv-spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ];

  constructor() {
    super();
    if ('attachInternals' in this) {
      this.internals = this.attachInternals();
    }
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  /** Pulsa el botón desde código, igual que un clic del usuario. */
  click(): void {
    this.renderRoot.querySelector('button')?.click();
  }

  private handleClick(e: MouseEvent) {
    if (this.disabled || this.formDisabled || this.loading) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (this.type === 'submit') {
      const form = this.internals?.form ?? this.closest('form');
      if (form) submitForm(form);
    } else if (this.type === 'reset') {
      const form = this.internals?.form ?? this.closest('form');
      form?.reset();
    }

    emitEvent(this, 'jv-click', { originalEvent: e });
  }

  render() {
    const classes = [
      'jv-focus-ring',
      `variant-${this.variant}`,
      `size-${this.size}`,
      this.pill ? 'pill' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return html`
      <button
        type="button"
        part="button"
        class=${classes}
        ?disabled=${this.disabled || this.formDisabled || this.loading}
        aria-label=${this.ariaLabel ?? nothing}
        aria-haspopup=${(this.ariaHasPopup ?? nothing) as 'menu'}
        aria-expanded=${(this.ariaExpanded ?? nothing) as 'true'}
        aria-busy=${this.loading ? 'true' : 'false'}
        @click=${this.handleClick}
      >
        ${this.loading
          ? html`<span class="spinner" aria-hidden="true"></span>`
          : html`<slot name="prefix"></slot>`}
        <slot></slot>
        <slot name="suffix"></slot>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-button': JvButton;
  }
}
