import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import '../button/jv-button.js';
import '../dropdown/jv-dropdown.js';
import '../icon/jv-icon.js';
import type { JvButtonSize, JvButtonVariant } from '../button/jv-button.js';
import type { JvDropdownItem } from '../dropdown/menu-surface.js';
import { emitEvent } from '../../utils/events.js';
import { I18nController } from '../../i18n/config.js';

/**
 * Botón con una acción principal y una flecha que abre el resto: «Guardar» y, en la flecha,
 * «Guardar y cerrar» o «Guardar como…».
 *
 * El texto va dentro, como en `jv-button`. Pulsar el botón emite `jv-click`; elegir una opción de
 * la flecha emite `jv-select`, con el mismo formato que `jv-dropdown` (submenús incluidos).
 */
@customElement('jv-split-button')
export class JvSplitButton extends LitElement {
  private readonly i18n = new I18nController(this);
  @property({ type: Array }) items: JvDropdownItem[] = [];
  @property({ type: String, reflect: true }) variant: JvButtonVariant = 'primary';
  @property({ type: String, reflect: true }) size: JvButtonSize = 'md';
  /** Icono antes del texto. */
  @property({ type: String }) icon = '';
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Muestra un indicador en el botón principal y lo bloquea. La flecha sigue disponible. */
  @property({ type: Boolean, reflect: true }) loading = false;
  /** Nombre de la flecha para lectores de pantalla. Por defecto, «Más opciones». */
  @property({ type: String, attribute: 'menu-label' }) menuLabel = '';

  static styles = [
    baseStyles,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
      }

      .main::part(button) {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
      }

      .toggle::part(button) {
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
        padding-inline: 0.55rem;
      }

      /* Con fondo de color, una línea clara separa las dos partes. */
      :host(:is([variant='primary'], [variant='secondary'], [variant='danger'])) .toggle::part(button) {
        border-left-color: color-mix(in srgb, currentColor 30%, transparent);
      }

      /* Con borde, las dos partes comparten la línea del medio. */
      :host(:is([variant='neutral'], [variant='outline'], [variant='accent'])) .toggle {
        margin-left: calc(-1 * var(--jv-border-width, 1px));
      }

      .main:focus-within,
      .toggle:focus-within {
        position: relative;
        z-index: 1;
      }
    `,
  ];

  private handleToggleClick(e: Event) {
    e.stopPropagation(); // la flecha no es la acción principal
  }

  render() {
    const menuLabel = this.menuLabel || this.i18n.t.splitButton.more;
    return html`
      <jv-button class="main" variant=${this.variant} size=${this.size} ?disabled=${this.disabled} ?loading=${this.loading}>
        ${this.icon ? html`<jv-icon slot="prefix" name=${this.icon} size="sm"></jv-icon>` : nothing}
        <slot></slot>
      </jv-button>
      <jv-dropdown
        .items=${this.items}
        label=${menuLabel}
        placement="bottom-end"
        ?disabled=${this.disabled}
        @jv-select=${(e: CustomEvent) => {
          e.stopPropagation();
          emitEvent(this, 'jv-select', e.detail);
        }}
      >
        <jv-button
          slot="trigger"
          class="toggle"
          variant=${this.variant}
          size=${this.size}
          ?disabled=${this.disabled}
          aria-label=${menuLabel}
          @jv-click=${this.handleToggleClick}
        >
          <jv-icon name="chevron-down" size="sm"></jv-icon>
        </jv-button>
      </jv-dropdown>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-split-button': JvSplitButton;
  }
}
