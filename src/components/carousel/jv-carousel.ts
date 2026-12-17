import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import '../icon/jv-icon.js';

/** A partir de aquí, en vez de un punto por posición se escribe «3 de 12». */
const MAX_DOTS = 8;

/**
 * Carrusel de imágenes, tarjetas o cualquier otro contenido. Cada hijo es una diapositiva:
 *
 *   <jv-carousel ratio="16/9" label="Fotos del local">
 *     <img src="1.jpg" alt="Entrada" />
 *     <img src="2.jpg" alt="Terraza" />
 *   </jv-carousel>
 *
 * Con `per-view` se ven varias a la vez; si no caben con `min-width`, se ven menos. Se pasa con el
 * dedo, con las flechas (también las del teclado) o con los puntos.
 *
 * Con `autoplay` avanza solo. Se para al poner el ratón o el foco encima, con su botón de pausa y si
 * el usuario ha pedido menos movimiento en su sistema.
 */
/** Una imagen o un vídeo, suelto o dentro de un enlace sin texto. */
function isMedia(el: Element): boolean {
  if (el.matches('img, picture, video')) return true;
  return el.matches('a') && !el.textContent?.trim() && Boolean(el.querySelector('img, video'));
}

@customElement('jv-carousel')
export class JvCarousel extends LitElement {
  private readonly i18n = new I18nController(this);

  /** Primera diapositiva visible, empezando en 0. */
  @property({ type: Number }) index = 0;
  /** Diapositivas a la vez, como máximo. */
  @property({ type: Number, attribute: 'per-view' }) perView = 1;
  /** Ancho mínimo de cada una, en píxeles, cuando se ven varias. */
  @property({ type: Number, attribute: 'min-width' }) minWidth = 220;
  /** Separación en píxeles. */
  @property({ type: Number }) gap = 16;
  /** Proporción de cada diapositiva (`16/9`, `1`…). Vacío: la altura del contenido. */
  @property({ type: String }) ratio = '';
  /** De la última pasa a la primera. */
  @property({ type: Boolean, reflect: true }) loop = false;
  /** Segundos entre una y otra (0 = no avanza solo). */
  @property({ type: Number }) autoplay = 0;
  /** Flechas y puntos: `overlay` encima, `outside` debajo. `auto`: encima si todo son imágenes y, si no, debajo. */
  @property({ type: String, reflect: true }) controls: 'auto' | 'overlay' | 'outside' | 'none' = 'auto';
  /** Qué contiene, para lectores de pantalla. */
  @property({ type: String }) label = '';

  @state() private count = 0;
  /** Todo son imágenes o vídeos: los controles no tapan texto. */
  @state() private onlyMedia = false;
  @state() private visible = 1;
  @state() private paused = false;
  /** Con el ratón o el foco encima. */
  @state() private held = false;

  @query('.viewport') private viewport!: HTMLElement;

