import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { I18nController } from '../../i18n/config.js';
import { menuStyles } from '../../styles/field.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { FloatingController } from '../../utils/floating.js';
import { normalizeText } from '../table/table-pipeline.js';
import '../avatar/jv-avatar.js';
import '../icon/jv-icon.js';
import '../tooltip/jv-tooltip.js';

/** Un contexto que se puede elegir: una marca, un cliente, una sede… */
export interface JvContextItem {
  id: string;
  label: string;
  /** Segunda línea: país, tipo, número de cuenta… */
  description?: string;
  /** Imagen del logotipo. Sin ella, sus iniciales. */
  logo?: string;
}

export interface JvContextChangeDetail {
  value: string;
  item: JvContextItem;
}

interface Row {
  item: JvContextItem;
  section: 'recent' | 'favorites' | 'all' | 'results';
}

/**
 * Selector del contexto de trabajo (marca, cliente, sede) para la cabecera de `jv-sidebar`: muestra
 * el actual y, al pulsarlo, un panel con buscador, los recientes, los favoritos y el resto.
 * Pensado para «elegir, trabajar, cambiar»: no es un campo de formulario.
 *
 * Emite `jv-change` (cancelable: si hay cambios sin guardar, cancélalo, pregunta y cambia `value`
 * tú). Con `storage-key` recuerda los recientes y favoritos en este navegador. En modo `compact`,
 * un tooltip con el nombre y la descripción evita confundir logotipos o iniciales parecidos.
 */
@customElement('jv-context-switcher')
export class JvContextSwitcher extends LitElement {
  private readonly i18n = new I18nController(this);

  @property({ attribute: false }) items: JvContextItem[] = [];
  /** `id` del contexto actual. */
  @property({ type: String, reflect: true }) value = '';
  /** Qué se elige («Marca», «Cliente»): aparece sobre el nombre y en el panel. */
  @property({ type: String }) label = '';
  /** Solo el logotipo, para la barra contraída (slot `header-collapsed`). */
  @property({ type: Boolean, reflect: true }) compact = false;
  /** Permite marcar favoritos con la estrella. */
  @property({ type: Boolean }) favoritable = false;
  /** `id` de los favoritos. */
  @property({ attribute: false }) favorites: string[] = [];
  /** `id` de los usados hace poco, del más reciente al más antiguo. Se actualiza al elegir. */
  @property({ attribute: false }) recent: string[] = [];
  /** Cuántos recientes se muestran. */
  @property({ type: Number, attribute: 'max-recent' }) maxRecent = 4;
  /** Clave para guardar recientes y favoritos en `localStorage`. Sin ella, no se guardan. */
  @property({ type: String, attribute: 'storage-key' }) storageKey = '';
  /** Letra que, con Ctrl (⌘ en Mac), abre el panel desde cualquier sitio. */
  @property({ type: String }) hotkey = '';
  /** Abierto. */
  @property({ type: Boolean, reflect: true }) open = false;

  @state() private query = '';
  @state() private activeIndex = 0;

  @query('.trigger') private trigger!: HTMLButtonElement | null;
  @query('.menu') private panel!: HTMLElement | null;
  @query('.search') private search!: HTMLInputElement | null;

  private readonly floating = new FloatingController(this);

