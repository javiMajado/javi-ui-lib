import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { menuStyles } from '../../styles/field.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { nextEnabled } from '../../utils/list-navigation.js';
import { OverlayController } from '../../utils/overlay.js';
import { normalizeText } from '../table/table-pipeline.js';
import '../icon/jv-icon.js';
import '../spinner/jv-spinner.js';

export interface JvCommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  /** Título bajo el que se agrupa. */
  group?: string;
  /** Atajo que se muestra a la derecha, como «Ctrl+N». Solo informa: no lo activa. */
  shortcut?: string;
  /** Otras palabras con las que encontrarlo. */
  keywords?: string[];
  disabled?: boolean;
  /** Lo que necesite tu aplicación, como la ruta a la que ir. */
  data?: unknown;
}

/** Los que contienen todas las palabras, con los mejores primero. Sin texto, todos en su orden. */
export function filterCommands(items: readonly JvCommandItem[], query: string): JvCommandItem[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [...items];
  const score = (item: JvCommandItem): number => {
    const label = normalizeText(item.label);
    const rest = normalizeText([item.description, item.group, ...(item.keywords ?? [])].filter(Boolean).join(' '));
    let total = 0;
    for (const w of words) {
      if (label.startsWith(w)) total += 4;
      else if (label.includes(` ${w}`)) total += 3;
      else if (label.includes(w)) total += 2;
      else if (rest.includes(w)) total += 1;
      else return 0;
    }
    return total;
  };
  return items
    .map((item) => ({ item, points: score(item) }))
    .filter((r) => r.points > 0)
    .sort((a, b) => b.points - a.points)
    .map((r) => r.item);
}

/**
 * Buscador de pantallas y acciones que se abre con Ctrl+K (⌘K en Mac).
 *
 * Pon uno en la raíz de la aplicación y actúa al recibir `jv-select`, que llega con el elemento
 * elegido. Con `remote` no filtra: emite `jv-search` al escribir y tú cambias `items`.
 *
 * Para elegir un valor en un formulario, usa `jv-select` o `jv-autocomplete`.
 */
