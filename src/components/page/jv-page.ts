import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { hasContent } from '../../utils/slots.js';
import { navigate } from '../nav/jv-nav-item.js';
import type { JvBreadcrumbItem } from '../breadcrumb/jv-breadcrumb.js';
import '../breadcrumb/jv-breadcrumb.js';
import '../badge/jv-badge.js';
import '../icon/jv-icon.js';

export interface JvSectionChangeDetail {
  name: string;
  href: string;
}

/**
 * Una herramienta de la página: su pestaña sale de `label` (con `icon` y `badge` opcionales) y su
 * contenido solo se ve cuando está activa. Lo que pongas dentro se apila con la separación de la página;
 * si el contenido es un componente tuyo, envuélvelo en `jv-stack` para tener la misma separación.
 */
@customElement('jv-page-section')
export class JvPageSection extends LitElement {
  /** Identificador: el valor de `value` en la página y lo que llega en `jv-section-change`. */
  @property({ type: String, reflect: true }) name = '';
  @property({ type: String }) label = '';
  @property({ type: String }) icon = '';
  @property() badge: string | number = '';
  /** Ruta de la sección: la pestaña es un enlace de verdad (se abre en otra pestaña, se copia…). */
  @property({ type: String }) href = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** La pone la página. */
  @property({ type: Boolean, reflect: true }) active = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--jv-page-gap, 1.25rem);
      }

      :host(:not([active])) {
        display: none;
      }
    `,
  ];

  protected updated(changed: PropertyValues<JvPageSection>): void {
    // La página repinta sus pestañas si cambia algo que se ve en ellas.
    if ((['name', 'label', 'icon', 'badge', 'href', 'disabled'] as const).some((k) => changed.has(k))) {
      this.dispatchEvent(new Event('jv-page-section-update', { bubbles: true }));
    }
  }

  render() {
    return html`<slot></slot>`;
  }
}

/**
 * Página de la aplicación, siempre con la misma forma: migas de pan o «Volver», título, descripción,
 * acciones a la derecha y, si tiene varias herramientas (`jv-page-section`), pestañas debajo que se
 * quedan pegadas arriba al hacer scroll.
 *
 * Cada sección puede ser una ruta: la página emite `jv-section-change` (cancelable) al pulsar una
 * pestaña; cancélalo, navega con tu router y pasa la sección de la URL en `value`. Si nadie lo cancela,
 * la página cambia de sección por su cuenta.
 *
 *   <jv-page title="Usuarios" description="Accesos y permisos" value="roles">
 *     <jv-page-section name="listado" label="Listado">…</jv-page-section>
 *     <jv-page-section name="roles" label="Roles">…</jv-page-section>
 *   </jv-page>
 */
@customElement('jv-page')
export class JvPage extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ type: String }) title = '';
  @property({ type: String }) description = '';
  /** Ruta de la página. Si se pasa, el título no se puede pulsar: es solo para el lector. */
  @property({ attribute: false }) breadcrumb: JvBreadcrumbItem[] = [];
  /** Enlace «← Volver» encima del título, en lugar de las migas de pan. */
  @property({ type: String, attribute: 'back-href' }) backHref = '';
  @property({ type: String, attribute: 'back-label' }) backLabel = '';
  /** Sección activa. Vacío o desconocido: la primera que no esté deshabilitada. */
  @property({ type: String, reflect: true }) value = '';

  @state() private sections: JvPageSection[] = [];
  @state() private hasActions = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        max-width: var(--jv-page-max-width, none);
        margin-inline: auto;
        color: var(--jv-ink, #0f172a);
      }

      .head {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding-bottom: 1.25rem;
      }

      .back {
        align-self: flex-start;
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--jv-ink-muted, #475569);
        text-decoration: none;
        border-radius: var(--jv-radius-sm, 6px);
      }

      .back:hover {
        color: var(--jv-ink, #0f172a);
      }

      .back:focus-visible,
      .tab:focus-visible {
        outline: 2px solid var(--jv-primary, #4338ca);
        outline-offset: 2px;
      }

      .title-row {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.75rem 1.5rem;
      }

      .titles {
        flex: 1 1 20rem;
        min-width: 0;
      }

      h1 {
        margin: 0;
        font-size: var(--jv-page-title-size, 1.5rem);
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: -0.02em;
      }

      .description {
        margin: 0.35rem 0 0;
        max-width: 70ch;
        font-size: 0.9375rem;
        line-height: 1.5;
        color: var(--jv-ink-muted, #475569);
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
      }

      .actions[hidden] {
        display: none;
      }

      .tabs {
        position: sticky;
        top: calc(-1 * var(--jv-page-top-gap, 0px));
        z-index: 5;
        display: flex;
        gap: 0.25rem;
        margin-bottom: 1.25rem;
        overflow-x: auto;
        scrollbar-width: none;
        background: var(--jv-bg, #f8fafc);
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .tab {
        appearance: none;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.7rem 0.85rem;
        font: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        white-space: nowrap;
        color: var(--jv-ink-muted, #475569);
        text-decoration: none;
        background: none;
        border: 0;
        border-radius: var(--jv-radius-sm, 6px) var(--jv-radius-sm, 6px) 0 0;
        box-shadow: inset 0 -2px 0 transparent;
        cursor: pointer;
        transition:
          color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      .tab:hover {
        color: var(--jv-ink, #0f172a);
        box-shadow: inset 0 -2px 0 var(--jv-border-strong, #cbd5e1);
      }

      .tab[aria-current='page'] {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        font-weight: 600;
        box-shadow: inset 0 -2px 0 var(--jv-primary, #4338ca);
      }

      .tab[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
        box-shadow: none;
      }

      .body {
        display: flex;
        flex-direction: column;
        gap: var(--jv-page-gap, 1.25rem);
      }
    `,
  ];

  constructor() {
    super();
    this.addEventListener('jv-page-section-update', (e) => {
      e.stopPropagation();
      this.requestUpdate();
    });
  }

  /** La sección que se ve. */
  get activeSection(): JvPageSection | undefined {
    const usable = this.sections.filter((s) => !s.disabled);
    return usable.find((s) => s.name === this.value) ?? usable[0];
  }

  private syncSections = () => {
    this.sections = [...this.querySelectorAll<JvPageSection>(':scope > jv-page-section')];
  };

  protected updated(changed: PropertyValues<this>): void {
    const active = this.activeSection;
    for (const s of this.sections) s.active = s === active;
    if (changed.has('value') && changed.get('value') !== undefined) {
      this.renderRoot.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  private choose(e: MouseEvent, section: JvPageSection) {
    if (section.disabled) {
      e.preventDefault();
      return;
    }
    // Ctrl, Mayús o botón central sobre un enlace: el navegador lo abre aparte.
    if (section.href && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0)) return;
    const event = emitEvent<JvSectionChangeDetail>(
      this,
      'jv-section-change',
      { name: section.name, href: section.href },
      { cancelable: true }
    );
    if (event.defaultPrevented) {
      e.preventDefault();
      return;
    }
    if (!section.href) this.value = section.name;
  }

  private renderTab(s: JvPageSection, active: JvPageSection | undefined) {
    const current = s === active ? 'page' : nothing;
    const content = html`${s.icon ? html`<jv-icon name=${s.icon} size="sm"></jv-icon>` : nothing}<span>${s.label || s.name}</span
      >${s.badge !== '' && s.badge !== undefined ? html`<jv-badge size="sm" variant=${s === active ? 'primary' : 'neutral'}>${s.badge}</jv-badge>` : nothing}`;
    return s.href && !s.disabled
      ? html`<a class="tab" href=${s.href} aria-current=${current} @click=${(e: MouseEvent) => this.choose(e, s)}>${content}</a>`
      : html`<button
          type="button"
          class="tab"
          aria-current=${current}
          aria-disabled=${s.disabled ? 'true' : nothing}
          @click=${(e: MouseEvent) => this.choose(e, s)}
        >
          ${content}
        </button>`;
  }

  render() {
    const t = this.i18n.t.nav;
    const active = this.activeSection;
    return html`
      <header class="head">
        ${this.backHref
          ? html`<a class="back" href=${this.backHref} @click=${(e: MouseEvent) => navigate(this, e, { value: this.backHref, href: this.backHref, label: this.backLabel || t.back })}
              ><jv-icon name="arrow-left" size="sm"></jv-icon>${this.backLabel || t.back}</a
            >`
          : this.breadcrumb.length
            ? html`<jv-breadcrumb .items=${this.breadcrumb}></jv-breadcrumb>`
            : nothing}
        <slot name="breadcrumb"></slot>
        <div class="title-row">
          <div class="titles">
            ${this.title ? html`<h1>${this.title}</h1>` : nothing}
            ${this.description ? html`<p class="description">${this.description}</p>` : nothing}
            <slot name="header"></slot>
          </div>
          <div class="actions" ?hidden=${!this.hasActions}>
            <slot name="actions" @slotchange=${(e: Event) => (this.hasActions = hasContent(e))}></slot>
          </div>
        </div>
      </header>
      ${this.sections.length
        ? html`<nav class="tabs" aria-label=${t.sections(this.title)}>${this.sections.map((s) => this.renderTab(s, active))}</nav>`
        : nothing}
      <div class="body"><slot @slotchange=${this.syncSections}></slot></div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-page': JvPage;
    'jv-page-section': JvPageSection;
  }
}
