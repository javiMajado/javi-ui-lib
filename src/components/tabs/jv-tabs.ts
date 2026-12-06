import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';

@customElement('jv-tab')
export class JvTab extends LitElement {
  @property({ type: String, reflect: true }) name = '';
  @property({ type: Boolean, reflect: true }) active = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-block;
      }

      button {
        appearance: none;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        padding: 0.48rem 0.9rem;
        cursor: pointer;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        background: transparent;
        color: var(--jv-ink-muted, #475569);
        transition:
          color var(--jv-transition-fast, 140ms ease),
          background-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      button:hover:not(:disabled) {
        color: var(--jv-ink, #0f172a);
      }

      :host([active]) button {
        background: var(--jv-surface, #ffffff);
        color: var(--jv-primary, #4338ca);
        font-weight: 600;
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `,
  ];

  private onSelect() {
    if (this.disabled) return;
    emitEvent(this, 'jv-tab-click', { name: this.name });
  }

  render() {
    return html`
      <button
        type="button"
        role="tab"
        class="jv-focus-ring"
        aria-selected=${this.active ? 'true' : 'false'}
        ?disabled=${this.disabled}
        @click=${this.onSelect}
      >
        <slot></slot>
      </button>
    `;
  }
}

@customElement('jv-tab-panel')
export class JvTabPanel extends LitElement {
  @property({ type: String, reflect: true }) name = '';
  @property({ type: Boolean, reflect: true }) active = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: none;
      }

      :host([active]) {
        display: block;
      }

      .panel {
        padding: 1.25rem;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        font-size: 0.925rem;
        line-height: 1.55;
      }
    `,
  ];

  render() {
    return html`
      <div class="panel" role="tabpanel">
        <slot></slot>
      </div>
    `;
  }
}

@customElement('jv-tabs')
export class JvTabs extends LitElement {
  @property({ type: String, reflect: true }) value = '';

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .tablist {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        padding: 0.25rem;
        margin-bottom: 0.75rem;
        background: var(--jv-surface-alt, #f1f5f9);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('jv-tab-click', this.handleTabClick as EventListener);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('jv-tab-click', this.handleTabClick as EventListener);
  }

  updated() {
    this.syncTabs();
  }

  private handleTabClick = (e: CustomEvent<{ name: string }>) => {
    e.stopPropagation();
    this.value = e.detail.name;
    this.syncTabs();
    emitEvent(this, 'jv-change', { value: this.value });
  };

  private syncTabs() {
    const tabs = Array.from(this.querySelectorAll('jv-tab'));
    const panels = Array.from(this.querySelectorAll('jv-tab-panel'));

    if (!this.value && tabs.length > 0) {
      const firstEnabled = tabs.find((t) => !t.disabled);
      if (firstEnabled) this.value = firstEnabled.name;
    }

    tabs.forEach((tab) => {
      if (!tab.hasAttribute('slot')) {
        tab.setAttribute('slot', 'tab');
      }
      tab.active = tab.name === this.value;
    });

    panels.forEach((panel) => {
      panel.active = panel.name === this.value;
    });
  }

  render() {
    return html`
      <div>
        <div class="tablist" role="tablist">
          <slot name="tab" @slotchange=${this.syncTabs}></slot>
        </div>
        <div class="panels">
          <slot @slotchange=${this.syncTabs}></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-tabs': JvTabs;
    'jv-tab': JvTab;
    'jv-tab-panel': JvTabPanel;
  }
}
