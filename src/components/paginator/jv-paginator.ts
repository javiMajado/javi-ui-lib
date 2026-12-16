import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { clampPage, pageCount, pageWindow } from '../table/table-pipeline.js';
import '../icon/jv-icon.js';
import '../select/jv-select.js';
import { I18nController } from '../../i18n/config.js';

export interface JvPageChangeDetail {
  page: number;
  pageSize: number;
}

/**
 * <jv-paginator total="230" page="1" page-size="10"></jv-paginator>
 *
 * Independiente de la tabla: sirve para cualquier listado. Las páginas empiezan en 1.
 */
@customElement('jv-paginator')
export class JvPaginator extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: Number }) total = 0;
  @property({ type: Number, reflect: true }) page = 1;
  @property({ type: Number, attribute: 'page-size' }) pageSize = 10;
  /** Opciones del selector de tamaño. Vacío para ocultarlo. */
  @property({ type: Array, attribute: 'page-size-options' }) pageSizeOptions: number[] = [10, 25, 50];
  /** Oculta el texto "1–10 de 230". */
  @property({ type: Boolean, attribute: 'hide-summary' }) hideSummary = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }

      nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem 1rem;
        font-size: 0.85rem;
        color: var(--jv-ink-muted, #475569);
      }

      .summary {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      .summary strong {
        color: var(--jv-ink, #0f172a);
        font-weight: 600;
      }

      .pages {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        list-style: none;
        margin: 0;
        padding: 0;
      }

      button {
        appearance: none;
        min-width: 2.25rem;
        height: 2.25rem;
        padding: 0 0.5rem;
        border-radius: var(--jv-radius-md, 8px);
        border: var(--jv-border-width, 1px) solid transparent;
        background: transparent;
        color: var(--jv-ink, #0f172a);
        font: inherit;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        display: inline-grid;
        place-items: center;
        cursor: pointer;
        transition:
          background-color var(--jv-transition-fast, 140ms ease),
          border-color var(--jv-transition-fast, 140ms ease);
      }

      button:hover:not(:disabled) {
        background: var(--jv-surface-hover, #f1f5f9);
      }

      button:disabled {
        color: var(--jv-ink-subtle, #94a3b8);
        cursor: default;
      }

      button[aria-current='page'] {
        background: var(--jv-primary, #4338ca);
        color: var(--jv-on-primary, #ffffff);
      }

      .dots {
        min-width: 1.5rem;
        text-align: center;
      }

      .size {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        white-space: nowrap;
      }

      .size jv-select {
        width: 5.5rem;
      }

      @container (max-width: 560px) {
        .num:not([aria-current='page']),
        .dots,
        .size {
          display: none;
        }
        nav {
          justify-content: center;
        }
      }
    `,
  ];

  get pageCount(): number {
    return pageCount(this.total, this.pageSize);
  }

  goTo(page: number): void {
    const next = clampPage(page, this.total, this.pageSize);
    if (next === this.page) return;
    this.page = next;
    emitEvent<JvPageChangeDetail>(this, 'jv-page', { page: next, pageSize: this.pageSize });
  }

  private changeSize(e: CustomEvent<{ value: string }>) {
    const size = Number(e.detail.value);
    if (!size || size === this.pageSize) return;
    // Mantener visible el primer registro de la página actual.
    const firstIndex = (this.page - 1) * this.pageSize;
    this.pageSize = size;
    this.page = clampPage(Math.floor(firstIndex / size) + 1, this.total, size);
    emitEvent<JvPageChangeDetail>(this, 'jv-page', { page: this.page, pageSize: size });
  }

  render() {
    const count = this.pageCount;
    const page = clampPage(this.page, this.total, this.pageSize);
    const from = this.total === 0 ? 0 : (page - 1) * this.pageSize + 1;
    const to = Math.min(page * this.pageSize, this.total);
    const t = this.i18n.t.paginator;
    const fmt = (n: number) => n.toLocaleString(this.i18n.locale);
    // Lista vacía = sin selector. Si el tamaño actual no está entre las opciones, se añade.
    const options =
      this.pageSizeOptions.length === 0 || this.pageSizeOptions.includes(this.pageSize)
        ? this.pageSizeOptions
        : [...this.pageSizeOptions, this.pageSize].sort((a, b) => a - b);

    return html`
      <nav aria-label=${t.label}>
        ${this.hideSummary
          ? nothing
          : html`<span class="summary" aria-live="polite"
              ><strong>${fmt(from)}–${fmt(to)}</strong> ${t.of} ${fmt(this.total)}</span
            >`}
        <ul class="pages">
          <li>
            <button class="jv-focus-ring" aria-label=${t.first} ?disabled=${page <= 1} @click=${() => this.goTo(1)}>
              <jv-icon name="chevrons-left" size="sm"></jv-icon>
            </button>
          </li>
          <li>
            <button class="jv-focus-ring" aria-label=${t.previous} ?disabled=${page <= 1} @click=${() => this.goTo(page - 1)}>
              <jv-icon name="chevron-left" size="sm"></jv-icon>
            </button>
          </li>
          ${pageWindow(page, count).map((p) =>
            p === '…'
              ? html`<li class="dots" aria-hidden="true">…</li>`
              : html`<li>
                  <button
                    class="num jv-focus-ring"
                    aria-label=${t.page(p)}
                    aria-current=${p === page ? 'page' : nothing}
                    @click=${() => this.goTo(p)}
                  >
                    ${p}
                  </button>
                </li>`
          )}
          <li>
            <button class="jv-focus-ring" aria-label=${t.next} ?disabled=${page >= count} @click=${() => this.goTo(page + 1)}>
              <jv-icon name="chevron-right" size="sm"></jv-icon>
            </button>
          </li>
          <li>
            <button class="jv-focus-ring" aria-label=${t.last} ?disabled=${page >= count} @click=${() => this.goTo(count)}>
              <jv-icon name="chevrons-right" size="sm"></jv-icon>
            </button>
          </li>
        </ul>
        ${options.length
          ? html`<label class="size">
              ${t.rows}
              <jv-select
                aria-label=${t.rows}
                .options=${options.map((o) => ({ label: String(o), value: String(o) }))}
                .value=${String(this.pageSize)}
                @jv-change=${this.changeSize}
              ></jv-select>
            </label>`
          : nothing}
      </nav>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-paginator': JvPaginator;
  }
}
