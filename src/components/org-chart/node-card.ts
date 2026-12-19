import { css, html, nothing } from 'lit';
import '../avatar/jv-avatar.js';
import '../icon/jv-icon.js';

export type JvNodeColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/** Lo que pinta una tarjeta de `jv-org-chart` o `jv-relation-map`. */
export interface JvNodeCard {
  /** Texto principal de la tarjeta. */
  name: string;
  /** Subtítulo, bajo el nombre. */
  title?: string;
  /** Texto más largo, al pie de la tarjeta (no se muestra con `compact`). */
  description?: string;
  /** Foto. Con `avatars`, los que no tienen foto muestran sus iniciales. */
  avatar?: string;
  /** Icono en lugar de foto, para departamentos, sedes o servicios. */
  icon?: string;
  /** Texto pequeño a la derecha, como una cantidad o un estado. */
  badge?: string | number;
  /** Franja de color en la parte superior de la tarjeta. */
  color?: JvNodeColor;
  /** Lo que necesite tu aplicación. */
  data?: unknown;
}

/** Valor de `--accent` para la franja de color, o '' sin color. */
export const nodeAccent = (color: JvNodeColor | undefined): string =>
  color ? (color === 'neutral' ? 'var(--jv-border-strong, #cbd5e1)' : `var(--jv-${color})`) : '';

/** Icono o avatar, nombre, subtítulo, badge y descripción. */
export function renderNodeContent(node: JvNodeCard, compact: boolean, avatars: boolean) {
  const visual = node.icon
    ? html`<span class="icon-tile" aria-hidden="true"><jv-icon name=${node.icon} size="sm"></jv-icon></span>`
    : !compact && (node.avatar || avatars)
      ? html`<jv-avatar name=${node.name} src=${node.avatar ?? ''} size="sm" aria-hidden="true"></jv-avatar>`
      : nothing;
  return html`<span class="head">
      ${visual}
      <span class="text">
        <span class="name">${node.name}</span>
        ${node.title ? html`<span class="title">${node.title}</span>` : nothing}
      </span>
      ${node.badge === undefined ? nothing : html`<span class="badge">${node.badge}</span>`}
    </span>
    ${node.description && !compact ? html`<p class="desc">${node.description}</p>` : nothing}`;
}

/** Estilos de la tarjeta. El componente fija `--card` (ancho). */
export const nodeCardStyles = css`
      .card {
        position: relative;
        width: var(--card);
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        padding: 0.625rem 0.75rem;
        text-align: left;
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        cursor: pointer;
        outline: none;
        overflow: hidden;
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease);
      }

      .card:hover {
        border-color: var(--jv-border-strong, #cbd5e1);
        box-shadow: var(--jv-shadow-md, 0 4px 12px -2px rgba(15, 23, 42, 0.08));
      }

      .card:focus-visible {
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
        border-color: var(--jv-primary, #4338ca);
      }

      .card.selected {
        border-color: var(--jv-primary, #4338ca);
        background: var(--jv-primary-soft, #eef2ff);
      }

      .card[data-color]::before {
        content: '';
        position: absolute;
        inset: 0 0 auto;
        height: 3px;
        background: var(--accent);
      }

      .card.custom {
        padding: 0;
      }

      .head {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        min-width: 0;
      }

      .desc {
        margin: 0;
        font-size: 0.75rem;
        line-height: 1.4;
        color: var(--jv-ink-muted, #475569);
      }

      .icon-tile {
        flex: none;
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: var(--jv-primary-soft, #eef2ff);
        border-radius: var(--jv-radius-sm, 6px);
      }

      .text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
      }

      .name {
        font-size: 0.875rem;
        font-weight: 600;
        line-height: 1.25;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .title {
        font-size: 0.75rem;
        line-height: 1.3;
        color: var(--jv-ink-muted, #475569);
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      .badge {
        flex: none;
        align-self: flex-start;
        font-size: 0.72rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--jv-ink-muted, #475569);
      }

      :host([compact]) .card {
        padding: 0.5rem 0.625rem;
      }

      :host([compact]) .name {
        font-size: 0.8125rem;
      }
`;
