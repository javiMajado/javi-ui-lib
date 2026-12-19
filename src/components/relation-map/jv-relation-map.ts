import { LitElement, css, html, nothing, svg, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { nodeAccent, nodeCardStyles, renderNodeContent } from '../org-chart/node-card.js';
import {
  initialOrder,
  onPath,
  orderColumns,
  relatedTo,
  type ColumnOrder,
  type JvRelationColumn,
  type JvRelationLink,
  type JvRelationNode,
  type Related,
} from './relation-logic.js';

export type { JvRelationColumn, JvRelationLink, JvRelationNode } from './relation-logic.js';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  col: number;
}

/**
 * Mapa de relaciones: elementos repartidos en columnas (por ejemplo Sedes → Plataformas →
 * Servicios) con líneas entre ellos. A diferencia de `jv-org-chart`, un elemento puede
 * relacionarse con varios de la columna siguiente y recibir de varios de la anterior (n-n), y una
 * línea puede saltarse columnas.
 *
 * - `columns` fija el orden y el título de las columnas; cada elemento de `nodes` dice en cuál va,
 *   y `links` une elementos por su `id` (`from` → `to`).
 * - Con `ordering="auto"` (por defecto) cada columna se reordena para que se crucen menos líneas;
 *   con `"none"` se respeta el orden de `nodes`.
 * - Pasar por encima de un elemento, o elegirlo, resalta todos sus caminos hacia delante y hacia
 *   atrás y atenúa el resto. Con `isolate`, elegir un elemento oculta lo que no tiene que ver.
 * - Las tarjetas son las de `jv-org-chart`: nombre, subtítulo, descripción, badge, color, icono o
 *   foto, y `renderNode` para poner contenido propio.
 *
 * Teclado: arriba y abajo dentro de la columna, izquierda y derecha a la columna de al lado (a un
 * elemento relacionado si lo hay), Enter elige y Escape quita la elección.
 */
@customElement('jv-relation-map')
export class JvRelationMap extends LitElement {
  private readonly i18n = new I18nController(this);

  /** Columnas, de izquierda a derecha. */
  @property({ attribute: false }) columns: JvRelationColumn[] = [];
  /** Elementos; cada uno con el `id` de su columna. */
  @property({ attribute: false }) nodes: JvRelationNode[] = [];
  /** Relaciones entre elementos. */
  @property({ attribute: false }) links: JvRelationLink[] = [];
  /** `id` del elemento elegido. */
  @property({ type: String }) selected = '';
  /** `auto`: reordena cada columna para cruzar menos líneas. `none`: el orden de `nodes`. */
  @property({ type: String }) ordering: 'auto' | 'none' = 'auto';
  /** Con un elemento elegido, muestra solo lo relacionado con él. */
  @property({ type: Boolean, reflect: true }) isolate = false;
  /** Círculo con las iniciales en los elementos sin foto ni icono. */
  @property({ type: Boolean }) avatars = false;
  /** Tarjetas más pequeñas: sin foto ni descripción. */
  @property({ type: Boolean, reflect: true }) compact = false;
  /**
   * Contenido propio para cada tarjeta. Devuelve un nodo del DOM, una plantilla de Lit o texto.
   * Si devuelve `undefined`, se usa la tarjeta normal.
   */
  @property({ attribute: false }) renderNode?: (node: JvRelationNode) => unknown;
  /** Nombre para lectores de pantalla. */
  @property({ type: String }) label = '';

  @state() private hovered = '';
  @state() private hoveredLink = -1;
  @state() private cursor = '';
  @state() private boxes = new Map<string, Box>();
  @state() private size = { w: 0, h: 0 };

  @query('.canvas') private canvas!: HTMLElement | null;

  private order: ColumnOrder = new Map();
  private byId = new Map<string, JvRelationNode>();
  private focusCursor = false;
  private resizeObserver?: ResizeObserver;
  private measureFrame = 0;

