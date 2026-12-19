import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import '../icon/jv-icon.js';
import { nodeAccent, nodeCardStyles, renderNodeContent } from './node-card.js';
import { ancestorIds, countDescendants, idsWithChildren, indexNodes, type JvOrgNode, type OrgEntry } from './org-logic.js';

export type { JvOrgNode } from './org-logic.js';
export type { JvNodeCard, JvNodeColor } from './node-card.js';

const toList = (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const ZOOMS = [0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25];

/**
 * Organigrama genérico: cualquier jerarquía (personas, departamentos, sedes, plataformas,
 * servicios, activos…), con líneas que unen cada tarjeta con las que dependen de ella. De arriba
 * abajo por defecto; con `orientation="horizontal"`, de izquierda a derecha, que aprovecha mejor
 * el espacio en jerarquías profundas o con muchos hermanos.
 *
 * - Cada nodo es una tarjeta con nombre, subtítulo, descripción, badge y franja de color. La foto
 *   (`avatar`) y el icono son opcionales; `avatars` pone iniciales a quien no tiene foto.
 * - `renderNode` sustituye el contenido de la tarjeta por el tuyo (un nodo del DOM o una plantilla).
 *   Las líneas, la selección, el plegado y el teclado siguen funcionando igual.
 * - Pulsar una tarjeta la elige (`selected`) y avisa con `jv-select`.
 * - Con `collapsible`, el botón bajo cada tarjeta pliega o despliega lo que depende de ella; `collapsed` guarda
 *   los plegados y `depth` pliega lo que está por debajo de ese nivel al cargar.
 * - `stack-leaves` pone en columna los grupos del último nivel, para que no crezca tanto a lo ancho.
 * - Si no cabe, se desplaza dentro de su caja; los botones de zoom acercan, alejan o lo ajustan al ancho.
 *
 * Teclado: flecha abajo baja a los hijos (y los despliega), flecha arriba sube al padre,
 * izquierda y derecha pasan entre hermanos, Enter elige y Espacio pliega o despliega. En
 * horizontal se giran: derecha va a los hijos, izquierda al padre, arriba y abajo entre hermanos.
 */
@customElement('jv-org-chart')
export class JvOrgChart extends LitElement {
  private readonly i18n = new I18nController(this);

  /** Raíces del organigrama; normalmente, una. */
  @property({ attribute: false }) nodes: JvOrgNode[] = [];
  /** `id` de la tarjeta elegida. */
  @property({ type: String }) selected = '';
  /** Permite plegar y desplegar ramas. */
  @property({ type: Boolean, reflect: true }) collapsible = false;
  /** `id` de los plegados. Como atributo, separados por comas. */
  @property({ converter: { fromAttribute: toList } }) collapsed: string[] = [];
  /** Con `collapsible`: niveles visibles al cargar (0 = todos). Lo de debajo empieza plegado. */
  @property({ type: Number }) depth = 0;
  /** Sentido del árbol: de arriba abajo o de izquierda a derecha. */
  @property({ type: String, reflect: true }) orientation: 'vertical' | 'horizontal' = 'vertical';
  /** En vertical: los hijos del último nivel, en columna en vez de en fila. */
  @property({ type: Boolean, reflect: true, attribute: 'stack-leaves' }) stackLeaves = false;
  /** Círculo con las iniciales en los nodos sin foto ni icono (organigramas de personas). */
  @property({ type: Boolean }) avatars = false;
  /** Tarjetas más pequeñas: sin foto ni descripción. */
  @property({ type: Boolean, reflect: true }) compact = false;
  /**
   * Contenido propio para cada tarjeta. Devuelve un nodo del DOM, una plantilla de Lit o texto.
   * Si devuelve `undefined`, se usa la tarjeta normal.
   */
  @property({ attribute: false }) renderNode?: (node: JvOrgNode) => unknown;
  /** Escala, de 0.5 a 1.25. */
  @property({ type: Number }) zoom = 1;
  /** Botones de zoom en la esquina. */
  @property({ type: Boolean }) controls = false;
  /** Nombre para lectores de pantalla. */
  @property({ type: String }) label = '';

  /** Tarjeta en la que se detiene Tab. */
  @state() private cursor = '';

  @query('.viewport') private viewport!: HTMLElement | null;
  @query('.chart') private chart!: HTMLElement | null;

  private index = new Map<string, OrgEntry>();
  private focusCursor = false;
  private depthApplied = false;
  /** Centrar la raíz tras el próximo render (al cargar o cambiar los datos). */
  private centerPending = false;

  static styles = [
    baseStyles,
    nodeCardStyles,
    css`
      :host {
        display: block;
        position: relative;
        --line: var(--jv-border-strong, #cbd5e1);
        --card: var(--jv-org-card-width, 210px);
        --gap: 20px;
      }

      :host([compact]) {
        --card: var(--jv-org-card-width, 160px);
        --gap: 16px;
      }

      .viewport {
        overflow: auto;
        max-height: var(--jv-org-chart-height, none);
        padding: 1rem;
        overscroll-behavior: contain;
      }

      .chart {
        width: max-content;
        margin: 0 auto;
      }

      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      /* ---------- Ramas en fila, con las líneas dibujadas con bordes ---------- */

      .branch {
        display: flex;
        justify-content: center;
        position: relative;
        padding-top: var(--gap);
      }

      .roots {
        padding-top: 0;
        gap: 2rem;
      }

      .branch > li {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        padding: var(--gap) 6px 0;
      }

      .roots > li {
        padding-top: 0;
      }

      .branch:not(.roots) > li::before,
      .branch:not(.roots) > li::after {
        content: '';
        position: absolute;
        top: 0;
        right: 50%;
        width: 50%;
        height: var(--gap);
        border-top: 1px solid var(--line);
      }

      .branch:not(.roots) > li::after {
        right: auto;
        left: 50%;
        border-left: 1px solid var(--line);
      }

      .branch > li:only-child {
        padding-top: 0;
      }

      .branch > li:only-child::before,
      .branch > li:only-child::after {
        display: none;
      }

      .branch > li:first-child::before,
      .branch > li:last-child::after {
        border: 0 none;
      }

      .branch > li:last-child:not(:only-child)::before {
        border-right: 1px solid var(--line);
        border-radius: 0 6px 0 0;
      }

      .branch > li:first-child:not(:only-child)::after {
        border-radius: 6px 0 0 0;
      }

      /* Línea que baja de la tarjeta del padre. */
      .branch:not(.roots)::before {
        content: '';
        position: absolute;
        top: 0;
        left: 50%;
        height: var(--gap);
        border-left: 1px solid var(--line);
      }

      /* ---------- Último nivel en columna ---------- */

      /* Baja del padre, gira a la izquierda y recorre la columna por su borde. */
      .stack {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: var(--gap) 0 0 28px;
      }

      .stack::before {
        content: '';
        position: absolute;
        top: 0;
        left: 50%;
        height: calc(var(--gap) / 2);
        border-left: 1px solid var(--line);
      }

      .stack::after {
        content: '';
        position: absolute;
        top: calc(var(--gap) / 2);
        left: 12px;
        width: calc(50% - 12px);
        border-top: 1px solid var(--line);
      }

      .stack > li {
        position: relative;
      }

      .stack > li::before {
        content: '';
        position: absolute;
        left: -16px;
        top: 50%;
        width: 16px;
        border-top: 1px solid var(--line);
      }

      .stack > li::after {
        content: '';
        position: absolute;
        left: -16px;
        top: -10px;
        bottom: 0;
        border-left: 1px solid var(--line);
      }

      .stack > li:first-child::after {
        top: calc(var(--gap) / -2);
      }

      .stack > li:last-child::after {
        bottom: 50%;
      }

      /* ---------- Tarjeta ---------- */

      .node {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
      }


      /* Botón de plegar, montado sobre la línea que baja. */
      .toggle {
        appearance: none;
        position: relative;
        z-index: 1;
        margin-top: -10px;
        min-width: 22px;
        height: 20px;
        padding: 0 6px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 2px;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface, #ffffff);
        border: 1px solid var(--line);
        border-radius: var(--jv-radius-pill, 9999px);
        cursor: pointer;
      }

      .toggle:hover {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        border-color: var(--jv-primary, #4338ca);
      }

      /* El botón monta sobre el borde inferior: hueco para que no pise el texto. */
      .node.has-toggle .card {
        padding-bottom: 0.875rem;
      }

      :host([compact]) .node.has-toggle .card {
        padding-bottom: 0.75rem;
      }

      .node.has-toggle .card.custom {
        padding-bottom: 0.25rem;
      }

      /* Con el botón, la línea hacia los hijos sale de debajo de él. */
      .node.has-toggle + .branch,
      .node.has-toggle + .stack {
        margin-top: -10px;
      }

      /* ---------- Horizontal: lo mismo, girado ---------- */

      :host([orientation='horizontal']) .branch {
        flex-direction: column;
        padding-top: 0;
        padding-left: var(--gap);
      }

      :host([orientation='horizontal']) .roots {
        padding-left: 0;
      }

      :host([orientation='horizontal']) .branch > li {
        flex-direction: row;
        padding: 6px 0 6px var(--gap);
      }

      :host([orientation='horizontal']) .roots > li,
      :host([orientation='horizontal']) .branch > li:only-child {
        padding-left: 0;
      }

      :host([orientation='horizontal']) .branch:not(.roots) > li::before,
      :host([orientation='horizontal']) .branch:not(.roots) > li::after {
        top: 0;
        left: 0;
        right: auto;
        width: var(--gap);
        height: 50%;
        border: 0 none;
        border-left: 1px solid var(--line);
        border-radius: 0;
      }

      :host([orientation='horizontal']) .branch:not(.roots) > li::after {
        top: 50%;
        border-top: 1px solid var(--line);
      }

      :host([orientation='horizontal']) .branch > li:first-child::before,
      :host([orientation='horizontal']) .branch > li:last-child::after {
        border: 0 none;
      }

      :host([orientation='horizontal']) .branch > li:last-child:not(:only-child)::before {
        border-bottom: 1px solid var(--line);
        border-radius: 0 0 0 6px;
      }

      :host([orientation='horizontal']) .branch > li:first-child:not(:only-child)::after {
        border-radius: 6px 0 0 0;
      }

      :host([orientation='horizontal']) .branch:not(.roots)::before {
        top: 50%;
        height: 0;
        width: var(--gap);
        left: 0;
        border-left: 0 none;
        border-top: 1px solid var(--line);
      }

      :host([orientation='horizontal']) .node {
        flex-direction: row;
      }

      :host([orientation='horizontal']) .toggle {
        margin-top: 0;
        margin-left: -10px;
      }

      :host([orientation='horizontal']) .node.has-toggle .card {
        padding-bottom: 0.625rem;
        padding-right: 1rem;
      }

      :host([orientation='horizontal'][compact]) .node.has-toggle .card {
        padding-bottom: 0.5rem;
      }

      :host([orientation='horizontal']) .node.has-toggle .card.custom {
        padding-bottom: 0;
        padding-right: 0.375rem;
      }

      :host([orientation='horizontal']) .node.has-toggle + .branch {
        margin-top: 0;
        margin-left: -10px;
      }

      /* ---------- Zoom ---------- */

      .bar {
        display: flex;
        justify-content: flex-end;
        padding: 0.5rem 0.5rem 0;
      }

      .zoom {
        display: flex;
        align-items: center;
        gap: 2px;
        padding: 2px;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
      }

      .zoom button {
        appearance: none;
        min-width: 28px;
        height: 28px;
        padding: 0 6px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font: inherit;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--jv-ink-muted, #475569);
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .zoom button:hover:not(:disabled) {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .zoom button:disabled {
        opacity: 0.4;
        cursor: default;
      }

      .empty {
        padding: 1rem;
        font-size: 0.875rem;
        color: var(--jv-ink-muted, #475569);
        text-align: center;
      }

      @media (prefers-reduced-motion: reduce) {
        .card {
          transition: none;
        }
      }
    `,
  ];

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('nodes') || changed.has('orientation')) {
      this.index = indexNodes(this.nodes);
      this.centerPending = true;
    }
    if (!this.depthApplied && this.collapsible && this.depth > 0 && this.nodes.length) {
      this.depthApplied = true;
      if (!this.collapsed.length) this.collapsed = idsWithChildren(this.nodes, this.depth);
    }
    if (!this.isVisible(this.cursor)) this.cursor = this.isVisible(this.selected) ? this.selected : (this.nodes[0]?.id ?? '');
  }

  protected updated(): void {
    if (this.centerPending && this.viewport) {
      this.centerPending = false;
      this.centerOn(this.nodes[0]?.id);
    }
    if (!this.focusCursor) return;
    this.focusCursor = false;
    const card = this.renderRoot.querySelector<HTMLElement>(`.card[data-id="${CSS.escape(this.cursor)}"]`);
    card?.focus();
    card?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  private get horizontal(): boolean {
    return this.orientation === 'horizontal';
  }

  /** Desplaza la vista para centrar la tarjeta en el eje en que crece el árbol. */
  private centerOn(id: string | undefined) {
    const viewport = this.viewport;
    const card = id ? this.renderRoot.querySelector<HTMLElement>(`.card[data-id="${CSS.escape(id)}"]`) : null;
    if (!viewport || !card) return;
    const v = viewport.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    if (this.horizontal) {
      viewport.scrollLeft = 0;
      if (viewport.scrollHeight > viewport.clientHeight) viewport.scrollTop += c.top + c.height / 2 - (v.top + v.height / 2);
    } else if (viewport.scrollWidth > viewport.clientWidth) {
      viewport.scrollLeft += c.left + c.width / 2 - (v.left + v.width / 2);
    }
  }

  // ---------- Plegar ----------

  private isOpen(node: JvOrgNode): boolean {
    return !(this.collapsible && this.collapsed.includes(node.id));
  }

  private isVisible(id: string): boolean {
    if (!this.index.has(id)) return false;
    return ancestorIds(this.index, id).every((a) => !this.collapsible || !this.collapsed.includes(a));
  }

  private toggle(node: JvOrgNode, open = !this.isOpen(node)) {
    if (!this.collapsible || !node.children?.length || this.isOpen(node) === open) return;
    this.collapsed = open ? this.collapsed.filter((id) => id !== node.id) : [...this.collapsed, node.id];
    emitEvent(this, 'jv-toggle', { id: node.id, open, node });
  }

  /** Despliega todo. */
  public expandAll(): void {
    this.collapsed = [];
  }

  /** Pliega todo por debajo de las raíces. */
  public collapseAll(): void {
    this.collapsed = idsWithChildren(this.nodes, 1);
  }

  /** Despliega lo necesario para ver un nodo, lo enfoca y lo trae a la vista. */
  public reveal(id: string): void {
    if (!this.index.has(id)) return;
    const ancestors = new Set(ancestorIds(this.index, id));
    this.collapsed = this.collapsed.filter((c) => !ancestors.has(c));
    this.cursor = id;
    this.focusCursor = true;
  }

  // ---------- Elegir y moverse ----------

  private select(node: JvOrgNode) {
    this.selected = node.id;
    this.cursor = node.id;
    emitEvent(this, 'jv-select', { id: node.id, node });
  }

  private moveTo(id: string | undefined) {
    if (!id) return;
    this.cursor = id;
    this.focusCursor = true;
    this.requestUpdate();
  }

  private handleKeyDown(e: KeyboardEvent, node: JvOrgNode) {
    const entry = this.index.get(node.id);
    if (!entry) return;
    const at = entry.siblings.indexOf(node);
    const children = node.children ?? [];
    const [down, up, prev, next] = this.horizontal
      ? ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']
      : ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'];
    const actions: Record<string, () => void> = {
      [down]: () => {
        if (!children.length) return;
        this.toggle(node, true);
        this.moveTo(children[0].id);
      },
      [up]: () => this.moveTo(entry.parent?.id),
      [prev]: () => this.moveTo(entry.siblings[at - 1]?.id),
      [next]: () => this.moveTo(entry.siblings[at + 1]?.id),
      Home: () => this.moveTo(this.nodes[0]?.id),
      Enter: () => this.select(node),
      ' ': () => (this.collapsible && children.length ? this.toggle(node) : this.select(node)),
    };
    const action = actions[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  }

  // ---------- Zoom ----------

  private async setZoom(zoom: number, center?: string) {
    const before = this.zoom || 1;
    const next = Math.min(1.25, Math.max(0.5, Math.round(zoom * 100) / 100));
    if (next === before) return;
    const viewport = this.viewport;
    const middle = viewport ? (viewport.scrollLeft + viewport.clientWidth / 2) / before : 0;
    this.zoom = next;
    emitEvent(this, 'jv-zoom', { zoom: next });
    await this.updateComplete;
    if (center) this.centerOn(center);
    else if (viewport) viewport.scrollLeft = middle * next - viewport.clientWidth / 2;
  }

  private step(direction: 1 | -1) {
    const next = direction > 0 ? ZOOMS.find((z) => z > this.zoom + 0.001) : [...ZOOMS].reverse().find((z) => z < this.zoom - 0.001);
    if (next) this.setZoom(next);
  }

  /** Ajusta la escala para que quepa a lo ancho (sin pasar del 100 %). */
  public fit(): void {
    const viewport = this.viewport;
    const chart = this.chart;
    if (!viewport || !chart) return;
    const style = getComputedStyle(viewport);
    const room = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const natural = chart.scrollWidth / (this.zoom || 1);
    if (natural > 0) void this.setZoom(Math.min(1, room / natural), this.nodes[0]?.id);
  }

  // ---------- Render ----------

  private renderCard(node: JvOrgNode, level: number, setSize: number, position: number) {
    const children = node.children ?? [];
    const open = this.isOpen(node);
    const selected = node.id === this.selected;
    const t = this.i18n.t.orgChart;
    const accent = nodeAccent(node.color);
    const custom = this.renderNode?.(node);
    const toggle = this.collapsible && children.length > 0;
    return html`<div class="node ${toggle ? 'has-toggle' : ''}">
      <div
        class="card ${selected ? 'selected' : ''} ${custom === undefined ? '' : 'custom'}"
        data-id=${node.id}
        data-color=${node.color || nothing}
        style=${accent ? `--accent:${accent}` : ''}
        role="treeitem"
        tabindex=${node.id === this.cursor ? '0' : '-1'}
        aria-level=${level}
        aria-setsize=${setSize}
        aria-posinset=${position}
        aria-selected=${selected ? 'true' : 'false'}
        aria-expanded=${toggle ? String(open) : nothing}
        aria-label=${[node.name, node.title, node.badge, children.length ? t.reports(countDescendants(node)) : '']
          .filter((x) => x !== undefined && x !== '')
          .join(', ')}
        @click=${() => this.select(node)}
        @keydown=${(e: KeyboardEvent) => this.handleKeyDown(e, node)}
      >
        ${custom === undefined ? renderNodeContent(node, this.compact, this.avatars) : custom}
      </div>
      ${toggle
        ? html`<button
            type="button"
            class="toggle"
            tabindex="-1"
            aria-label=${open ? t.collapse(node.name) : t.expand(node.name)}
            @click=${() => this.toggle(node)}
          >
            ${open
              ? html`<jv-icon name=${this.horizontal ? 'chevron-left' : 'chevron-up'} size="12"></jv-icon>`
              : html`${countDescendants(node)}<jv-icon name=${this.horizontal ? 'chevron-right' : 'chevron-down'} size="12"></jv-icon>`}
          </button>`
        : nothing}
    </div>`;
  }

  private renderBranch(list: readonly JvOrgNode[], level: number, root = false): unknown {
    const leaves = !root && this.stackLeaves && !this.horizontal && list.every((n) => !n.children?.length);
    return html`<ul class=${leaves ? 'stack' : root ? 'branch roots' : 'branch'} role=${root ? nothing : 'group'}>
      ${list.map(
        (node, i) => html`<li role="none">
          ${this.renderCard(node, level, list.length, i + 1)}
          ${node.children?.length && this.isOpen(node) ? this.renderBranch(node.children, level + 1) : nothing}
        </li>`
      )}
    </ul>`;
  }

  render() {
    const t = this.i18n.t.orgChart;
    if (!this.nodes.length) return html`<div class="empty" role="status">${t.empty}</div>`;
    return html`
      ${this.controls
        ? html`<div class="bar"><div class="zoom" role="group" aria-label=${t.zoom}>
            <button type="button" aria-label=${t.zoomOut} ?disabled=${this.zoom <= 0.5} @click=${() => this.step(-1)}>
              <jv-icon name="minus" size="sm"></jv-icon>
            </button>
            <button type="button" aria-label=${t.reset} @click=${() => this.setZoom(1, this.nodes[0]?.id)}>${Math.round(this.zoom * 100)} %</button>
            <button type="button" aria-label=${t.zoomIn} ?disabled=${this.zoom >= 1.25} @click=${() => this.step(1)}>
              <jv-icon name="plus" size="sm"></jv-icon>
            </button>
            <button type="button" aria-label=${t.fit} title=${t.fit} @click=${() => this.fit()}>
              <jv-icon name="maximize-2" size="sm"></jv-icon>
            </button>
          </div></div>`
        : nothing}
      <div class="viewport">
        <div
          class="chart"
          style=${this.zoom === 1 ? '' : `zoom:${this.zoom}`}
          role="tree"
          aria-label=${this.label || this.getAttribute('aria-label') || t.label}
        >
          ${this.renderBranch(this.nodes, 1, true)}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-org-chart': JvOrgChart;
  }
}
