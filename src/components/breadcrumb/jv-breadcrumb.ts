import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import '../icon/jv-icon.js';
import { navigate } from '../nav/jv-nav-item.js';

export interface JvBreadcrumbItem {
  label: string;
  /** Sin `href` es un botón que solo emite `jv-navigate`. */
  href?: string;
  value?: string;
  icon?: string;
}

/**
 * Ruta de navegación. El último elemento es la página actual y no se puede pulsar.
 *
 *   <jv-breadcrumb items='[{"label":"Inicio","href":"/"},{"label":"Clientes"}]'></jv-breadcrumb>
 *
 * Al pulsar emite `jv-navigate`, cancelable para usar el router de la app.
 */
@customElement('jv-breadcrumb')
export class JvBreadcrumb extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ type: Array }) items: JvBreadcrumbItem[] = [];
  /** Con más elementos, los del medio se agrupan en «…» (mínimo 3; 0 = nunca). */
  @property({ type: Number }) max = 0;

  @state() private expanded = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }

      ol {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem;
        margin: 0;
        padding: 0;
        list-style: none;
        font-size: 0.8125rem;
      }

      li {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        min-width: 0;
        color: var(--jv-ink-muted, #475569);
      }

      .sep {
        flex-shrink: 0;
        color: var(--jv-ink-subtle, #64748b);
      }

      .step {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        min-width: 0;
        padding: 0.15rem 0.35rem;
        font: inherit;
        color: inherit;
        text-decoration: none;
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
      }

      a.step,
      button.step {
        cursor: pointer;
      }

      a.step:hover,
      button.step:hover {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .current {
        font-weight: 600;
        color: var(--jv-ink, #0f172a);
      }

      .text {
        max-width: 16rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ];

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('items')) this.expanded = false;
  }

  private async expand() {
    this.expanded = true;
    await this.updateComplete;
    // El botón «…» desaparece: el foco pasa al primer elemento que ocultaba.
    this.renderRoot.querySelectorAll<HTMLElement>('.step')[1]?.focus();
  }

  private renderStep(item: JvBreadcrumbItem, last: boolean) {
    const content = html`${item.icon ? html`<jv-icon name=${item.icon} size="14"></jv-icon>` : nothing}<span class="text"
        >${item.label}</span
      >`;
    if (last) return html`<span class="step current" aria-current="page">${content}</span>`;
    const href = item.href ?? '';
    const click = (e: MouseEvent) => navigate(this, e, { value: item.value || href, href, label: item.label });
    return href
      ? html`<a class="step jv-focus-ring" href=${href} @click=${click}>${content}</a>`
      : html`<button type="button" class="step jv-focus-ring" @click=${click}>${content}</button>`;
  }

  render() {
    const t = this.i18n.t.nav;
    const items = this.items ?? [];
    const max = Math.max(3, this.max);
    const collapse = this.max > 0 && !this.expanded && items.length > max;
    // Se ven el primero, «…» y los últimos.
    const tail = items.length - (max - 2);
    return html`<nav aria-label=${this.getAttribute('aria-label') || t.breadcrumb}>
      <ol>
        ${items.map((item, i) => {
          if (collapse && i > 1 && i < tail) return nothing;
          return html`<li>
            ${i ? html`<jv-icon class="sep" name="chevron-right" size="14"></jv-icon>` : nothing}
            ${collapse && i === 1
              ? html`<button type="button" class="step jv-focus-ring" aria-label=${t.more} @click=${this.expand}>…</button>`
              : this.renderStep(item, i === items.length - 1)}
          </li>`;
        })}
      </ol>
    </nav>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-breadcrumb': JvBreadcrumb;
  }
}