  static styles = [
    baseStyles,
    nodeCardStyles,
    css`
      :host {
        display: block;
        --card: var(--jv-relation-card-width, 210px);
        --col-gap: var(--jv-relation-gap, 96px);
        --line: var(--jv-border-strong, #cbd5e1);
        --line-active: var(--jv-primary, #4338ca);
      }

      :host([compact]) {
        --card: var(--jv-relation-card-width, 170px);
      }

      .viewport {
        overflow: auto;
        max-height: var(--jv-relation-map-height, none);
        overscroll-behavior: contain;
      }

      .canvas {
        position: relative;
        width: max-content;
        min-width: 100%;
        padding: 0 1rem 1rem;
      }

      svg.links {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
        pointer-events: none;
      }

      .columns {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        gap: var(--col-gap);
        pointer-events: none;
      }

      .column {
        width: var(--card);
        display: flex;
        flex-direction: column;
      }

      .list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .col-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0.75rem 0.125rem 0.5rem;
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--jv-ink-muted, #475569);
        pointer-events: auto;
      }

      .col-head .count {
        font-variant-numeric: tabular-nums;
        font-weight: 500;
      }

      .col-empty {
        padding: 0.75rem;
        font-size: 0.8125rem;
        color: var(--jv-ink-muted, #475569);
        text-align: center;
        border: 1px dashed var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
      }

      .card {
        pointer-events: auto;
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          box-shadow var(--jv-transition-fast, 140ms ease),
          opacity var(--jv-transition-fast, 140ms ease);
      }

      .card.dim {
        opacity: 0.38;
      }

      .card.related {
        border-color: var(--line-active);
      }

      /* ---------- Líneas ---------- */

      .link {
        fill: none;
        stroke: var(--link-color, var(--line));
        stroke-width: 1.5;
        transition:
          opacity var(--jv-transition-fast, 140ms ease),
          stroke-width var(--jv-transition-fast, 140ms ease);
      }

      .link.dashed {
        stroke-dasharray: 5 4;
      }

      .link.active {
        stroke: var(--link-color, var(--line-active));
        stroke-width: 2.5;
      }

      .link.dim,
      .link-label.dim {
        opacity: 0.15;
      }

      .hit {
        fill: none;
        stroke: transparent;
        stroke-width: 12;
        pointer-events: stroke;
        cursor: pointer;
      }

      .link-label {
        font: 600 11px / 1 var(--jv-font-sans, system-ui, sans-serif);
        fill: var(--jv-ink-muted, #475569);
        paint-order: stroke;
        stroke: var(--jv-relation-bg, var(--jv-surface, #ffffff));
        stroke-width: 4px;
        stroke-linejoin: round;
        pointer-events: none;
      }

      .link-label.active {
        fill: var(--jv-ink, #0f172a);
      }

      .empty {
        padding: 1rem;
        font-size: 0.875rem;
        color: var(--jv-ink-muted, #475569);
        text-align: center;
      }

      @media (prefers-reduced-motion: reduce) {
        .card,
        .link {
          transition: none;
        }
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') this.resizeObserver = new ResizeObserver(() => this.scheduleMeasure());
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    cancelAnimationFrame(this.measureFrame);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('nodes')) this.byId = new Map(this.nodes.map((n) => [n.id, n]));
    if (changed.has('nodes') || changed.has('links') || changed.has('columns') || changed.has('ordering'))
      this.order = this.ordering === 'none' ? initialOrder(this.columns, this.nodes) : orderColumns(this.columns, this.nodes, this.links);
    const visible = this.visibleIds();
    if (!visible.has(this.cursor)) this.cursor = visible.has(this.selected) ? this.selected : (this.firstVisible() ?? '');
  }

  protected firstUpdated(): void {
    if (this.canvas) this.resizeObserver?.observe(this.canvas);
  }

  protected updated(changed: PropertyValues<this>): void {
    const layout = ['nodes', 'links', 'columns', 'ordering', 'compact', 'avatars', 'renderNode', 'isolate'] as const;
    if (layout.some((k) => changed.has(k)) || (this.isolate && changed.has('selected'))) this.scheduleMeasure();
    if (this.focusCursor) {
      this.focusCursor = false;
      const card = this.cardEl(this.cursor);
      card?.focus();
      card?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
  }

  // ---------- Medidas ----------

  private scheduleMeasure() {
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = requestAnimationFrame(() => this.measure());
  }

  /** Lee dónde ha quedado cada tarjeta para trazar las líneas. */
  private measure() {
    const canvas = this.canvas;
    if (!canvas) return;
    const origin = canvas.getBoundingClientRect();
    const colIndex = new Map(this.columns.map((c, i) => [c.id, i]));
    const boxes = new Map<string, Box>();
    this.renderRoot.querySelectorAll<HTMLElement>('.card[data-id]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const node = this.byId.get(el.dataset.id!);
      if (!node) return;
      boxes.set(node.id, { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height, col: colIndex.get(node.column) ?? 0 });
    });
    const size = { w: canvas.scrollWidth, h: canvas.scrollHeight };
    const same =
      size.w === this.size.w &&
      size.h === this.size.h &&
      boxes.size === this.boxes.size &&
      [...boxes].every(([id, b]) => {
        const o = this.boxes.get(id);
        return o && o.x === b.x && o.y === b.y && o.w === b.w && o.h === b.h;
      });
    if (same) return;
    this.boxes = boxes;
    this.size = size;
  }

  /** Vuelve a medir y trazar las líneas, por si el contenido de las tarjetas cambió por fuera. */
  public relayout(): void {
    this.measure();
  }

  // ---------- Estado de resaltado ----------

  private get activeId(): string {
    return this.hovered || this.selected;
  }

  private relatedOf(id: string): Related | null {
    return id && this.byId.has(id) ? relatedTo(id, this.links) : null;
  }

  private visibleIds(): Set<string> {
    const all = new Set(this.nodes.filter((n) => this.order.get(n.column)).map((n) => n.id));
    if (!this.isolate || !this.byId.has(this.selected)) return all;
    const rel = relatedTo(this.selected, this.links);
    return new Set([...all].filter((id) => id === this.selected || rel.upstream.has(id) || rel.downstream.has(id)));
  }

  private firstVisible(): string | undefined {
    const visible = this.visibleIds();
    for (const col of this.columns) {
      const id = (this.order.get(col.id) ?? []).find((i) => visible.has(i));
      if (id) return id;
    }
    return undefined;
  }

  // ---------- Elegir y moverse ----------

  private select(id: string) {
    const node = this.byId.get(id) ?? null;
    this.selected = id;
    if (id) this.cursor = id;
    const rel = node ? relatedTo(id, this.links) : { upstream: new Set<string>(), downstream: new Set<string>() };
    emitEvent(this, 'jv-select', { id, node, upstream: [...rel.upstream], downstream: [...rel.downstream] });
  }

  private moveTo(id: string | undefined) {
    if (!id) return;
    this.cursor = id;
    this.focusCursor = true;
    this.requestUpdate();
  }

  private columnIds(colIndex: number, visible: Set<string>): string[] {
    const col = this.columns[colIndex];
    return col ? (this.order.get(col.id) ?? []).filter((id) => visible.has(id)) : [];
  }

  /** En la columna de al lado (con algo visible): uno relacionado o el de altura más parecida. */
  private across(node: JvRelationNode, step: 1 | -1): string | undefined {
    const visible = this.visibleIds();
    const from = this.columns.findIndex((c) => c.id === node.column);
    const here = this.columnIds(from, visible);
    const at = here.indexOf(node.id) / Math.max(1, here.length - 1 || 1);
    for (let c = from + step; c >= 0 && c < this.columns.length; c += step) {
      const ids = this.columnIds(c, visible);
      if (!ids.length) continue;
      const linked = ids.find((id) => this.links.some((l) => (l.from === node.id && l.to === id) || (l.to === node.id && l.from === id)));
      return linked ?? ids[Math.round(at * (ids.length - 1))];
    }
    return undefined;
  }

  private handleKeyDown(e: KeyboardEvent, node: JvRelationNode) {
    const visible = this.visibleIds();
    const ids = this.columnIds(
      this.columns.findIndex((c) => c.id === node.column),
      visible
    );
    const at = ids.indexOf(node.id);
    const actions: Record<string, () => void> = {
      ArrowDown: () => this.moveTo(ids[at + 1]),
      ArrowUp: () => this.moveTo(ids[at - 1]),
      ArrowRight: () => this.moveTo(this.across(node, 1)),
      ArrowLeft: () => this.moveTo(this.across(node, -1)),
      Home: () => this.moveTo(ids[0]),
      End: () => this.moveTo(ids[ids.length - 1]),
      Enter: () => this.select(node.id),
      ' ': () => this.select(node.id),
      Escape: () => {
        if (this.selected) this.select('');
      },
    };
    const action = actions[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  }

  private handleCardClick(e: Event, id: string) {
    e.stopPropagation();
    this.select(this.selected === id ? '' : id);
  }

  private handleLinkClick(e: Event, index: number) {
    e.stopPropagation();
    emitEvent(this, 'jv-link-click', { link: this.links[index], index });
  }

  // ---------- Render ----------

  private cardEl(id: string) {
    return this.renderRoot.querySelector<HTMLElement>(`.card[data-id="${CSS.escape(id)}"]`);
  }

  private linkPath(a: Box, b: Box): { d: string; mid: [number, number] } {
    if (a.col === b.col) {
      const x = a.x + a.w;
      const y1 = a.y + a.h / 2;
      const y2 = b.y + b.h / 2;
      const bulge = 28 + Math.min(40, Math.abs(y2 - y1) / 6);
      return { d: `M${x} ${y1} C${x + bulge} ${y1} ${x + bulge} ${y2} ${x} ${y2}`, mid: [x + bulge * 0.75, (y1 + y2) / 2] };
    }
    const [l, r] = a.col < b.col ? [a, b] : [b, a];
    const x1 = l.x + l.w;
    const y1 = l.y + l.h / 2;
    const x2 = r.x;
    const y2 = r.y + r.h / 2;
    const dx = Math.max(24, (x2 - x1) / 2);
    return { d: `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`, mid: [(x1 + x2) / 2, (y1 + y2) / 2] };
  }

  private renderLinks(active: string, related: Related | null) {
    const hoveredLink = this.links[this.hoveredLink];
    const drawn = this.links
      .map((link, i) => {
        const a = this.boxes.get(link.from);
        const b = this.boxes.get(link.to);
        if (!a || !b) return null;
        const on = hoveredLink ? link === hoveredLink : related ? onPath(link, active, related) : false;
        const dim = hoveredLink ? !on : related ? !on : false;
        return { link, i, on, dim, ...this.linkPath(a, b) };
      })
      .filter((x) => x !== null);
    // Las resaltadas, encima.
    drawn.sort((x, y) => Number(x.on) - Number(y.on));
    return svg`${drawn.map(({ link, i, on, dim, d, mid }) => {
      const state = `${on ? 'active' : ''} ${dim ? 'dim' : ''}`;
      const color = link.color ? `--link-color:${nodeAccent(link.color)}` : '';
      return svg`<g>
        <path class="link ${state} ${link.dashed ? 'dashed' : ''}" style=${color} d=${d}></path>
        <path class="hit" d=${d}
          @pointerenter=${() => (this.hoveredLink = i)}
          @pointerleave=${() => (this.hoveredLink = -1)}
          @click=${(e: Event) => this.handleLinkClick(e, i)}
        ><title>${[this.byId.get(link.from)?.name, this.byId.get(link.to)?.name].join(' → ')}${link.label ? ` · ${link.label}` : ''}</title></path>
        ${link.label ? svg`<text class="link-label ${state}" x=${mid[0]} y=${mid[1]} text-anchor="middle" dominant-baseline="middle">${link.label}</text>` : nothing}
      </g>`;
    })}`;
  }

  private renderCard(node: JvRelationNode, active: string, related: Related | null) {
    const t = this.i18n.t.relationMap;
    const hoveredLink = this.links[this.hoveredLink];
    const inLink = hoveredLink && (hoveredLink.from === node.id || hoveredLink.to === node.id);
    const isRelated = related && (related.upstream.has(node.id) || related.downstream.has(node.id));
    const dim = hoveredLink ? !inLink : related ? node.id !== active && !isRelated : false;
    const selected = node.id === this.selected;
    const accent = nodeAccent(node.color);
    const custom = this.renderNode?.(node);
    const incoming = this.links.filter((l) => l.to === node.id).length;
    const outgoing = this.links.filter((l) => l.from === node.id).length;
    return html`<div role="listitem">
      <div
        class="card ${selected ? 'selected' : ''} ${dim ? 'dim' : ''} ${(isRelated || inLink) && !selected ? 'related' : ''} ${custom === undefined ? '' : 'custom'}"
        data-id=${node.id}
        data-color=${node.color || nothing}
        style=${accent ? `--accent:${accent}` : ''}
        role="button"
        tabindex=${node.id === this.cursor ? '0' : '-1'}
        aria-pressed=${selected ? 'true' : 'false'}
        aria-label=${[node.name, node.title, node.badge, t.links(incoming, outgoing)].filter((x) => x !== undefined && x !== '').join(', ')}
        @click=${(e: Event) => this.handleCardClick(e, node.id)}
        @keydown=${(e: KeyboardEvent) => this.handleKeyDown(e, node)}
        @pointerenter=${() => (this.hovered = node.id)}
        @pointerleave=${() => (this.hovered = '')}
      >
        ${custom === undefined ? renderNodeContent(node, this.compact, this.avatars) : custom}
      </div>
    </div>`;
  }

  render() {
    const t = this.i18n.t.relationMap;
    if (!this.columns.length || !this.nodes.length) return html`<div class="empty" role="status">${t.empty}</div>`;
    const visible = this.visibleIds();
    const active = this.activeId;
    const related = this.relatedOf(active);
    return html`<div class="viewport" @click=${() => this.selected && this.select('')}>
      <div class="canvas" role="group" aria-label=${this.label || this.getAttribute('aria-label') || t.label}>
        <svg class="links" aria-hidden="true">${this.renderLinks(active, related)}</svg>
        <div class="columns">
          ${this.columns.map((col, c) => {
            const ids = this.columnIds(c, visible);
            return html`<section class="column">
              <div class="col-head" id="col-${c}">
                <span>${col.title}</span><span class="count">${ids.length}</span>
              </div>
              <div class="list" role="list" aria-labelledby="col-${c}">
                ${ids.length
                  ? ids.map((id) => this.renderCard(this.byId.get(id)!, active, related))
                  : html`<div class="col-empty">${t.emptyColumn}</div>`}
              </div>
            </section>`;
          })}
        </div>
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-relation-map': JvRelationMap;
  }
}
