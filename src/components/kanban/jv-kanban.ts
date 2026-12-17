import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { I18nController } from '../../i18n/config.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import '../avatar/jv-avatar.js';
import '../badge/jv-badge.js';
import '../icon/jv-icon.js';
import { cardsIn, moveCard, type JvKanbanCard, type JvKanbanColumn } from './kanban-logic.js';

export type { JvKanbanCard, JvKanbanColor, JvKanbanColumn } from './kanban-logic.js';

export interface JvKanbanMoveDetail {
  /** La tarjeta, ya en su columna nueva. */
  card: JvKanbanCard;
  from: string;
  to: string;
  /** Posición en la columna de destino. */
  index: number;
  /** La lista completa, con el cambio aplicado. */
  cards: JvKanbanCard[];
}

interface Drag {
  id: string;
  x: number;
  y: number;
  /** Ya se está moviendo: no es un clic ni un scroll. */
  active: boolean;
  touch: boolean;
}

const LONG_PRESS = 300;

/**
 * Tablero de columnas con tarjetas que se arrastran, con ratón o manteniendo pulsado el dedo.
 *
 * El componente actualiza `cards` y avisa con `jv-card-move`: si se cancela, la tarjeta vuelve a su
 * sitio. `jv-card-click` avisa al pulsar una tarjeta y, con `addable`, `jv-card-add` al pulsar «Añadir»
 * en una columna: abre ahí tu formulario y añade la tarjeta a `cards`.
 *
 * Teclado: Espacio coge la tarjeta, las flechas la mueven, Espacio la suelta y Escape lo cancela.
 * Enter equivale a pulsarla.
 *
 * Llena la altura que le des (`style="height: 100%"`) y entonces cada columna tiene su scroll.
 */
