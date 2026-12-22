import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { hasContent } from '../../utils/slots.js';
import '../icon/jv-icon.js';
import '../skeleton/jv-skeleton.js';

export type JvCardVariant = 'surface' | 'outline' | 'plain' | 'alt' | 'accent' | 'primary';

/** Elementos que atienden su propio clic dentro de una tarjeta pulsable. */
const OWN_CLICK =
  'a, button, input, select, textarea, label, summary, [contenteditable], jv-button, jv-input, jv-textarea, jv-select, jv-checkbox, jv-switch, jv-radio, jv-dropdown, jv-tab, jv-number-input, jv-date-picker, jv-calendar, jv-autocomplete, jv-file-upload';

/**
 * Tarjeta con imagen, cabecera, cuerpo y pie.
 *
 * - `href`: toda la tarjeta es un enlace. `interactive`: toda la tarjeta es un botón. En ambos casos
 *   emite `jv-card-click` (cancelable: útil para navegar con el router de tu framework).
 * - `selectable`: se marca y desmarca; emite `jv-card-select` con `{ selected }`.
 * - `image`: imagen a todo el ancho o a un lado (`image-position`). Para varias, pon un `jv-carousel` en
 *   el slot `media`.
 * - Cabecera: `icon` o `header-image` (un logo, una foto) junto al título, a la izquierda o a la derecha
 *   (`icon-position`).
 * - Botones de acción abajo: ponlos con `slot="actions"`; se colocan solos en fila (`actions-align`).
 * - Los botones y enlaces de dentro siguen funcionando por su cuenta.
 */

@customElement('jv-card')
export class JvCard extends LitElement {
  @property({ type: String }) title = '';
  @property({ type: String }) subtitle = '';
  /** Icono junto al título. */
  @property({ type: String }) icon = '';
  /** Imagen pequeña junto al título (un logo, una foto), en lugar del icono. */
  @property({ type: String, attribute: 'header-image' }) headerImage = '';
  /** Qué se ve en la imagen de la cabecera. Vacío si solo adorna. */
  @property({ type: String, attribute: 'header-image-alt' }) headerImageAlt = '';
  /** Lado del título en el que va el icono o la imagen de la cabecera. */
  @property({ type: String, reflect: true, attribute: 'icon-position' }) iconPosition: 'start' | 'end' = 'start';
  /** Cómo se colocan los botones del slot `actions`: a la derecha, a la izquierda, repartidos o a todo el ancho. */
  @property({ type: String, reflect: true, attribute: 'actions-align' }) actionsAlign: 'end' | 'start' | 'between' | 'stretch' = 'end';
  /** Dirección de la imagen. */
  @property({ type: String }) image = '';
  /** Qué se ve en la imagen. Vacío si solo adorna. */
  @property({ type: String, attribute: 'image-alt' }) imageAlt = '';
  /** Proporción de la imagen de arriba: `16/9`, `4/3`, `1`… Se recorta lo que sobre. */
  @property({ type: String, attribute: 'image-ratio' }) imageRatio = '16/9';
  /** Arriba, o a un lado ocupando todo el alto. También vale para el slot `media`. */
  @property({ type: String, reflect: true, attribute: 'image-position' }) imagePosition: 'top' | 'start' | 'end' = 'top';
  @property({ type: String, reflect: true }) variant: JvCardVariant = 'surface';
  /** Toda la tarjeta se puede pulsar, también con el teclado. */
  @property({ type: Boolean, reflect: true }) interactive = false;
  /** Convierte la tarjeta en un enlace. */
  @property({ type: String }) href = '';
  @property({ type: String }) target = '';
  /** La tarjeta se puede marcar, como una casilla. */
  @property({ type: Boolean, reflect: true }) selectable = false;
  @property({ type: Boolean, reflect: true }) selected = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Muestra huecos animados en lugar del contenido. */
  @property({ type: Boolean, reflect: true }) loading = false;
  @property({ type: String, reflect: true }) padding: 'none' | 'sm' | 'md' | 'lg' = 'md';

