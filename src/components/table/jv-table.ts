import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { emitEvent } from '../../utils/events.js';

export interface JvTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
}

@customElement('jv-table')
export class JvTable extends LitElement {
  @property({ type: Array }) columns: JvTableColumn[] = [];
  @property({ type: Array }) data: Array<Record<string, unknown>> = [];
  @property({ type: Boolean, reflect: true }) striped = true;
  @property({ type: Boolean, reflect: true }) hoverable = true;
  @property({ type: Boolean, reflect: true }) compact = false;
  @property({ type: String, attribute: 'empty-text' }) emptyText = 'No hay registros disponibles.';

  @state() private sortKey = '';
  @state() private sortDir: 'asc' | 'desc' = 'asc';

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .table-wrap {
        width: 100%;
        overflow-x: auto;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.875rem;
      }

      thead th {
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink-muted, #475569);
        font-weight: 600;
        text-transform: uppercase;
        font-size: 0.75rem;
        letter-spacing: 0.05em;
        padding: 0.75rem 1rem;
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        white-space: nowrap;
      }

      .sort-icon {
        opacity: 0.45;
        transition: opacity var(--jv-transition-fast, 140ms ease);
      }

      .sort-btn:hover .sort-icon,
      .sort-icon.active {
        opacity: 1;
        color: var(--jv-primary, #4338ca);
      }

      tbody td {
        padding: 0.75rem 1rem;
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        color: var(--jv-ink, #0f172a);
      }

      tbody tr:last-child td {
        border-bottom: none;
      }

      :host([compact]) thead th,
      :host([compact]) tbody td {
        padding: 0.5rem 0.75rem;
      }

      :host([striped]) tbody tr:nth-child(even) {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      :host([hoverable]) tbody tr:hover {
        background: var(--jv-primary-soft, #eef2ff);
        cursor: pointer;
      }

      .sort-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: inherit;
        font: inherit;
        text-transform: inherit;
        letter-spacing: inherit;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0;
      }

      .empty {
        text-align: center;
        padding: 2rem 1rem;
        font-weight: 500;
        color: var(--jv-ink-muted, #475569);
      }
    `,
  ];

  private toggleSort(col: JvTableColumn) {
    if (!col.sortable) return;
    if (this.sortKey === col.key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = col.key;
      this.sortDir = 'asc';
    }
    emitEvent(this, 'jv-sort', { key: this.sortKey, direction: this.sortDir });
  }

  private getSortedRows(): Array<Record<string, unknown>> {
    if (!this.sortKey) return this.data;
    const key = this.sortKey;
    const dir = this.sortDir === 'asc' ? 1 : -1;
    return [...this.data].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (av === bv) return 0;
      if (av == null) return -1 * dir;
      if (bv == null) return 1 * dir;
      return String(av).localeCompare(String(bv), undefined, { numeric: true }) * dir;
    });
  }

  render() {
    const rows = this.getSortedRows();
    return html`
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              ${this.columns.map(
                (col) => html`
                  <th
                    style="text-align: ${col.align ?? 'left'}"
                    aria-sort=${col.sortable
                      ? this.sortKey === col.key
                        ? this.sortDir === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                      : nothing}
                  >
                    ${col.sortable
                      ? html`<button type="button" class="sort-btn" @click=${() => this.toggleSort(col)}>
                          <span>${col.label}</span>
                          <jv-icon
                            class="sort-icon ${this.sortKey === col.key ? 'active' : ''}"
                            name=${this.sortKey === col.key
                              ? this.sortDir === 'asc'
                                ? 'arrow-up'
                                : 'arrow-down'
                              : 'arrow-up-down'}
                            size="14"
                          ></jv-icon>
                        </button>`
                      : col.label}
                  </th>
                `
              )}
            </tr>
          </thead>
          <tbody>
            ${rows.length === 0
              ? html`<tr>
                  <td class="empty" colspan=${Math.max(this.columns.length, 1)}>${this.emptyText}</td>
                </tr>`
              : rows.map(
                  (row, index) => html`
                    <tr @click=${() => emitEvent(this, 'jv-row-click', { row, index })}>
                      ${this.columns.map(
                        (col) => html`
                          <td style="text-align: ${col.align ?? 'left'}">
                            ${row[col.key] ?? nothing}
                          </td>
                        `
                      )}
                    </tr>
                  `
                )}
          </tbody>
        </table>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-table': JvTable;
  }
}
