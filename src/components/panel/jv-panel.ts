import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { booleanAttribute } from '../../utils/converters.js';
import { emitEvent } from '../../utils/events.js';
import { hasContent } from '../../utils/slots.js';
import '../icon/jv-icon.js';

export type JvPanelVariant = 'surface' | 'alt' | 'plain';

/**
 * Sección de página con cabecera, acciones y, si quieres, plegable.
 *
 *   <jv-panel title="Datos fiscales" icon="building" collapsible>
 *     <jv-button slot="actions" size="sm">Editar</jv-button>
 *     …
 *   </jv-panel>
 *
 * A diferencia de `jv-accordion`, cada panel es independiente y admite botones en la cabecera.
 */
@customElement('jv-panel')
export class JvPanel extends LitElement {
  @property({ type: String }) title = '';
  @property({ type: String }) subtitle = '';
  /** Icono junto al título. */
  @property({ type: String }) icon = '';
  /** `plain`: sin fondo ni borde, para separar secciones dentro de otra superficie. */
  @property({ type: String, reflect: true }) variant: JvPanelVariant = 'surface';
  @property({ type: String, reflect: true }) padding: 'none' | 'sm' | 'md' | 'lg' = 'md';
  /** La cabecera pliega y despliega el contenido. */
  @property({ type: Boolean, reflect: true }) collapsible = false;
  /** Desplegado. Solo se aplica con `collapsible`. */
  @property({ converter: booleanAttribute, reflect: true }) open = true;

  @state() private hasActions = false;
  @state() private hasFooter = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .panel {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
      }

      .variant-alt {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .variant-plain {
        background: none;
        border-color: transparent;
        border-radius: 0;
      }

      .header {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-height: 52px;
        padding: 0.5rem 1.25rem;
      }

      .heading {
        flex: 1;
        min-width: 0;
        margin: 0;
        font: inherit;
      }

      .toggle,
      .static {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        text-align: left;
        color: inherit;
      }

      .toggle {
        appearance: none;
        padding: 0.25rem;
        margin: -0.25rem;
        font: inherit;
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .lead {
        flex-shrink: 0;
        color: var(--jv-ink-muted, #475569);
      }

      .chevron {
        flex-shrink: 0;
        color: var(--jv-ink-muted, #475569);
        transform: rotate(-90deg);
        transition: transform var(--jv-transition-base, 200ms ease);
      }

      .open .chevron {
        transform: none;
      }

      .text {
        min-width: 0;
      }

      .title {
        display: block;
        font-size: 0.9375rem;
        font-weight: 600;
        letter-spacing: -0.01em;
        line-height: 1.35;
      }

      .subtitle {
        display: block;
        margin-top: 0.1rem;
        font-size: 0.8125rem;
        font-weight: 400;
        color: var(--jv-ink-muted, #475569);
      }

      .actions {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .collapse {
        display: grid;
        grid-template-columns: minmax(0, 1fr); /* el contenido ancho (gráficos, tablas) puede encoger */
        grid-template-rows: 0fr;
        visibility: hidden;
        transition:
          grid-template-rows var(--jv-transition-base, 200ms ease),
          visibility 0s linear 200ms;
      }

      .open .collapse {
        grid-template-rows: 1fr;
        visibility: visible;
        transition: grid-template-rows var(--jv-transition-base, 200ms ease);
      }

      .clip {
        min-height: 0;
        overflow: hidden;
      }

      /* Sin plegado no se recorta nada del contenido (sombras, foco…). */
      .panel:not(.collapsible) .clip {
        overflow: visible;
      }

      .with-header .body {
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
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

      .variant-plain .header {
        padding-inline: 0;
      }
      .variant-plain .body,
      .variant-plain .footer {
        padding-inline: 0;
      }

      .footer {
        padding: 0.875rem 1.25rem;
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      @media (prefers-reduced-motion: reduce) {
        .collapse,
        .open .collapse,
        .chevron {
          transition: none;
        }
      }
    `,
  ];

  toggle(): void {
    if (!this.collapsible) return;
    this.open = !this.open;
    emitEvent(this, 'jv-toggle', { open: this.open });
  }

  private renderHeading() {
    const content = html`
      ${this.collapsible ? html`<jv-icon class="chevron" name="chevron-down" size="sm"></jv-icon>` : nothing}
      ${this.icon ? html`<jv-icon class="lead" name=${this.icon} size="md"></jv-icon>` : nothing}
      <span class="text">
        <span class="title" id="title">${this.title}</span>
        ${this.subtitle ? html`<span class="subtitle">${this.subtitle}</span>` : nothing}
      </span>
    `;
    return this.collapsible
      ? html`<button
          type="button"
          class="toggle jv-focus-ring"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls="content"
          @click=${this.toggle}
        >${content}</button>`
      : html`<span class="static">${content}</span>`;
  }

  render() {
    const showHeader = Boolean(this.title || this.subtitle || this.collapsible || this.hasActions);
    const open = this.open || !this.collapsible;
    return html`
      <section
        class="panel variant-${this.variant} ${this.collapsible ? 'collapsible' : ''} ${open ? 'open' : ''} ${showHeader
          ? 'with-header'
          : ''}"
        title=""
        aria-labelledby=${this.title ? 'title' : nothing}
      >
        <header class="header" ?hidden=${!showHeader}>
          <h3 class="heading">${this.renderHeading()}</h3>
          <div class="actions" ?hidden=${!this.hasActions}>
            <slot name="actions" @slotchange=${(e: Event) => (this.hasActions = hasContent(e))}></slot>
          </div>
        </header>
        <div class="collapse" id="content">
          <div class="clip">
            <div class="body pad-${this.padding}"><slot></slot></div>
            <footer class="footer" ?hidden=${!this.hasFooter}>
              <slot name="footer" @slotchange=${(e: Event) => (this.hasFooter = hasContent(e))}></slot>
            </footer>
          </div>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-panel': JvPanel;
  }
}