  static styles = [
    baseStyles,
    menuStyles,
    css`
      :host,
      jv-tooltip {
        display: block;
        min-width: 0;
      }

      .trigger {
        appearance: none;
        display: flex;
        align-items: center;
        gap: 0.65rem;
        width: 100%;
        min-width: 0;
        padding: 0.4rem 0.5rem;
        font: inherit;
        text-align: left;
        color: var(--jv-ink, #0f172a);
        background: none;
        border: var(--jv-border-width, 1px) solid transparent;
        border-radius: var(--jv-radius-md, 8px);
        cursor: pointer;
        transition: background-color var(--jv-transition-fast, 140ms ease);
      }

      .trigger:hover,
      :host([open]) .trigger {
        background: var(--jv-surface-alt, #f1f5f9);
        border-color: var(--jv-border-color, #e2e8f0);
      }

      :host([compact]) .trigger {
        justify-content: center;
        padding: 0.25rem;
      }

      .text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        line-height: 1.25;
      }

      .kind {
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--jv-ink-subtle, #64748b);
      }

      .name {
        font-size: 0.9rem;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .updown {
        flex-shrink: 0;
        color: var(--jv-ink-subtle, #64748b);
      }

      .menu {
        width: 20rem;
        max-width: calc(100vw - 16px);
      }

      .list {
        max-height: var(--jv-context-switcher-height, min(24rem, 60vh));
      }

      .search-wrap {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.6rem 0.75rem;
        border-bottom: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        color: var(--jv-ink-subtle, #64748b);
      }

      .search {
        flex: 1;
        min-width: 0;
        padding: 0.2rem 0;
        font: inherit;
        font-size: 0.9rem;
        color: var(--jv-ink, #0f172a);
        background: none;
        border: none;
        outline: none;
      }

      .search::placeholder {
        color: var(--jv-ink-subtle, #64748b);
      }

      .option .check {
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
      }

      .star {
        appearance: none;
        display: inline-flex;
        padding: 0.2rem;
        color: var(--jv-ink-subtle, #64748b);
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
        opacity: 0;
      }

      .option:hover .star,
      .option.active .star,
      .star.on {
        opacity: 1;
      }

      .star.on {
        color: var(--jv-warning, #d97706);
      }

      .star:hover {
        background: var(--jv-border-color, #e2e8f0);
      }

      .foot {
        display: flex;
        justify-content: flex-end;
        gap: 0.35rem;
        padding: 0.45rem 0.75rem;
        font-size: 0.75rem;
        color: var(--jv-ink-subtle, #64748b);
        border-top: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
      }

      kbd {
        padding: 0 0.3rem;
        font-family: var(--jv-font-mono, monospace);
        font-size: 0.7rem;
        background: var(--jv-surface-alt, #f1f5f9);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: 4px;
      }

      @media (hover: none) {
        .star {
          opacity: 1;
        }
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.restore();
    document.addEventListener('click', this.handleOutsideClick);
    window.addEventListener('keydown', this.handleHotkey);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('click', this.handleOutsideClick);
    window.removeEventListener('keydown', this.handleHotkey);
    this.open = false;
  }

  /** Abre el panel con el buscador listo. */
  public show(): void {
    this.setOpen(true);
  }

  public hide(): void {
    this.setOpen(false);
  }

  get selectedItem(): JvContextItem | undefined {
    return this.items.find((i) => i.id === this.value);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('storageKey') && this.hasUpdated) this.restore();
  }

  protected updated(changed: PropertyValues): void {
    if (!this.open || !this.panel || !this.trigger) {
      this.floating.hide();
      return;
    }
    this.floating.show(this.trigger, this.panel, {
      placement: this.compact ? 'side' : 'below',
      gap: 6,
      scroller: this.panel.querySelector<HTMLElement>('.list'),
      onDetach: () => this.setOpen(false),
    });
    if (changed.has('open')) this.search?.focus();
    if (changed.has('activeIndex') || changed.has('query')) {
      this.renderRoot.querySelector('.option.active')?.scrollIntoView({ block: 'nearest' });
    }
  }

  /** Lo que se ve en la lista, en orden: buscando, los resultados; si no, por secciones. */
  private get rows(): Row[] {
    const byId = new Map(this.items.map((i) => [i.id, i]));
    const q = normalizeText(this.query.trim());
    if (q) {
      return this.sorted(
        this.items.filter((i) => normalizeText(`${i.label} ${i.description ?? ''}`).includes(q))
      ).map((item) => ({ item, section: 'results' }));
    }
    const seen = new Set<string>();
    const take = (ids: string[], section: Row['section'], max = Infinity): Row[] => {
      const out: Row[] = [];
      for (const id of ids) {
        const item = byId.get(id);
        if (!item || seen.has(id) || out.length >= max) continue;
        seen.add(id);
        out.push({ item, section });
      }
      return out;
    };
    const recent = take(this.recent, 'recent', this.maxRecent);
    const favorites = take(
      this.sorted(this.favorites.map((id) => byId.get(id)).filter((i): i is JvContextItem => !!i)).map((i) => i.id),
      'favorites'
    );
    const rest = take(
      this.sorted(this.items).map((i) => i.id),
      'all'
    );
    return [...recent, ...favorites, ...rest];
  }

  private sorted(items: JvContextItem[]): JvContextItem[] {
    return [...items].sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));
  }

  private setOpen(open: boolean, returnFocus = false) {
    if (open === this.open) return;
    this.open = open;
    if (open) {
      this.query = '';
      const current = this.rows.findIndex((r) => r.item.id === this.value);
      this.activeIndex = Math.max(0, current);
    } else if (returnFocus) this.trigger?.focus();
    emitEvent(this, 'jv-toggle', { open });
  }

  private choose(item: JvContextItem) {
    if (item.id === this.value) {
      this.setOpen(false, true);
      return;
    }
    const event = emitEvent<JvContextChangeDetail>(this, 'jv-change', { value: item.id, item }, { cancelable: true });
    this.setOpen(false, true);
    if (event.defaultPrevented) return;
    this.value = item.id;
    this.recent = [item.id, ...this.recent.filter((id) => id !== item.id)].slice(0, Math.max(this.maxRecent, 10));
    this.persist();
  }

  private toggleFavorite(e: Event, item: JvContextItem) {
    e.stopPropagation();
    const on = this.favorites.includes(item.id);
    this.favorites = on ? this.favorites.filter((id) => id !== item.id) : [...this.favorites, item.id];
    this.persist();
    emitEvent(this, 'jv-favorites-change', { favorites: this.favorites });
    this.search?.focus();
  }

  private restore() {
    if (!this.storageKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(this.storageKey) ?? 'null') as {
        recent?: unknown;
        favorites?: unknown;
      } | null;
      const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : null);
      if (!this.recent.length) this.recent = ids(saved?.recent) ?? [];
      if (!this.favorites.length) this.favorites = ids(saved?.favorites) ?? [];
    } catch {
      /* sin almacenamiento o con datos viejos: se empieza de cero */
    }
  }

  private persist() {
    if (!this.storageKey) return;
    try {
      localStorage.setItem(this.storageKey, JSON.stringify({ recent: this.recent, favorites: this.favorites }));
    } catch {
      /* almacenamiento lleno o bloqueado */
    }
  }

  private handleOutsideClick = (e: MouseEvent) => {
    if (this.open && !e.composedPath().includes(this)) this.setOpen(false);
  };

  private handleHotkey = (e: KeyboardEvent) => {
    if (!this.hotkey || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    if (e.key.toLowerCase() !== this.hotkey.toLowerCase()) return;
    e.preventDefault();
    if (this.open) this.setOpen(false, true);
    else this.setOpen(true);
  };

  private handleSearchKey(e: KeyboardEvent) {
    const rows = this.rows;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!rows.length) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      this.activeIndex = (this.activeIndex + step + rows.length) % rows.length;
    } else if (e.key === 'Home' || e.key === 'End') {
      if (!rows.length) return;
      e.preventDefault();
      this.activeIndex = e.key === 'Home' ? 0 : rows.length - 1;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const row = rows[this.activeIndex];
      if (row) this.choose(row.item);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.setOpen(false, true);
    } else if (e.key === 'Tab') {
      this.setOpen(false);
    }
  }

  private renderLogo(item: JvContextItem | undefined, size: 'sm' | 'md') {
    return html`<jv-avatar size=${size} shape="rounded" name=${item?.label ?? '?'} src=${item?.logo ?? ''}></jv-avatar>`;
  }

  private renderPanel() {
    const t = this.i18n.t.switcher;
    const rows = this.rows;
    const titles: Record<Row['section'], string> = {
      recent: t.recent,
      favorites: t.favorites,
      all: t.all,
      results: '',
    };
    const active = Math.min(this.activeIndex, rows.length - 1);
    const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
    return html`<div class="menu" popover="manual">
      <div class="search-wrap">
        <jv-icon name="search" size="16"></jv-icon>
        <input
          class="search"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="list"
          aria-autocomplete="list"
          aria-activedescendant=${rows.length ? `opt-${active}` : nothing}
          aria-label=${t.search(this.label)}
          placeholder=${t.search(this.label)}
          autocomplete="off"
          spellcheck="false"
          .value=${this.query}
          @input=${(e: Event) => {
            this.query = (e.target as HTMLInputElement).value;
            this.activeIndex = 0;
          }}
          @keydown=${this.handleSearchKey}
        />
      </div>
      <div class="list" id="list" role="listbox" aria-label=${this.label || t.label}>
        ${rows.length
          ? rows.map((row, i) => {
              const first = i === 0 || rows[i - 1].section !== row.section;
              const { item } = row;
              const selected = item.id === this.value;
              const fav = this.favorites.includes(item.id);
              return html`${first && titles[row.section]
                  ? html`<div class="group-title" role="presentation">${titles[row.section]}</div>`
                  : nothing}
                <div
                  id="opt-${i}"
                  class="option ${i === active ? 'active' : ''} ${selected ? 'selected' : ''}"
                  role="option"
                  aria-selected=${selected ? 'true' : 'false'}
                  @mousemove=${() => (this.activeIndex = i)}
                  @click=${() => this.choose(item)}
                >
                  ${this.renderLogo(item, 'sm')}
                  <span class="body"
                    ><span class="title">${item.label}</span>${item.description ? html`<span class="desc">${item.description}</span>` : nothing}</span
                  >
                  ${this.favoritable
                    ? html`<button
                        type="button"
                        class="star ${fav ? 'on' : ''}"
                        tabindex="-1"
                        aria-pressed=${fav ? 'true' : 'false'}
                        aria-label=${fav ? t.unfavorite(item.label) : t.favorite(item.label)}
                        @click=${(e: Event) => this.toggleFavorite(e, item)}
                      >
                        <jv-icon name="star" size="15"></jv-icon>
                      </button>`
                    : nothing}
                  ${selected ? html`<jv-icon class="check" name="check" size="16"></jv-icon>` : nothing}
                </div>`;
            })
          : html`<div class="notice">${this.i18n.t.select.noResults}</div>`}
      </div>
      ${this.hotkey
        ? html`<div class="foot" aria-hidden="true">
            <kbd>${isMac ? '⌘' : 'Ctrl'}</kbd><kbd>${this.hotkey.toUpperCase()}</kbd>${t.hotkey}
          </div>`
        : nothing}
    </div>`;
  }

  render() {
    const t = this.i18n.t.switcher;
    const item = this.selectedItem;
    const name = item?.label ?? t.none;
    // Compacto solo se ve el logotipo: el tooltip dice cuál es.
    const tip = this.compact ? [`${this.label ? `${this.label}: ` : ''}${name}`, item?.description].filter(Boolean).join(' · ') : '';
    return html`
      <jv-tooltip placement=${this.compact ? 'right' : 'top'} text=${tip} ?disabled=${!tip || this.open}>
      <button
        type="button"
        class="trigger jv-focus-ring"
        aria-haspopup="listbox"
        aria-expanded=${this.open ? 'true' : 'false'}
        aria-label=${t.change(this.label, name)}
        @click=${() => this.setOpen(!this.open)}
      >
        ${this.renderLogo(item, this.compact ? 'sm' : 'md')}
        ${this.compact
          ? nothing
          : html`<span class="text">
                ${this.label ? html`<span class="kind">${this.label}</span>` : nothing}
                <span class="name">${name}</span>
              </span>
              <jv-icon class="updown" name="chevrons-up-down" size="16"></jv-icon>`}
      </button>
      </jv-tooltip>
      ${this.open ? this.renderPanel() : nothing}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-context-switcher': JvContextSwitcher;
  }
}
