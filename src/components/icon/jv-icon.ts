import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { CORE_ICONS } from '../../icons/core-icons.js';
import { iconRegistry, type JvIconNode } from '../../icons/icon-registry.js';

iconRegistry.register(CORE_ICONS);

export type JvIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE_MAP: Record<JvIconSize, string> = {
  xs: '12px',
  sm: '16px',
  md: '20px',
  lg: '24px',
  xl: '32px',
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function resolveSize(size: string): string {
  if (size in SIZE_MAP) return SIZE_MAP[size as JvIconSize];
  return /^\d+(\.\d+)?$/.test(size) ? `${size}px` : size;
}

function buildSvg(node: JvIconNode, strokeWidth: number): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  const base: Record<string, string> = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': String(strokeWidth),
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    part: 'svg',
    focusable: 'false',
  };
  for (const [k, v] of Object.entries(base)) svg.setAttribute(k, v);
  for (const [tag, attrs] of node) {
    const child = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && k !== 'key') child.setAttribute(k, String(v));
    }
    svg.appendChild(child);
  }
  return svg;
}

/**
 * <jv-icon name="check" size="sm" label="Correcto"></jv-icon>
 *
 * Pinta un icono del registro como SVG en línea con `currentColor`, así hereda el color del texto.
 * Sin `label` es decorativo (`aria-hidden`); con `label` se anuncia como imagen.
 */
@customElement('jv-icon')
export class JvIcon extends LitElement {
  @property({ type: String, reflect: true }) name = '';
  /** 'xs' | 'sm' | 'md' | 'lg' | 'xl', un número (px) o cualquier longitud CSS. */
  @property({ type: String, reflect: true }) size: JvIconSize | string = 'md';
  @property({ type: Number, attribute: 'stroke-width' }) strokeWidth = 2;
  @property({ type: String }) label = '';

  private svg: SVGSVGElement | null = null;
  private unsubscribe?: () => void;

  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      width: var(--jv-icon-size, 20px);
      height: var(--jv-icon-size, 20px);
      color: inherit;
      vertical-align: -0.15em;
      line-height: 0;
    }
    :host([hidden]) {
      display: none;
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribe = iconRegistry.subscribe(() => {
      this.svg = null;
      this.requestUpdate();
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('name') || changed.has('strokeWidth')) this.svg = null;
    if (changed.has('size')) this.style.setProperty('--jv-icon-size', resolveSize(this.size));
  }

  protected updated(): void {
    if (this.label) {
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', this.label);
      this.removeAttribute('aria-hidden');
    } else {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.setAttribute('aria-hidden', 'true');
    }
  }

  render() {
    const node = iconRegistry.get(this.name);
    if (!node) return nothing;
    this.svg ??= buildSvg(node, this.strokeWidth);
    return html`${this.svg}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-icon': JvIcon;
  }
}