@customElement('jv-command')
export class JvCommand extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ attribute: false }) items: JvCommandItem[] = [];
  @property({ type: String }) placeholder = '';
  /** Letra que lo abre junto con Ctrl o ⌘. Vacía, ninguna. */
  @property({ type: String }) hotkey = 'k';
  /** Busca el servidor. */
  @property({ type: Boolean }) remote = false;
  @property({ type: Boolean }) loading = false;

  @state() private term = '';
  @state() private active = 0;

  @query('input') private inputEl!: HTMLInputElement | null;

  private readonly overlay = new OverlayController(this, {
    panel: () => this.renderRoot.querySelector<HTMLElement>('.panel'),
    onEscape: () => this.hide(),
    initialFocus: () => this.inputEl,
  });

  static styles = [
    baseStyles,
    menuStyles,
    css`
      :host {
        display: contents;
      }

      .backdrop {
        position: fixed;
        inset: 0;
        z-index: var(--jv-z-modal, 1200);
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: min(14vh, 8rem) 1rem 1rem;
        background: var(--jv-backdrop, rgba(15, 23, 42, 0.45));
        backdrop-filter: blur(4px);
      }

      .panel {
        width: 100%;
        max-width: 38rem;
        max-height: min(28rem, 72vh);
        display: flex;
        flex-direction: column;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
        overflow: hidden;
        animation: jv-command-in 140ms ease-out;
      }

      .search {
        flex: none;
        display: flex;
        align-items: center;
        gap: 0.625rem;
        padding: 0 1rem;
        color: var(--jv-ink-muted, #475569);
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      input {
        flex: 1;
        min-width: 0;
        height: 3.25rem;
        font: inherit;
        font-size: 1rem;
        color: var(--jv-ink, #0f172a);
        background: none;
        border: none;
        outline: none;
      }

      input::placeholder {
        color: var(--jv-ink-subtle, #64748b);
      }

      .list {
        padding: 0.375rem;
      }

      .option > jv-icon {
        color: var(--jv-ink-muted, #475569);
      }

      .option.active > jv-icon {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      kbd {
        flex: none;
        padding: 0.0625rem 0.375rem;
        font: inherit;
        font-size: 0.72rem;
        font-weight: 500;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface-alt, #f1f5f9);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: 4px;
      }

      @keyframes jv-command-in {
        from {
          opacity: 0;
          transform: translateY(-6px);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .panel {
          animation: none;
        }
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('keydown', this.handleHotkey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.handleHotkey);
  }

  public show(): void {
    this.open = true;
  }

  public hide(): void {
    if (!this.open) return;
    this.open = false;
    emitEvent(this, 'jv-close');
  }

  private handleHotkey = (e: KeyboardEvent) => {
    if (!this.hotkey || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    if (e.key.toLowerCase() !== this.hotkey.toLowerCase()) return;
    e.preventDefault();
    if (this.open) this.hide();
    else this.show();
  };

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open') && this.open) this.term = '';
    if (changed.has('open') || changed.has('items')) this.active = this.firstEnabled();
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has('open')) {
      if (this.open) {
        this.overlay.open();
        if (this.remote) emitEvent(this, 'jv-search', { query: '' });
      } else {
        this.overlay.close();
      }
    }
    this.renderRoot.querySelector<HTMLElement>('.option.active')?.scrollIntoView?.({ block: 'nearest' });
  }

  /** Resultados en el orden en que se pintan, con cada grupo seguido. */
  private get results(): JvCommandItem[] {
    const found = this.remote ? this.items : filterCommands(this.items, this.term);
    const groups = [...new Set(found.map((i) => i.group ?? ''))];
    return groups.flatMap((g) => found.filter((i) => (i.group ?? '') === g));
  }

  private firstEnabled(): number {
    return this.results.findIndex((i) => !i.disabled);
  }

  private handleInput(e: Event) {
    this.term = (e.target as HTMLInputElement).value;
    this.active = this.firstEnabled();
    if (this.remote) emitEvent(this, 'jv-search', { query: this.term });
  }

  private handleKeyDown(e: KeyboardEvent) {
    const results = this.results;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key] as 1 | -1 | undefined;
    if (step) {
      e.preventDefault();
      this.active = nextEnabled(results.map((i) => Boolean(i.disabled)), this.active, step);
    } else if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      if (results[this.active]) this.choose(results[this.active]);
    }
  }

  private choose(item: JvCommandItem) {
    if (item.disabled) return;
    this.hide();
    emitEvent(this, 'jv-select', { item });
  }

  private renderResults() {
    const results = this.results;
    const t = this.i18n.t;
    if (!results.length) {
      return html`<div class="notice" role="status">
        ${this.loading ? html`<jv-spinner size="sm"></jv-spinner>${t.common.loading}` : t.select.noResults}
      </div>`;
    }
    const groups = [...new Set(results.map((i) => i.group ?? ''))];
    return html`<div class="list" id="list" role="listbox" aria-label=${t.command.label}>
      ${groups.map(
        (group, g) => html`<div role="group" aria-labelledby=${group ? `group-${g}` : nothing}>
          ${group ? html`<div class="group-title" id="group-${g}">${group}</div>` : nothing}
          ${results.map((item, i) =>
            (item.group ?? '') !== group
              ? nothing
              : html`<div
                  id="option-${i}"
                  role="option"
                  class="option ${i === this.active ? 'active' : ''}"
                  aria-selected=${i === this.active ? 'true' : 'false'}
                  aria-disabled=${item.disabled ? 'true' : nothing}
                  @click=${() => this.choose(item)}
                  @pointermove=${() => {
                    if (!item.disabled) this.active = i;
                  }}
                >
                  ${item.icon ? html`<jv-icon name=${item.icon} size="sm"></jv-icon>` : nothing}
                  <span class="body"
                    >${item.label}${item.description ? html`<span class="desc">${item.description}</span>` : nothing}</span
                  >
                  ${item.shortcut ? html`<kbd>${item.shortcut}</kbd>` : nothing}
                </div>`
          )}
        </div>`
      )}
    </div>`;
  }

  render() {
    if (!this.open) return nothing;
    const t = this.i18n.t.command;
    return html`<div
      class="backdrop"
      @click=${(e: Event) => {
        if (e.target === e.currentTarget) this.hide();
      }}
    >
      <div class="panel" role="dialog" aria-modal="true" aria-label=${t.label} tabindex="-1">
        <div class="search">
          <jv-icon name="search" size="sm"></jv-icon>
          <input
            type="text"
            role="combobox"
            autocomplete="off"
            spellcheck="false"
            aria-label=${this.placeholder || t.placeholder}
            aria-expanded="true"
            aria-controls="list"
            aria-autocomplete="list"
            aria-activedescendant=${this.results[this.active] ? `option-${this.active}` : nothing}
            placeholder=${this.placeholder || t.placeholder}
            .value=${this.term}
            @input=${this.handleInput}
            @keydown=${this.handleKeyDown}
          />
          ${this.loading ? html`<jv-spinner size="sm"></jv-spinner>` : html`<kbd>Esc</kbd>`}
        </div>
        ${this.renderResults()}
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-command': JvCommand;
  }
}