  @state() private hasHeaderSlot = false;
  @state() private hasHeaderActionsSlot = false;
  @state() private hasFooterSlot = false;
  @state() private hasActionsSlot = false;
  @state() private headerImageFailed = false;
  @state() private hasMediaSlot = false;
  @state() private imageFailed = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .card {
        position: relative;
        height: 100%;
        display: flex;
        flex-direction: column;
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
        box-shadow: var(--jv-shadow-md, 0 1px 3px rgba(15, 23, 42, 0.06), 0 4px 12px -2px rgba(15, 23, 42, 0.06));
        overflow: hidden;
        transition:
          transform var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease),
          border-color var(--jv-transition-fast, 140ms ease);
      }

      .variant-surface {
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
      }

      .variant-alt {
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink, #0f172a);
      }

      .variant-accent {
        background: var(--jv-primary-soft, #eef2ff);
        color: var(--jv-ink, #0f172a);
        border-color: var(--jv-border-strong, #cbd5e1);
      }

      .variant-primary {
        background: var(--jv-primary, #4338ca);
        color: var(--jv-on-primary, #ffffff);
        border-color: transparent;
      }

      .variant-outline {
        background: var(--jv-surface, #ffffff);
        color: var(--jv-ink, #0f172a);
        box-shadow: none;
      }

      .variant-plain {
        background: none;
        color: var(--jv-ink, #0f172a);
        border-color: transparent;
        box-shadow: none;
      }

      .clickable {
        cursor: pointer;
      }

      .card:focus-visible,
      .card:has(.action:focus-visible) {
        outline: none;
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .card.selected {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: inset 0 0 0 1px var(--jv-primary, #4338ca);
      }

      .card.selected:focus-visible,
      .card.selected:has(.action:focus-visible) {
        box-shadow:
          inset 0 0 0 1px var(--jv-primary, #4338ca),
          var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .card.disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .clickable:not(.disabled, .selected):hover {
        transform: translateY(-2px);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
        border-color: var(--jv-border-strong, #cbd5e1);
      }

      .media {
        flex-shrink: 0;
        line-height: 0;
      }

      .image {
        display: grid;
        place-items: center;
        overflow: hidden;
        color: var(--jv-ink-subtle, #64748b);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform var(--jv-transition-base, 220ms ease);
      }

      .clickable:not(.disabled):hover .image img {
        transform: scale(1.03);
      }

      @media (prefers-reduced-motion: reduce) {
        .clickable:not(.disabled):hover .image img {
          transform: none;
        }
      }

      /* Imagen a un lado: las filas son cabecera, cuerpo y pie. */
      .side {
        display: grid;
        grid-template-columns: minmax(5rem, 36%) minmax(0, 1fr);
        grid-template-rows: auto 1fr auto auto;
      }
      .side.end {
        grid-template-columns: minmax(0, 1fr) minmax(5rem, 36%);
      }
      .side > * {
        grid-column: 2;
      }
      .side.end > * {
        grid-column: 1;
      }
      .side > .media {
        position: relative;
        grid-column: 1;
        grid-row: 1 / 5;
      }
      .side.end > .media {
        grid-column: 2;
      }
      .side > .card-header {
        grid-row: 1;
      }
      .side > .card-body {
        grid-row: 2;
      }
      .side > .footer-wrap {
        grid-row: 3;
      }
      .side > .actions-wrap {
        grid-row: 4;
      }
      /* La imagen se adapta al alto del texto, no al revés. */
      .side .image,
      .side ::slotted([slot='media']) {
        position: absolute;
        inset: 0;
        height: 100%;
      }

      ::slotted([slot='media']) {
        display: block;
        width: 100%;
        object-fit: cover;
      }

      .card-body {
        flex: 1;
      }

      .card-header {
        padding: 1rem 1.25rem;
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
      }

      .lead {
        flex-shrink: 0;
        margin-top: 1px;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      .variant-primary .lead {
        color: inherit;
      }

      .head-image {
        flex-shrink: 0;
        width: 40px;
        height: 40px;
        border-radius: var(--jv-radius-md, 8px);
        object-fit: cover;
        background: var(--jv-surface-alt, #f1f5f9);
      }

      /* Con imagen, el título se centra con ella; con icono, se alinea a la primera línea. */
      .card-header.has-image {
        align-items: center;
      }

      .card-header.lead-end .lead,
      .card-header.lead-end .head-image {
        order: 1;
      }

      .card-header.lead-end ::slotted([slot='header-actions']),
      .card-header.lead-end .check {
        order: 2;
      }

      .action {
        appearance: none;
        display: inline;
        padding: 0;
        font: inherit;
        letter-spacing: inherit;
        text-align: left;
        text-decoration: none;
        color: inherit;
        background: none;
        border: none;
        outline: none;
        cursor: inherit;
      }

      .check {
        flex-shrink: 0;
        width: 20px;
        height: 20px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--jv-on-primary, #ffffff);
        background: var(--jv-surface, #ffffff);
        border: 1.5px solid var(--jv-border-strong, #cbd5e1);
        border-radius: 50%;
      }

      .selected .check {
        background: var(--jv-primary, #4338ca);
        border-color: var(--jv-primary, #4338ca);
      }

      .card-header > div {
        flex: 1 1 auto;
        min-width: 0;
      }

      ::slotted([slot='header-actions']) {
        flex-shrink: 0;
      }

      .card-title {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        letter-spacing: -0.01em;
        line-height: 1.35;
      }

      .card-subtitle {
        margin: 0.2rem 0 0;
        font-size: 0.8125rem;
        color: var(--jv-ink-muted, #475569);
      }

      .variant-primary .card-subtitle {
        color: rgba(255, 255, 255, 0.82);
      }

      .pad-none {
        padding: 0;
      }
      .pad-sm {
        padding: 0.875rem;
      }
      .pad-md {
        padding: 1.25rem;
      }
      .pad-lg {
        padding: 1.75rem;
      }

      ::slotted([slot='footer']) {
        display: block;
      }

      .actions-wrap {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        padding: 0.875rem 1.25rem;
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      .actions-wrap.align-end {
        justify-content: flex-end;
      }
      .actions-wrap.align-start {
        justify-content: flex-start;
      }
      .actions-wrap.align-between {
        justify-content: space-between;
      }
      .actions-wrap.align-stretch ::slotted(*) {
        flex: 1 1 0;
      }

      .variant-primary .actions-wrap {
        border-top-color: rgba(255, 255, 255, 0.24);
      }

      .footer-wrap {
        padding: 0.875rem 1.25rem;
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        background: var(--jv-surface-alt, #f1f5f9);
        color: var(--jv-ink, #0f172a);
      }
    `,
  ];

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('image')) this.imageFailed = false;
    if (changed.has('headerImage')) this.headerImageFailed = false;
  }

  private get clickable(): boolean {
    return this.interactive || this.selectable || Boolean(this.href);
  }

  /** Clic en cualquier punto de la tarjeta que no tenga su propio control. */
  private handleCardClick(e: MouseEvent) {
    if (!this.clickable || this.disabled || e.defaultPrevented) return;
    for (const node of e.composedPath()) {
      if (node === e.currentTarget) break;
      if (node instanceof Element && (node.matches('.action') || node.matches(OWN_CLICK))) return;
    }
    if (window.getSelection()?.toString()) return; // estaba seleccionando texto
    const link = this.renderRoot.querySelector<HTMLAnchorElement>('a.action');
    if (!link) return this.activate(e);
    // Se repite el clic sobre el enlace real, conservando Ctrl, Mayús… (abrir en otra pestaña).
    const { ctrlKey, metaKey, shiftKey, altKey } = e;
    link.dispatchEvent(new MouseEvent('click', { cancelable: true, ctrlKey, metaKey, shiftKey, altKey }));
  }

  private handleKeyDown(e: KeyboardEvent) {
    // Solo sin título: con él, el enlace o botón de la cabecera ya atiende al teclado.
    if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).click();
  }

  private activate(e: Event) {
    if (this.disabled) {
      e.preventDefault();
      return;
    }
    const click = emitEvent(this, 'jv-card-click', { originalEvent: e }, { cancelable: true });
    if (click.defaultPrevented) {
      e.preventDefault();
      return;
    }
    if (!this.selectable) return;
    this.selected = !this.selected;
    emitEvent(this, 'jv-card-select', { selected: this.selected });
  }

  private renderTitle() {
    if (!this.title || !this.clickable) return this.title;
    if (this.href) {
      return html`<a
        class="action"
        href=${this.disabled ? nothing : this.href}
        target=${this.target || nothing}
        rel=${this.target === '_blank' ? 'noopener' : nothing}
        aria-disabled=${this.disabled ? 'true' : nothing}
        @click=${this.activate}
        >${this.title}</a
      >`;
    }
    return html`<button
      type="button"
      class="action"
      ?disabled=${this.disabled}
      aria-pressed=${this.selectable ? (this.selected ? 'true' : 'false') : nothing}
      @click=${this.activate}
    >${this.title}</button>`;
  }

  render() {
    const showHeader = Boolean(
      this.title ||
        this.subtitle ||
        this.icon ||
        this.headerImage ||
        this.selectable ||
        this.hasHeaderSlot ||
        this.hasHeaderActionsSlot
    );
    // Sin título no hay enlace ni botón en la cabecera: la propia tarjeta recibe el foco.
    const selfAction = this.clickable && !this.title;
    const hasMedia = Boolean(this.image) || this.hasMediaSlot;
    // Si la imagen de la cabecera no carga, queda el icono (si lo hay).
    const showImage = Boolean(this.headerImage) && !this.headerImageFailed;
    const classes = [
      'card',
      `variant-${this.variant}`,
      this.clickable ? 'clickable' : '',
      this.selectable && this.selected ? 'selected' : '',
      this.disabled ? 'disabled' : '',
      hasMedia && this.imagePosition !== 'top' ? `side ${this.imagePosition}` : '',
    ].join(' ');

    return html`
      <article
        class=${classes}
        title=""
        role=${selfAction ? (this.href ? 'link' : 'button') : nothing}
        tabindex=${selfAction && !this.disabled ? '0' : nothing}
        aria-label=${(selfAction && this.getAttribute('aria-label')) || nothing}
        aria-pressed=${selfAction && this.selectable ? (this.selected ? 'true' : 'false') : nothing}
        aria-busy=${this.loading ? 'true' : 'false'}
        @click=${this.handleCardClick}
        @keydown=${selfAction ? this.handleKeyDown : nothing}
      >
        ${selfAction && this.href ? html`<a class="action" hidden href=${this.href} target=${this.target || nothing} @click=${this.activate}></a>` : nothing}
        <div class="media" ?hidden=${!hasMedia}>
          ${this.image
            ? html`<div class="image" style=${this.imagePosition === 'top' ? `aspect-ratio:${this.imageRatio}` : ''}>
                ${this.imageFailed
                  ? html`<jv-icon name="image" size="lg" label=${this.imageAlt || nothing}></jv-icon>`
                  : html`<img src=${this.image} alt=${this.imageAlt} loading="lazy" @error=${() => (this.imageFailed = true)} />`}
              </div>`
            : nothing}
          <slot name="media" @slotchange=${(e: Event) => (this.hasMediaSlot = hasContent(e))}></slot>
        </div>
        <header
          class="card-header ${showImage ? 'has-image' : ''} ${this.iconPosition === 'end' ? 'lead-end' : ''}"
          ?hidden=${!showHeader}
        >
          ${showImage
            ? html`<img class="head-image" src=${this.headerImage} alt=${this.headerImageAlt} @error=${() => (this.headerImageFailed = true)} />`
            : this.icon
              ? html`<jv-icon class="lead" name=${this.icon} size="md"></jv-icon>`
              : nothing}
          <div>
            ${this.title ? html`<h3 class="card-title">${this.renderTitle()}</h3>` : nothing}
            ${this.subtitle ? html`<p class="card-subtitle">${this.subtitle}</p>` : nothing}
            <slot
              name="header"
              @slotchange=${(e: Event) => (this.hasHeaderSlot = hasContent(e))}
            ></slot>
          </div>
          <slot
            name="header-actions"
            @slotchange=${(e: Event) => (this.hasHeaderActionsSlot = hasContent(e))}
          ></slot>
          ${this.selectable
            ? html`<span class="check" aria-hidden="true"
                >${this.selected ? html`<jv-icon name="check" size="12" stroke-width="3"></jv-icon>` : nothing}</span
              >`
            : nothing}
        </header>
        <div class="card-body pad-${this.padding}">
          ${this.loading ? html`<jv-skeleton lines="3"></jv-skeleton>` : nothing}
          <div ?hidden=${this.loading}><slot></slot></div>
        </div>
        <footer class="footer-wrap" ?hidden=${!this.hasFooterSlot}>
          <slot
            name="footer"
            @slotchange=${(e: Event) => (this.hasFooterSlot = hasContent(e))}
          ></slot>
        </footer>
        <div class="actions-wrap align-${this.actionsAlign}" ?hidden=${!this.hasActionsSlot}>
          <slot name="actions" @slotchange=${(e: Event) => (this.hasActionsSlot = hasContent(e))}></slot>
        </div>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-card': JvCard;
  }
}
