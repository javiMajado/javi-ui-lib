import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { formatMoment, formatRelative } from '../../utils/relative-time.js';
import { hasContent } from '../../utils/slots.js';
import '../icon/jv-icon.js';

export type JvTimelineTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

/**
 * Una entrada de `jv-timeline`. El contenido es el detalle, y el slot `marker` cambia el punto por otra
 * cosa, como un `jv-avatar` de tamaño `sm`.
 */
@customElement('jv-timeline-item')
export class JvTimelineItem extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ type: String }) title = '';
  /**
   * Fecha ISO (`2026-12-17T10:30`), que se lee como «hace 2 horas» y se actualiza sola. Otro texto
   * («Fase 1») se muestra tal cual.
   */
  @property({ type: String }) date = '';
  @property({ type: String }) icon = '';
  @property({ type: String, reflect: true }) tone: JvTimelineTone = 'neutral';

  @state() private hasMarker = false;
  private clock?: ReturnType<typeof setInterval>;

  static styles = [
    baseStyles,
    css`
      :host {
        --tone: var(--jv-ink-muted, #475569);
        --tone-soft: var(--jv-surface-alt, #f1f5f9);
        position: relative;
        display: grid;
        grid-template-columns: 2rem minmax(0, 1fr);
        column-gap: 0.75rem;
        padding-bottom: 1.25rem;
      }

      :host(:last-child) {
        padding-bottom: 0;
      }

      :host([tone='primary']) {
        --tone: var(--jv-primary-text, var(--jv-primary, #4338ca));
        --tone-soft: var(--jv-primary-soft, #eef2ff);
      }
      :host([tone='success']) {
        --tone: var(--jv-success, #15803d);
        --tone-soft: var(--jv-success-soft, #f0fdf4);
      }
      :host([tone='warning']) {
        --tone: var(--jv-warning, #b45309);
        --tone-soft: var(--jv-warning-soft, #fffbeb);
      }
      :host([tone='danger']) {
        --tone: var(--jv-danger, #dc2626);
        --tone-soft: var(--jv-danger-soft, #fef2f2);
      }
      :host([tone='info']) {
        --tone: var(--jv-info, #0369a1);
        --tone-soft: var(--jv-info-soft, #f0f9ff);
      }

      /* La línea llega hasta la entrada siguiente. */
      :host(:not(:last-child))::before {
        content: '';
        position: absolute;
        top: 2.25rem;
        bottom: -0.0625rem;
        left: calc(1rem - 1px);
        width: 2px;
        background: var(--jv-border-color, #e2e8f0);
        border-radius: 2px;
      }

      .marker {
        width: 2rem;
        height: 2rem;
        display: grid;
        place-items: center;
      }

      .icon {
        width: 2rem;
        height: 2rem;
        display: grid;
        place-items: center;
        color: var(--tone);
        background: var(--tone-soft);
        border-radius: 50%;
      }

      .dot {
        width: 0.75rem;
        height: 0.75rem;
        background: var(--tone);
        border: 2px solid var(--jv-surface, #ffffff);
        border-radius: 50%;
        box-shadow: 0 0 0 2px var(--tone);
      }

      .text {
        min-width: 0;
        padding-top: 0.3125rem;
      }

      .head {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.125rem 0.75rem;
      }

      .title {
        font-size: 0.9rem;
        font-weight: 600;
        overflow-wrap: anywhere;
      }

      time {
        font-size: 0.78rem;
        color: var(--jv-ink-muted, #475569);
      }

      .content {
        margin-top: 0.125rem;
        font-size: 0.875rem;
        line-height: 1.5;
        color: var(--jv-ink-muted, #475569);
        overflow-wrap: anywhere;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', 'listitem');
    this.clock = setInterval(() => this.requestUpdate(), 60_000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.clock);
  }

  render() {
    const { locale } = this.i18n;
    const full = formatMoment(this.date, locale);
    return html`
      <div class="marker">
        <slot name="marker" @slotchange=${(e: Event) => (this.hasMarker = hasContent(e))}></slot>
        ${this.hasMarker
          ? nothing
          : this.icon
            ? html`<span class="icon"><jv-icon name=${this.icon} size="sm"></jv-icon></span>`
            : html`<span class="dot"></span>`}
      </div>
      <div class="text" title="">
        <div class="head">
          <span class="title">${this.title}</span>
          ${this.date
            ? html`<time datetime=${full === this.date ? nothing : this.date} title=${full === this.date ? '' : full}
                >${formatRelative(this.date, locale)}</time
              >`
            : nothing}
        </div>
        <div class="content"><slot></slot></div>
      </div>
    `;
  }
}

/**
 * Historial de actividad o hitos, en vertical y en el orden en que se escriben:
 *
 *   <jv-timeline>
 *     <jv-timeline-item title="Factura enviada" date="2026-12-17T10:30" icon="mail"></jv-timeline-item>
 *     <jv-timeline-item title="Factura creada" date="2026-12-16">Por Ana Ruiz</jv-timeline-item>
 *   </jv-timeline>
 *
 * Es para leer lo que ha pasado; para un proceso que el usuario va completando, usa `jv-stepper`.
 */
@customElement('jv-timeline')
export class JvTimeline extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    :host([hidden]) {
      display: none;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', 'list');
  }

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-timeline': JvTimeline;
    'jv-timeline-item': JvTimelineItem;
  }
}