  private timer?: ReturnType<typeof setInterval>;
  private settle?: ReturnType<typeof setTimeout>;
  private resizes?: ResizeObserver;
  /** Se está moviendo por código: el scroll intermedio no cambia `index`. */
  private moving = false;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-width: 0;
        line-height: 1.5;
      }

      .carousel {
        position: relative;
        height: 100%;
        display: flex;
        flex-direction: column;
        border-radius: inherit;
      }

      .viewport {
        flex: 1;
        min-height: 0;
        display: flex;
        gap: var(--gap);
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scroll-snap-type: x mandatory;
        scrollbar-width: none;
        border-radius: inherit;
        outline: none;
      }

      .viewport::-webkit-scrollbar {
        display: none;
      }

      .viewport:focus-visible {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      ::slotted(*) {
        flex: 0 0 calc((100% - var(--gap) * (var(--visible) - 1)) / var(--visible));
        box-sizing: border-box;
        min-width: 0;
        aspect-ratio: var(--ratio);
        scroll-snap-align: start;
      }

      ::slotted(img),
      ::slotted(picture),
      ::slotted(video) {
        display: block;
        width: 100%;
        object-fit: cover;
      }

      .arrow,
      .pause {
        appearance: none;
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        padding: 0;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: 50%;
        cursor: pointer;
        transition: background var(--jv-transition-fast, 140ms ease);
      }

      .arrow:hover:not(:disabled),
      .pause:hover {
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .arrow:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      button:focus-visible {
        outline: none;
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .bar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
      }

      .below {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        margin-top: 0.75rem;
      }

      .dots {
        display: flex;
        align-items: center;
      }

      /* El punto es pequeño, pero se pulsa en todo su cuadro. */
      .dot {
        appearance: none;
        display: grid;
        place-items: center;
        width: 24px;
        height: 24px;
        padding: 0;
        background: none;
        border: none;
        border-radius: 50%;
        cursor: pointer;
      }

      .dot::before {
        content: '';
        width: 8px;
        height: 8px;
        background: var(--jv-border-strong, #cbd5e1);
        border-radius: 4px;
        transition: width var(--jv-transition-fast, 140ms ease);
      }

      .dot[aria-current]::before {
        width: 18px;
        background: var(--jv-primary, #4338ca);
      }

      .position {
        font-size: 0.8125rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--jv-ink-muted, #475569);
      }

      /* ---------- Sobre el contenido ---------- */

      .overlay .arrow {
        position: absolute;
        top: calc(50% - 18px);
        border-color: transparent;
        box-shadow: var(--jv-shadow-md, 0 1px 3px rgba(15, 23, 42, 0.06), 0 4px 12px -2px rgba(15, 23, 42, 0.06));
      }
      .overlay .arrow:disabled {
        display: none;
      }
      .overlay .previous {
        left: 0.625rem;
      }
      .overlay .next {
        right: 0.625rem;
      }

      /* Colores fijos: van sobre una foto, no sobre el tema. */
      .overlay .bar {
        position: absolute;
        left: 50%;
        bottom: 0.625rem;
        gap: 0.125rem;
        padding: 0 0.25rem;
        background: rgba(15, 23, 42, 0.55);
        border-radius: var(--jv-radius-pill, 9999px);
        transform: translateX(-50%);
      }
      .overlay .dot::before {
        background: rgba(255, 255, 255, 0.6);
      }
      .overlay .dot[aria-current]::before {
        background: #ffffff;
      }
      .overlay .position {
        padding: 0.125rem 0.5rem;
        color: #ffffff;
      }
      .overlay .pause {
        width: 24px;
        height: 24px;
        color: #ffffff;
        background: none;
        border: none;
      }

      @media (prefers-reduced-motion: reduce) {
        .dot::before {
          transition: none;
        }
      }
    `,
  ];

  // ---------- Ciclo de vida ----------

  connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver === 'function') {
      this.resizes = new ResizeObserver(() => this.measure());
      this.resizes.observe(this);
    }
    this.schedule();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizes?.disconnect();
    clearInterval(this.timer);
    clearTimeout(this.settle);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated) this.sync();
    if (changed.has('perView') || changed.has('minWidth') || changed.has('gap')) this.measure();
    if (this.count && this.index !== this.clamp(this.index)) this.index = this.clamp(this.index);
  }

  protected updated(changed: PropertyValues): void {
    if (changed.has('index') || changed.has('visible') || changed.has('count')) {
      // Al redimensionar o al empezar se coloca sin animación.
      this.reveal(changed.has('index') && changed.get('index') !== undefined && !changed.has('visible'));
    }
    if (['autoplay', 'paused', 'held', 'count', 'visible'].some((k) => changed.has(k))) this.schedule();
  }

  private sync = () => {
    this.count = this.children.length;
    this.onlyMedia = [...this.children].every(isMedia);
  };

  private measure() {
    const width = this.clientWidth;
    const most = Math.max(1, Math.floor(this.perView) || 1);
    const fit = width ? Math.floor((width + this.gap) / (this.minWidth + this.gap)) : most;
    this.visible = Math.min(most, Math.max(1, fit));
  }

  // ---------- Movimiento ----------

  private get last(): number {
    return Math.max(0, this.count - this.visible);
  }

  private clamp(i: number): number {
    return Math.min(this.last, Math.max(0, Math.round(i) || 0));
  }

  /** Va a una diapositiva, empezando en 0. */
  public goTo(index: number): void {
    this.moveTo(this.clamp(index));
  }

  public next(): void {
    this.step(1);
  }

  public previous(): void {
    this.step(-1);
  }

  /** Avanza lo que se ve: con tres a la vista, de tres en tres. */
  private step(direction: 1 | -1) {
    if (this.loop && direction > 0 && this.index >= this.last) return this.moveTo(0);
    if (this.loop && direction < 0 && this.index <= 0) return this.moveTo(this.last);
    this.goTo(this.index + direction * this.visible);
  }

  private moveTo(index: number) {
    if (index === this.index) return;
    this.index = index;
    emitEvent(this, 'jv-change', { index });
  }

  /** Distancia entre el comienzo de una diapositiva y el de la siguiente. */
  private get stride(): number {
    return (this.viewport.clientWidth + this.gap) / this.visible;
  }

  private get calm(): boolean {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private reveal(smooth: boolean) {
    const left = this.index * this.stride;
    if (Math.abs(this.viewport.scrollLeft - left) < 2) return;
    this.moving = true;
    this.viewport.scrollTo?.({ left, behavior: smooth && !this.calm ? 'smooth' : 'instant' });
    this.waitForStop();
  }

  private waitForStop() {
    clearTimeout(this.settle);
    this.settle = setTimeout(() => {
      const index = this.clamp(this.viewport.scrollLeft / this.stride);
      const ours = this.moving;
      this.moving = false;
      if (!ours) this.moveTo(index);
    }, 120);
  }

  private handleKeyDown(e: KeyboardEvent) {
    // Solo con el foco en el carrusel, no en lo que haya dentro.
    if (e.target !== e.currentTarget) return;
    const go = {
      ArrowRight: () => this.next(),
      ArrowLeft: () => this.previous(),
      Home: () => this.goTo(0),
      End: () => this.goTo(this.last),
    }[e.key];
    if (!go) return;
    e.preventDefault();
    go();
  }

  private schedule() {
    clearInterval(this.timer);
    if (!(this.autoplay > 0) || this.paused || this.held || !this.last || this.calm) return;
    this.timer = setInterval(() => {
      if (!document.hidden) this.moveTo(this.index >= this.last ? 0 : this.clamp(this.index + this.visible));
    }, this.autoplay * 1000);
  }

  // ---------- Render ----------

  private renderArrow(direction: 1 | -1) {
    const t = this.i18n.t.carousel;
    const end = !this.loop && (direction > 0 ? this.index >= this.last : this.index <= 0);
    return html`<button
      type="button"
      class="arrow ${direction > 0 ? 'next' : 'previous'}"
      aria-label=${direction > 0 ? t.next : t.previous}
      ?disabled=${end}
      @click=${() => this.step(direction)}
    ><jv-icon name=${direction > 0 ? 'chevron-right' : 'chevron-left'} size="md"></jv-icon></button>`;
  }

  private renderBar() {
    const t = this.i18n.t.carousel;
    const stops = this.last + 1;
    return html`<div class="bar">
      ${stops > MAX_DOTS
        ? html`<span class="position">${this.index + 1} / ${this.count}</span>`
        : html`<div class="dots">
            ${Array.from(
              { length: stops },
              (_, i) => html`<button
                type="button"
                class="dot"
                aria-label=${t.goTo(i + 1)}
                aria-current=${i === this.index ? 'true' : nothing}
                @click=${() => this.goTo(i)}
              ></button>`
            )}
          </div>`}
      ${this.autoplay > 0 && !this.calm
        ? html`<button
            type="button"
            class="pause"
            aria-label=${this.paused ? t.play : t.pause}
            @click=${() => (this.paused = !this.paused)}
          ><jv-icon name=${this.paused ? 'play' : 'pause'} size="sm"></jv-icon></button>`
        : nothing}
    </div>`;
  }

  render() {
    const t = this.i18n.t.carousel;
    const outside = this.controls === 'outside' || (this.controls === 'auto' && !this.onlyMedia);
    const shown = this.controls !== 'none' && this.last > 0;
    const style = `--gap:${this.gap}px;--visible:${this.visible};--ratio:${this.ratio || 'auto'}`;
    return html`<div
      class="carousel ${outside ? 'outside' : 'overlay'}"
      style=${style}
      role="group"
      aria-roledescription=${t.label}
      aria-label=${this.label || t.label}
      @mouseenter=${() => (this.held = true)}
      @mouseleave=${() => (this.held = false)}
      @focusin=${() => (this.held = true)}
      @focusout=${() => (this.held = false)}
    >
      <div
        class="viewport"
        tabindex=${this.last > 0 ? '0' : nothing}
        role="group"
        aria-label=${this.label || t.label}
        @scroll=${this.waitForStop}
        @keydown=${this.handleKeyDown}
      ><slot @slotchange=${this.sync}></slot></div>
      ${shown
        ? outside
          ? html`<div class="below">${this.renderArrow(-1)} ${this.renderBar()} ${this.renderArrow(1)}</div>`
          : html`${this.renderArrow(-1)} ${this.renderArrow(1)} ${this.renderBar()}`
        : nothing}
      <span class="jv-sr-only" aria-live=${this.autoplay > 0 && !this.paused && !this.held ? 'off' : 'polite'}
        >${this.count ? t.position(this.index + 1, this.count) : ''}</span
      >
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-carousel': JvCarousel;
  }
}
