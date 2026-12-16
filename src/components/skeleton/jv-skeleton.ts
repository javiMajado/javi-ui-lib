import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';

/**
 * Hueco animado mientras carga el contenido. Es decorativo: pon `aria-busy="true"` en la zona
 * que se está cargando para que los lectores de pantalla lo sepan.
 *
 *   <jv-skeleton lines="3"></jv-skeleton>
 *   <jv-skeleton variant="circle" width="40px"></jv-skeleton>
 *   <jv-skeleton variant="rect" height="160px"></jv-skeleton>
 */
@customElement('jv-skeleton')
export class JvSkeleton extends LitElement {
  @property({ type: String, reflect: true }) variant: 'text' | 'rect' | 'circle' = 'text';
  /** Líneas de texto; la última es más corta. */
  @property({ type: Number }) lines = 1;
  /** Medidas CSS. Por defecto, el ancho disponible. */
  @property({ type: String }) width = '';
  @property({ type: String }) height = '';

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
      }

      .lines {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
      }

      .bone {
        display: block;
        max-width: 100%;
        border-radius: var(--jv-radius-sm, 6px);
        background: linear-gradient(
          90deg,
          var(--jv-border-color, #e2e8f0) 25%,
          var(--jv-surface-hover, #f8fafc) 50%,
          var(--jv-border-color, #e2e8f0) 75%
        );
        background-size: 200% 100%;
        animation: jv-shimmer 1.4s ease-in-out infinite;
      }

      .rect {
        border-radius: var(--jv-radius-md, 8px);
      }

      .circle {
        border-radius: 50%;
      }

      @keyframes jv-shimmer {
        from {
          background-position: 200% 0;
        }
        to {
          background-position: -200% 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .bone {
          animation: none;
        }
      }
    `,
  ];

  render() {
    if (this.variant !== 'text') {
      const circle = this.variant === 'circle';
      const width = this.width || (circle ? this.height || '40px' : '100%');
      const height = this.height || (circle ? width : '120px');
      return html`<span class="bone ${this.variant}" aria-hidden="true" style="width:${width};height:${height}"></span>`;
    }
    const count = Math.max(1, Math.floor(this.lines) || 1);
    return html`<span class="lines" aria-hidden="true">
      ${Array.from({ length: count }, (_, i) => {
        const width = count > 1 && i === count - 1 ? '65%' : '100%';
        return html`<span class="bone" style="width:${this.width || width};height:${this.height || '0.8rem'}"></span>`;
      })}
    </span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-skeleton': JvSkeleton;
  }
}
