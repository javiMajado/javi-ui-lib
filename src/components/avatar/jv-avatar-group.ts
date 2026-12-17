import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import './jv-avatar.js';
import type { JvAvatar, JvAvatarShape, JvAvatarSize } from './jv-avatar.js';

/**
 * Avatares superpuestos, con «+N» para los que no caben:
 *
 *   <jv-avatar-group max="3">
 *     <jv-avatar name="Ana Ruiz"></jv-avatar>
 *     <jv-avatar name="Leo Vidal"></jv-avatar>
 *   </jv-avatar-group>
 *
 * El tamaño y la forma del grupo se aplican a todos.
 */
@customElement('jv-avatar-group')
export class JvAvatarGroup extends LitElement {
  private readonly i18n = new I18nController(this);

  /** Avatares visibles como máximo (0 = todos). */
  @property({ type: Number }) max = 0;
  /** Personas en total, si hay más de las que has puesto como avatar. */
  @property({ type: Number }) total = 0;
  @property({ type: String, reflect: true }) size: JvAvatarSize = 'md';
  @property({ type: String, reflect: true }) shape: JvAvatarShape = 'circle';

  @state() private avatars: JvAvatar[] = [];

  static styles = [
    baseStyles,
    css`
      :host {
        --side: 40px;
        --radius: 50%;
        display: inline-flex;
        align-items: center;
      }

      :host([size='xs']) {
        --side: 24px;
      }
      :host([size='sm']) {
        --side: 32px;
      }
      :host([size='lg']) {
        --side: 52px;
      }
      :host([size='xl']) {
        --side: 68px;
      }
      :host([shape='square']) {
        --radius: var(--jv-radius-sm, 6px);
      }
      :host([shape='rounded']) {
        --radius: var(--jv-radius-md, 8px);
      }

      ::slotted(jv-avatar),
      .more {
        flex: none;
        height: var(--side);
        border-radius: var(--radius);
        box-shadow: 0 0 0 2px var(--jv-surface, #ffffff);
      }

      /* El fondo de un avatar puede ser traslúcido (tema oscuro): que no se vea el de debajo. */
      ::slotted(jv-avatar) {
        background: var(--jv-surface, #ffffff);
      }

      ::slotted(jv-avatar:not(:first-child)),
      .more {
        margin-left: calc(var(--side) * -0.2);
      }

      ::slotted(jv-avatar[hidden]) {
        display: none;
      }

      .more {
        position: relative;
        min-width: var(--side);
        display: inline-grid;
        place-items: center;
        padding: 0 0.25rem;
        font-size: calc(var(--side) * 0.34);
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface-alt, #f1f5f9);
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('role', 'group');
  }

  protected willUpdate(): void {
    if (!this.hasUpdated) this.sync();
  }

  private sync = () => {
    this.avatars = Array.from(this.children).filter((c): c is JvAvatar => c.tagName === 'JV-AVATAR');
  };

  protected updated(): void {
    this.avatars.forEach((a, i) => {
      a.size = this.size;
      a.shape = this.shape;
      a.hidden = i >= this.visible;
    });
  }

  private get visible(): number {
    return this.max > 0 ? this.max : Infinity;
  }

  render() {
    const shown = Math.min(this.avatars.length, this.visible);
    const rest = Math.max(this.total, this.avatars.length) - shown;
    const label = this.i18n.t.avatarGroup.more(rest);
    return html`<slot @slotchange=${this.sync}></slot>${rest > 0
        ? html`<span class="more" role="img" aria-label=${label} title=${label}>+${rest}</span>`
        : nothing}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-avatar-group': JvAvatarGroup;
  }
}
