import { LitElement, css, html } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { AUTOPLAY } from './autoplay/meta.js';
import type { Player } from './autoplay/player.js';

/**
 * Tarjeta «En acción»: la demo animada de una historia, en un iframe aislado que se reproduce
 * en bucle. Se pausa sola fuera de pantalla; con movimiento reducido empieza en pausa.
 */
@customElement('jv-docs-autoplay')
export class JvDocsAutoplay extends LitElement {
  @property() demo = '';
  @property() label = '';
  @state() private playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  @query('iframe') private frame?: HTMLIFrameElement;

  private io?: IntersectionObserver;

  static styles = css`
    :host {
      display: block;
    }

    .live {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-family: var(--jv-font-mono);
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: var(--jv-ink-subtle);
    }

    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--jv-ink-subtle);
    }

    .live.on .dot {
      background: var(--jv-primary);
      animation: pulse 1.6s cubic-bezier(0.65, 0, 0.35, 1) infinite;
    }

    @keyframes pulse {
      50% {
        opacity: 0.35;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .live.on .dot {
        animation: none;
      }
    }

    iframe {
      display: block;
      width: 100%;
      border: 1px solid var(--jv-border-color);
      border-radius: var(--jv-radius-md);
      background: var(--jv-bg);
      pointer-events: none;
    }

    .bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: 0.75rem;
    }

    .actions {
      display: flex;
      gap: 0.25rem;
    }
  `;

  disconnectedCallback() {
    super.disconnectedCallback();
    this.io?.disconnect();
  }

  protected firstUpdated() {
    this.io = new IntersectionObserver(([e]) => this.player?.setVisible(e.isIntersecting));
    this.io.observe(this);
  }

  private get player(): Player | undefined {
    return (this.frame?.contentWindow as (Window & { jvPlayer?: Player }) | null)?.jvPlayer;
  }

  private onLoad = () => {
    const p = this.player;
    if (!p) return;
    p.setPaused(!this.playing);
    p.onChange((playing) => (this.playing = playing));
  };

  private toggle() {
    this.player?.setPaused(this.playing);
  }

  private restart() {
    this.player?.restart();
    this.player?.setPaused(false);
  }

  render() {
    const meta = AUTOPLAY[this.demo];
    if (!meta) return null;
    return html`
      <jv-card title="En acción" subtitle="Se reproduce sola, en bucle. Más abajo puedes probarlo tú.">
        <iframe
          src=${`autoplay.html?demo=${encodeURIComponent(this.demo)}`}
          title=${`Demostración animada: ${this.label}`}
          aria-describedby="caption"
          tabindex="-1"
          style=${`height:${meta.height}px`}
          @load=${this.onLoad}
        ></iframe>
        <span id="caption" hidden>${meta.caption}</span>
        <div class="bar">
          <span class="live ${this.playing ? 'on' : ''}"><span class="dot"></span>${this.playing ? 'En bucle' : 'En pausa'}</span>
          <span class="actions">
            <jv-button size="sm" variant="ghost" @jv-click=${this.toggle} aria-pressed=${this.playing ? 'false' : 'true'}>
              <jv-icon slot="prefix" name=${this.playing ? 'pause' : 'play'} size="sm"></jv-icon>${this.playing ? 'Pausa' : 'Reproducir'}
            </jv-button>
            <jv-button size="sm" variant="ghost" @jv-click=${this.restart}>
              <jv-icon slot="prefix" name="rotate-ccw" size="sm"></jv-icon>Repetir
            </jv-button>
          </span>
        </div>
      </jv-card>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-docs-autoplay': JvDocsAutoplay;
  }
}