@customElement('jv-kanban')
export class JvKanban extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ attribute: false }) columns: JvKanbanColumn[] = [];
  @property({ attribute: false }) cards: JvKanbanCard[] = [];
  /** Las tarjetas no se mueven. */
  @property({ type: Boolean, reflect: true }) readonly = false;
  /** Botón para añadir tarjetas en cada columna. */
  @property({ type: Boolean }) addable = false;
  /** Contenido propio de cada tarjeta: una plantilla de Lit, un nodo o texto. */
  @property({ attribute: false }) renderCard?: (card: JvKanbanCard) => unknown;

  @state() private drag: Drag | null = null;
  /** Tarjeta cogida con el teclado. */
  @state() private lifted = '';
  /** Orden provisional mientras se mueve una tarjeta. */
  @state() private preview: readonly JvKanbanCard[] | null = null;
  @state() private message = '';

  private press?: ReturnType<typeof setTimeout>;
  private ignoreClick = false;
  private focusId = '';
  /** Última posición del puntero: cerca de un borde, el scroll sigue aunque no se mueva. */
  private point = { x: 0, y: 0 };
  private scroller?: ReturnType<typeof setInterval>;

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-height: 0;
      }

      .board {
        height: 100%;
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        overflow-x: auto;
        overscroll-behavior-x: contain;
        padding-bottom: 0.25rem;
      }

      .column {
        --accent: var(--jv-border-strong, #cbd5e1);
        flex: 1 0 var(--jv-kanban-column-width, 17rem);
        max-width: 24rem;
        max-height: 100%;
        display: flex;
        flex-direction: column;
        background: var(--jv-surface-alt, #f1f5f9);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-lg, 12px);
      }

      .color-primary {
        --accent: var(--jv-primary, #4338ca);
      }
      .color-secondary {
        --accent: var(--jv-secondary, #0f766e);
      }
      .color-success {
        --accent: var(--jv-success, #15803d);
      }
      .color-warning {
        --accent: var(--jv-warning, #b45309);
      }
      .color-danger {
        --accent: var(--jv-danger, #dc2626);
      }
      .color-info {
        --accent: var(--jv-info, #0369a1);
      }

      .column.target {
        border-color: var(--jv-primary, #4338ca);
      }

      header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 0.875rem 0.5rem;
      }

      header::before {
        content: '';
        flex: none;
        width: 8px;
        height: 8px;
        background: var(--accent);
        border-radius: 50%;
      }

      h3 {
        min-width: 0;
        margin: 0;
        font-size: 0.875rem;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .count {
        flex: none;
        margin-left: auto;
        padding: 0.0625rem 0.5rem;
        font-size: 0.75rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface, #ffffff);
        border-radius: var(--jv-radius-pill, 9999px);
      }

      .count.over {
        color: var(--jv-danger, #dc2626);
        background: var(--jv-danger-soft, #fef2f2);
      }

      .list {
        flex: 1 1 auto;
        min-height: 4.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin: 0;
        padding: 0.25rem 0.625rem 0.625rem;
        list-style: none;
        overflow-y: auto;
        overscroll-behavior-y: contain;
      }

      .card {
        flex: none;
        padding: 0.75rem;
        font-size: 0.875rem;
        line-height: 1.4;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
        box-shadow: var(--jv-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));
        cursor: pointer;
        outline: none;
        -webkit-touch-callout: none;
        transition: border-color var(--jv-transition-fast, 140ms ease);
      }

      .image {
        display: block;
        width: calc(100% + 1.5rem);
        aspect-ratio: 16 / 9;
        margin: -0.75rem -0.75rem 0.625rem;
        object-fit: cover;
        background: var(--jv-surface-alt, #f1f5f9);
        border-radius: var(--jv-radius-md, 8px) var(--jv-radius-md, 8px) 0 0;
      }

      .card.movable {
        user-select: none;
        -webkit-user-select: none;
      }

      .card:hover {
        border-color: var(--jv-border-strong, #cbd5e1);
      }

      .card:focus-visible {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .card.moving {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
      }

      .dragging,
      .dragging * {
        cursor: grabbing !important;
      }

      .name {
        font-weight: 600;
        overflow-wrap: anywhere;
      }

      .description {
        margin-top: 0.25rem;
        font-size: 0.8125rem;
        color: var(--jv-ink-muted, #475569);
        overflow-wrap: anywhere;
      }

      .tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        margin-top: 0.5rem;
      }

      .foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        margin-top: 0.625rem;
        font-size: 0.78rem;
        color: var(--jv-ink-muted, #475569);
      }

      .foot jv-avatar {
        margin-left: auto;
      }

      .empty {
        margin: auto;
        font-size: 0.8125rem;
        color: var(--jv-ink-muted, #475569);
      }

      .add {
        appearance: none;
        flex: none;
        display: flex;
        align-items: center;
        gap: 0.375rem;
        margin: 0 0.625rem 0.625rem;
        padding: 0.4375rem 0.5rem;
        font: inherit;
        font-size: 0.8125rem;
        font-weight: 500;
        color: var(--jv-ink-muted, #475569);
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .add:hover {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface, #ffffff);
      }
    `,
  ];

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stop();
    this.preview = null;
    this.lifted = '';
  }

  protected updated(_changed: PropertyValues<this>): void {
    if (!this.focusId) return;
    const card = this.elementOf(this.focusId);
    this.focusId = '';
    card?.focus();
    card?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  private elementOf(id: string): HTMLElement | undefined {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('.card')].find((c) => c.dataset.id === id);
  }

  private canMove(card: JvKanbanCard): boolean {
    return !this.readonly && !card.locked;
  }

  // ---------- Cambios ----------

  /** Aplica el orden provisional, si la aplicación no lo cancela. */
  private commit(id: string) {
    const next = this.preview;
    this.preview = null;
    const before = this.cards.find((c) => c.id === id);
    const card = next?.find((c) => c.id === id);
    if (!next || next === this.cards || !before || !card) return;
    const detail: JvKanbanMoveDetail = {
      card,
      from: before.column,
      to: card.column,
      index: cardsIn(next, card.column).indexOf(card),
      cards: [...next],
    };
    const event = emitEvent<JvKanbanMoveDetail>(this, 'jv-card-move', detail, { cancelable: true });
    if (!event.defaultPrevented) this.cards = detail.cards;
  }

  private place(id: string, column: string, index: number) {
    this.preview = moveCard(this.preview ?? this.cards, id, column, index);
  }

  // ---------- Ratón y dedo ----------

  private startDrag(e: PointerEvent, card: JvKanbanCard) {
    this.ignoreClick = false;
    if (e.button !== 0 || !this.canMove(card) || this.lifted || this.drag) return;
    const touch = e.pointerType === 'touch';
    this.drag = { id: card.id, x: e.clientX, y: e.clientY, active: false, touch };
    if (touch) {
      // Un toque rápido es un clic y arrastrar es el scroll: solo se coge si se mantiene pulsado.
      this.press = setTimeout(() => {
        if (this.drag) this.drag = { ...this.drag, active: true };
      }, LONG_PRESS);
    }
    window.addEventListener('pointermove', this.moveDrag);
    window.addEventListener('pointerup', this.drop);
    window.addEventListener('pointercancel', this.cancel);
    window.addEventListener('keydown', this.escape, true);
    window.addEventListener('contextmenu', this.holdScroll);
  }

  private holdScroll = (e: Event) => {
    if (this.drag?.active && e.cancelable) e.preventDefault();
  };

  /**
   * Va en cada tarjeta desde el principio: el navegador decide si el toque es un scroll con los
   * listeners que hay al empezar, y la tarjeta tocada lo recibe aunque se pinte en otra columna.
   */
  private readonly holdTouch = { handleEvent: this.holdScroll, passive: false };

  private moveDrag = (e: PointerEvent) => {
    const drag = this.drag!;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < (drag.touch ? 10 : 5)) return;
      if (drag.touch) return this.stop();
      this.drag = { ...drag, active: true };
    }
    this.point = { x: e.clientX, y: e.clientY };
    this.scroller ??= setInterval(() => {
      if (this.autoScroll()) this.follow();
    }, 16);
    this.follow();
  };

  /** Lleva la tarjeta al hueco que hay bajo el puntero. */
  private follow() {
    const { x, y } = this.point;
    const lists = [...this.renderRoot.querySelectorAll<HTMLElement>('.list')];
    if (!lists.length) return;
    const away = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return Math.max(r.left - x, 0, x - r.right);
    };
    const list = lists.reduce((best, el) => (away(el) < away(best) ? el : best));
    const others = [...list.querySelectorAll<HTMLElement>('.card')].filter((c) => c.dataset.id !== this.drag!.id);
    const index = others.filter((c) => {
      const r = c.getBoundingClientRect();
      return y > r.top + r.height / 2;
    }).length;
    this.place(this.drag!.id, list.dataset.column!, index);
  }

  /** Desplaza el tablero o la columna si el puntero está junto a su borde. */
  private autoScroll(): boolean {
    const { x, y } = this.point;
    let moved = false;
    const scroll = (el: HTMLElement, side: 'scrollLeft' | 'scrollTop', by: number) => {
      const before = el[side];
      el[side] += by;
      moved ||= el[side] !== before;
    };
    const board = this.renderRoot.querySelector<HTMLElement>('.board')!;
    const b = board.getBoundingClientRect();
    if (x > b.right - 32) scroll(board, 'scrollLeft', 8);
    else if (x < b.left + 32) scroll(board, 'scrollLeft', -8);
    for (const list of this.renderRoot.querySelectorAll<HTMLElement>('.list')) {
      const r = list.getBoundingClientRect();
      if (x < r.left || x > r.right) continue;
      if (y > r.bottom - 28) scroll(list, 'scrollTop', 6);
      else if (y < r.top + 28) scroll(list, 'scrollTop', -6);
    }
    return moved;
  }

  private stop() {
    clearTimeout(this.press);
    this.drag = null;
    window.removeEventListener('pointermove', this.moveDrag);
    window.removeEventListener('pointerup', this.drop);
    window.removeEventListener('pointercancel', this.cancel);
    window.removeEventListener('keydown', this.escape, true);
    clearInterval(this.scroller);
    this.scroller = undefined;
    window.removeEventListener('contextmenu', this.holdScroll);
  }

  private drop = () => {
    const drag = this.drag!;
    this.stop();
    if (!drag.active) return;
    this.skipClick();
    this.commit(drag.id);
  };

  /** El navegador lanza un clic al soltar tras arrastrar: ese no cuenta. */
  private skipClick() {
    this.ignoreClick = true;
    setTimeout(() => (this.ignoreClick = false));
  }

  private cancel = () => {
    this.stop();
    this.preview = null;
  };

  private escape = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    this.cancel();
    this.ignoreClick = true;
    window.addEventListener('pointerup', () => setTimeout(() => (this.ignoreClick = false)), { once: true });
  };

  // ---------- Teclado ----------

  private handleKeyDown(e: KeyboardEvent, card: JvKanbanCard) {
    // Teclas para lo que haya dentro de una tarjeta propia (un botón, un menú).
    if (e.target !== e.currentTarget) return;
    const t = this.i18n.t.kanban;
    if (e.key === 'Enter' && !this.lifted) {
      e.preventDefault();
      this.open(card);
    } else if (e.key === ' ' || (e.key === 'Enter' && this.lifted)) {
      e.preventDefault();
      if (!this.canMove(card)) return;
      if (this.lifted) {
        this.lifted = '';
        this.commit(card.id);
        this.message = t.dropped(card.title);
      } else {
        this.lifted = card.id;
        this.message = t.lifted(card.title);
      }
      this.focusId = card.id;
    } else if (e.key === 'Escape' && this.lifted) {
      e.preventDefault();
      e.stopPropagation();
      this.release();
      this.message = t.cancelled;
      this.focusId = card.id;
    } else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      if (this.lifted) this.moveLifted(e.key, card);
      else this.moveFocus(e.key, card);
    }
  }

  private release() {
    this.lifted = '';
    this.preview = null;
  }

  private moveLifted(key: string, card: JvKanbanCard) {
    const cards = this.preview ?? this.cards;
    const index = cardsIn(cards, card.column).findIndex((c) => c.id === card.id);
    const at = this.columns.findIndex((c) => c.id === card.column);
    const side = { ArrowLeft: -1, ArrowRight: 1 }[key];
    const column = side ? this.columns[at + side] : this.columns[at];
    if (!column) return;
    this.place(card.id, column.id, side ? index : index + (key === 'ArrowDown' ? 1 : -1));
    const placed = cardsIn(this.preview!, column.id);
    this.message = this.i18n.t.kanban.moved(column.title, placed.findIndex((c) => c.id === card.id) + 1, placed.length);
    this.focusId = card.id;
  }

  private moveFocus(key: string, card: JvKanbanCard) {
    const index = cardsIn(this.cards, card.column).indexOf(card);
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      this.elementOf(cardsIn(this.cards, card.column)[index + (key === 'ArrowDown' ? 1 : -1)]?.id)?.focus();
      return;
    }
    // Salta las columnas vacías.
    const side = key === 'ArrowRight' ? 1 : -1;
    for (let i = this.columns.findIndex((c) => c.id === card.column) + side; this.columns[i]; i += side) {
      const cards = cardsIn(this.cards, this.columns[i].id);
      if (!cards.length) continue;
      this.elementOf(cards[Math.min(index, cards.length - 1)].id)?.focus();
      return;
    }
  }

  private open(card: JvKanbanCard) {
    if (!this.ignoreClick) emitEvent(this, 'jv-card-click', { card });
  }

  // ---------- Render ----------

  private renderDefault(card: JvKanbanCard) {
    return html`
      ${card.image ? html`<img class="image" src=${card.image} alt="" loading="lazy" draggable="false" />` : nothing}
      <div class="name">${card.title}</div>
      ${card.description ? html`<div class="description">${card.description}</div>` : nothing}
      ${card.tags?.length
        ? html`<div class="tags">${card.tags.map((tag) => html`<jv-badge variant="neutral" size="sm">${tag}</jv-badge>`)}</div>`
        : nothing}
      ${card.meta || card.assignee
        ? html`<div class="foot">
            ${card.meta ? html`<span>${card.meta}</span>` : nothing}
            ${card.assignee
              ? html`<jv-avatar size="xs" shape="circle" name=${card.assignee} title=${card.assignee}></jv-avatar>`
              : nothing}
          </div>`
        : nothing}
    `;
  }

  private renderItem(card: JvKanbanCard) {
    const moving = (this.drag?.active && this.drag.id === card.id) || this.lifted === card.id;
    const movable = this.canMove(card);
    return html`<li
      class="card ${movable ? 'movable' : ''} ${moving ? 'moving' : ''}"
      tabindex="0"
      data-id=${card.id}
      aria-describedby=${movable ? 'help' : nothing}
      @click=${() => this.open(card)}
      @touchmove=${this.holdTouch}
      @pointerdown=${(e: PointerEvent) => this.startDrag(e, card)}
      @keydown=${(e: KeyboardEvent) => this.handleKeyDown(e, card)}
      @focusout=${() => {
        // Al irse a otra parte con una tarjeta cogida, se deja donde estaba.
        if (this.lifted === card.id && !this.focusId) setTimeout(() => this.lifted && !this.shadowRoot!.activeElement && this.release());
      }}
    >
      ${this.renderCard ? this.renderCard(card) : this.renderDefault(card)}
    </li>`;
  }

  private renderColumn(column: JvKanbanColumn, cards: readonly JvKanbanCard[]) {
    const t = this.i18n.t.kanban;
    const own = cardsIn(cards, column.id);
    const over = column.limit !== undefined && own.length > column.limit;
    const target = Boolean(this.drag?.active) && own.some((c) => c.id === this.drag!.id);
    return html`<section
      class="column ${column.color ? `color-${column.color}` : ''} ${target ? 'target' : ''}"
      aria-label="${column.title}, ${t.count(own.length)}"
    >
      <header>
        <h3>${column.title}</h3>
        <span class="count ${over ? 'over' : ''}" aria-hidden="true" title=${over ? t.over : ''}
          >${own.length}${column.limit === undefined ? '' : ` / ${column.limit}`}</span
        >
      </header>
      <ul class="list" data-column=${column.id}>
        ${repeat(
          own,
          (c) => c.id,
          (c) => this.renderItem(c)
        )}
        ${own.length ? nothing : html`<li class="empty">${t.empty}</li>`}
      </ul>
      ${this.addable
        ? html`<button
            type="button"
            class="add jv-focus-ring"
            aria-label="${t.add}: ${column.title}"
            @click=${() => emitEvent(this, 'jv-card-add', { column: column.id })}
          ><jv-icon name="plus" size="sm"></jv-icon>${t.add}</button>`
        : nothing}
    </section>`;
  }

  render() {
    const cards = this.preview ?? this.cards;
    return html`
      <div class="board ${this.drag?.active ? 'dragging' : ''}">${this.columns.map((c) => this.renderColumn(c, cards))}</div>
      <span id="help" hidden>${this.i18n.t.kanban.help}</span>
      <div class="jv-sr-only" role="status">${this.message}</div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-kanban': JvKanban;
  }
}
