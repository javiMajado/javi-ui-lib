import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';

@customElement('jv-switch')
export class JvSwitch extends LitElement {
  static formAssociated = true;

  private internals: ElementInternals | null = null;

  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: String }) label = '';
  @property({ type: String }) name = '';
  @property({ type: String, reflect: true }) size: 'sm' | 'md' = 'md';

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      label {
        display: inline-flex;
        align-items: center;
        gap: 0.6rem;
        cursor: pointer;
        user-select: none;
        font-weight: 500;
        font-size: 0.875rem;
      }

      label.disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      input {
        position: absolute;
        opacity: 0;
        width: 0;
        height: 0;
      }

      .track {
        position: relative;
        display: inline-flex;
        align-items: center;
        background: var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-pill, 9999px);
        transition: background-color var(--jv-transition-fast, 140ms ease);
      }

      .track.size-sm {
        width: 36px;
        height: 20px;
      }

      .track.size-md {
        width: 44px;
        height: 24px;
      }

      .thumb {
        position: absolute;
        left: 2px;
        background: #ffffff;
        border-radius: 50%;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.25);
        transition: transform var(--jv-transition-fast, 140ms ease);
      }

      .size-sm .thumb {
        width: 16px;
        height: 16px;
      }

      .size-md .thumb {
        width: 20px;
        height: 20px;
      }

      input:checked + .track {
        background: var(--jv-primary, #4338ca);
      }

      input:checked + .track.size-sm .thumb {
        transform: translateX(16px);
      }

      input:checked + .track.size-md .thumb {
        transform: translateX(20px);
      }

      input:focus-visible + .track {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }
    `,
  ];

  constructor() {
    super();
    if ('attachInternals' in this) {
      this.internals = this.attachInternals();
    }
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has('checked')) {
      this.internals?.setFormValue(this.checked ? 'on' : null);
    }
  }

  private handleChange(e: Event) {
    const target = e.target as HTMLInputElement;
    this.checked = target.checked;
    this.internals?.setFormValue(this.checked ? 'on' : null);
    emitEvent(this, 'jv-change', { checked: this.checked });
  }

  render() {
    return html`
      <label class=${this.disabled ? 'disabled' : ''}>
        <input
          type="checkbox"
          role="switch"
          name=${this.name}
          .checked=${this.checked}
          ?disabled=${this.disabled}
          aria-checked=${this.checked ? 'true' : 'false'}
          @change=${this.handleChange}
        />
        <span class="track size-${this.size}" aria-hidden="true">
          <span class="thumb"></span>
        </span>
        <span>${this.label}<slot></slot></span>
      </label>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-switch': JvSwitch;
  }
}
