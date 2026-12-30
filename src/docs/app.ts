import { version } from '../../package.json';
import { LitElement, css, html, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { baseStyles } from '../styles/shared.js';
import { toggleTheme, getTheme, type JvThemeMode } from '../utils/theme.js';
import { jvToast } from '../components/alert/jv-alert.js';
import { ALL_STORIES, type ComponentStory } from './stories.js';
import { COMPONENT_GROUPS, DOC_LINKS, EXAMPLES, groupOf } from './menu.js';
import './install-view.js';
import './tokens-view.js';
import './theme-view.js';
import './templates-view.js';
import './autoplay-view.js';
import { AUTOPLAY } from './autoplay/meta.js';
import { DEFAULT_THEME, setDocsTheme } from './docs-theme.js';
import logo from './brand/favicon.svg';

type PageId = 'install' | 'theme' | 'tokens' | string;


@customElement('jv-docs-app')
export class JvDocsApp extends LitElement {
  @state() private activePage: PageId = 'install';
  @state() private searchQuery = '';
  @state() private theme: JvThemeMode = 'light';
  @state() private codeLang: 'html' | 'angular' = 'angular';
  @state() private storyArgs: Record<string, Record<string, unknown>> = {};
  @state() private eventLogs: Array<{ time: string; name: string; detail: string }> = [];
  /** Grupos del menú abiertos a mano; el de la página activa se abre solo. */
  @state() private openGroups = new Set<string>();

  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        min-height: 100vh;
        background: var(--jv-bg);
        color: var(--jv-ink);
      }

      .layout {
        display: grid;
        grid-template-columns: 270px 1fr;
        min-height: 100vh;
      }

      @media (max-width: 880px) {
        .layout {
          grid-template-columns: 1fr;
        }
        .sidebar {
          border-right: none !important;
          border-bottom: 1px solid var(--jv-border-color);
        }
      }

      .sidebar {
        background: var(--jv-surface);
        border-right: 1px solid var(--jv-border-color);
        padding: 1.25rem 1rem;
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }

      .logo {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0 0.25rem;
      }

      .logo-title {
        font-size: 1.05rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .logo-title img {
        width: 26px;
        height: 26px;
      }

      .nav-group-title {
        appearance: none;
        width: 100%;
        border: none;
        background: none;
        font-family: inherit;
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        border-radius: var(--jv-radius-sm);
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--jv-ink-subtle);
        padding: 0 0.5rem;
        margin: 0 0 0.35rem;
      }

      .nav-group-title.static {
        cursor: default;
      }

      .nav-list[hidden] {
        display: none;
      }

      .nav-group-title:not(.static):hover {
        color: var(--jv-ink);
      }

      .nav-group-title:focus-visible {
        outline: 2px solid var(--jv-primary);
        outline-offset: 1px;
      }

      .nav-group-title .count {
        font-weight: 500;
        letter-spacing: 0;
        opacity: 0.8;
      }

      .nav-group-title jv-icon {
        transition: transform 0.15s ease;
      }

      .nav-group-title[aria-expanded='true'] jv-icon {
        transform: rotate(90deg);
      }

      .nav-list {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
      }

      .nav-item {
        appearance: none;
        width: 100%;
        text-align: left;
        border: none;
        background: transparent;
        color: var(--jv-ink-muted);
        font-family: inherit;
        font-size: 0.85rem;
        font-weight: 500;
        padding: 0.45rem 0.65rem;
        border-radius: var(--jv-radius-sm);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .nav-item:hover {
        background: var(--jv-surface-alt);
        color: var(--jv-ink);
      }

      .nav-item.active {
        background: var(--jv-primary-soft);
        color: var(--jv-primary-text);
        font-weight: 600;
      }

      .main-area {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .topbar {
        position: sticky;
        top: 0;
        z-index: 50;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.875rem 1.75rem;
        background: var(--jv-surface);
        border-bottom: 1px solid var(--jv-border-color);
      }

      .breadcrumb {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.85rem;
        color: var(--jv-ink-muted);
      }

      .breadcrumb strong {
        color: var(--jv-ink);
      }

      .content {
        padding: 1.75rem;
        max-width: 1020px;
        width: 100%;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .story-header {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
      }

      .story-header h2 {
        margin: 0 0 0.35rem;
        font-size: 1.5rem;
        font-weight: 700;
        letter-spacing: -0.02em;
      }

      .story-header p {
        margin: 0;
        color: var(--jv-ink-muted);
        font-size: 0.9375rem;
      }

      .canvas {
        padding: 2.25rem 1.5rem;
        background: var(--jv-bg);
        border: 1px solid var(--jv-border-color);
        border-radius: var(--jv-radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 150px;
      }

      .controls-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 1rem;
        padding-top: 0.25rem;
      }

      .code-pre {
        background: #0f172a;
        color: #e2e8f0;
        padding: 1rem;
        border-radius: var(--jv-radius-md);
        font-family: var(--jv-font-mono);
        font-size: 0.8125rem;
        line-height: 1.55;
        overflow-x: auto;
        margin: 0.75rem 0 0;
      }

      .events-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        align-items: center;
        margin-top: 0.75rem;
        font-size: 0.8rem;
        color: var(--jv-ink-muted);
      }

      .preset-dots {
        display: flex;
        align-items: center;
        gap: 0.4rem;
      }

      .dot-btn {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid var(--jv-surface);
        box-shadow: 0 0 0 1px var(--jv-border-strong);
        cursor: pointer;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.theme = getTheme();
    const initial: Record<string, Record<string, unknown>> = {};
    for (const s of ALL_STORIES) {
      initial[s.id] = { ...s.defaultArgs };
    }
    this.storyArgs = initial;
  }

  private getCurrentStory(): ComponentStory | undefined {
    return ALL_STORIES.find((s) => s.id === this.activePage);
  }

  private selectPage(id: PageId) {
    this.activePage = id;
    const group = groupOf(id);
    if (group && !this.openGroups.has(group)) this.openGroups = new Set(this.openGroups).add(group);
    this.eventLogs = [];
  }

  private updateArg = (storyId: string, key: string, val: unknown) => {
    this.storyArgs = {
      ...this.storyArgs,
      [storyId]: {
        ...(this.storyArgs[storyId] || {}),
        [key]: val,
      },
    };
  };

  private logEvent = (name: string, detail?: unknown) => {
    const time = new Date().toLocaleTimeString();
    const entry = {
      time,
      name,
      detail: detail !== undefined ? JSON.stringify(detail) : '',
    };
    this.eventLogs = [entry, ...this.eventLogs.slice(0, 4)];
  };

  private handleThemeToggle() {
    this.theme = toggleTheme();
  }

  private applyPreset(primary: string, secondary: string) {
    setDocsTheme({ ...DEFAULT_THEME, primary, secondary });
    jvToast({ title: 'Tema actualizado', message: `Primario: ${primary}`, variant: 'info', duration: 1800 });
  }

  private copySnippet(code: string) {
    navigator.clipboard?.writeText(code);
    jvToast({ title: 'Código copiado', message: 'Snippet listo para pegar.', variant: 'success', duration: 2000 });
  }

  private renderSidebar() {
    const q = this.searchQuery.trim().toLowerCase();
    const filtered = ALL_STORIES.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q) ||
        groupOf(s.id).toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );

    return html`
      <aside class="sidebar">
        <div class="logo">
          <h1 class="logo-title"><img src=${logo} alt="" />jv-ui-kit</h1>
          <jv-badge variant="primary" size="sm">v${version}</jv-badge>
        </div>

        <jv-input
          size="sm"
          placeholder="Buscar componente..."
          .value=${this.searchQuery}
          clearable
          @jv-input=${(e: CustomEvent<{ value: string }>) => (this.searchQuery = e.detail.value)}
        ></jv-input>

        ${q
          ? nothing
          : html`
              <div>
                <div class="nav-group-title static">Documentación</div>
                <div class="nav-list">${DOC_LINKS.map((l) => this.renderLink(l.id, l.title))}</div>
              </div>
              <div>
                <div class="nav-group-title static">Dashboards</div>
                <div class="nav-list">${EXAMPLES.map((e) => this.renderLink(e.id, e.title))}</div>
              </div>
            `}
        ${COMPONENT_GROUPS.map((group) => {
          const items = group.ids.map((id) => filtered.find((s) => s.id === id)).filter((s): s is ComponentStory => !!s);
          if (!items.length) return nothing;
          // Al buscar se ven todos los resultados, sin plegar.
          const open = Boolean(q) || this.openGroups.has(group.title);
          const listId = `group-${group.title.toLowerCase().replace(/[^a-z]+/g, '-')}`;
          return html`
            <div>
              <button
                type="button"
                class="nav-group-title"
                aria-expanded=${open ? 'true' : 'false'}
                aria-controls=${listId}
                @click=${() => this.toggleGroup(group.title)}
              >
                <span>${group.title} <span class="count">· ${items.length}</span></span>
                <jv-icon name="chevron-right" size="sm"></jv-icon>
              </button>
              <div class="nav-list" id=${listId} ?hidden=${!open}>
                ${items.map(
                  (story) => html`
                    <button
                      type="button"
                      class="nav-item ${this.activePage === story.id ? 'active' : ''}"
                      @click=${() => this.selectPage(story.id)}
                    >
                      <span>${story.title}</span>
                      <code style="font-size:0.7rem;opacity:0.7;">&lt;${story.tag}&gt;</code>
                    </button>
                  `
                )}
              </div>
            </div>
          `;
        })}
      </aside>
    `;
  }

  private renderLink(id: string, title: string) {
    return html`<button
      type="button"
      class="nav-item ${this.activePage === id ? 'active' : ''}"
      @click=${() => this.selectPage(id)}
    >
      ${title}
    </button>`;
  }

  private toggleGroup(title: string) {
    const next = new Set(this.openGroups);
    if (!next.delete(title)) next.add(title);
    this.openGroups = next;
  }

  private renderStory(story: ComponentStory) {
    const args = this.storyArgs[story.id] || story.defaultArgs;
    const code = story.getCode(args, this.codeLang);

    return html`
      <div class="story-header">
        <div>
          <h2>${story.title}</h2>
          <p>${story.description}</p>
        </div>
        <jv-badge variant="secondary">&lt;${story.tag}&gt;</jv-badge>
      </div>

      ${AUTOPLAY[story.id] ? html`<jv-docs-autoplay demo=${story.id} label=${story.title}></jv-docs-autoplay>` : nothing}

      <!-- Canvas & Controls -->
      <jv-card title="Canvas Interactivo" subtitle="Prueba las propiedades y eventos en tiempo real">
        <div slot="header-actions">
          <jv-button
            size="sm"
            variant="ghost"
            @jv-click=${() => (this.storyArgs = { ...this.storyArgs, [story.id]: { ...story.defaultArgs } })}
          >
            ↺ Reset
          </jv-button>
        </div>

        <div class="canvas">
          ${story.renderPreview(
            args,
            (k, v) => this.updateArg(story.id, k, v),
            this.logEvent
          )}
        </div>

        ${this.eventLogs.length > 0
          ? html`
              <div class="events-bar">
                <span>Últimos eventos:</span>
                ${this.eventLogs.map(
                  (ev) => html`<jv-badge variant="info" size="sm">${ev.name} ${ev.detail}</jv-badge>`
                )}
              </div>
            `
          : nothing}

        ${story.controls.length > 0
          ? html`
              <jv-divider label="Controles"></jv-divider>
              <div class="controls-grid">
                ${story.controls.map((ctrl) => {
                  if (ctrl.type === 'boolean') {
                    return html`
                      <jv-switch
                        size="sm"
                        label=${ctrl.label}
                        ?checked=${Boolean(args[ctrl.key])}
                        @jv-change=${(e: CustomEvent<{ checked: boolean }>) =>
                          this.updateArg(story.id, ctrl.key, e.detail.checked)}
                      ></jv-switch>
                    `;
                  }
                  if (ctrl.type === 'select') {
                    return html`
                      <jv-select
                        label=${ctrl.label}
                        value=${String(args[ctrl.key] ?? '')}
                        .options=${(typeof ctrl.options === 'function' ? ctrl.options(args) : ctrl.options).map((o) => ({ label: o || '(ninguno)', value: o }))}
                        @jv-change=${(e: CustomEvent<{ value: string }>) =>
                          this.updateArg(story.id, ctrl.key, e.detail.value)}
                      ></jv-select>
                    `;
                  }
                  return html`
                    <jv-input
                      size="sm"
                      label=${ctrl.label}
                      .value=${String(args[ctrl.key] ?? '')}
                      @jv-input=${(e: CustomEvent<{ value: string }>) =>
                        this.updateArg(story.id, ctrl.key, e.detail.value)}
                    ></jv-input>
                  `;
                })}
              </div>
            `
          : nothing}
      </jv-card>

      <!-- Code Snippet -->
      <jv-card title="Código de ejemplo" subtitle="Copia el snippet adaptado a tu proyecto">
        <div slot="header-actions" style="display:flex;gap:0.5rem;align-items:center;">
          <jv-button
            size="sm"
            variant=${this.codeLang === 'angular' ? 'primary' : 'neutral'}
            @jv-click=${() => (this.codeLang = 'angular')}
          >
            Angular
          </jv-button>
          <jv-button
            size="sm"
            variant=${this.codeLang === 'html' ? 'primary' : 'neutral'}
            @jv-click=${() => (this.codeLang = 'html')}
          >
            HTML
          </jv-button>
          <jv-button size="sm" variant="outline" @jv-click=${() => this.copySnippet(code)}>
            Copiar
          </jv-button>
        </div>
        <pre class="code-pre"><code>${code}</code></pre>
      </jv-card>

      ${story.renderVariants
        ? html`
            <jv-card title="Variantes" subtitle="Estados y combinaciones habituales">
              ${story.renderVariants(this.logEvent)}
            </jv-card>
          `
        : nothing}

      <!-- API Reference -->
      <jv-card title="Referencia API">
        <jv-tabs value="props">
          <jv-tab slot="tab" name="props">Propiedades (${story.props.length})</jv-tab>
          <jv-tab slot="tab" name="events">Eventos (${story.events.length})</jv-tab>
          <jv-tab slot="tab" name="slots">Slots (${story.slots.length})</jv-tab>

          <jv-tab-panel name="props">
            <jv-table
              compact
              .hoverable=${false}
              empty-text="Sin propiedades específicas."
              .columns=${[
                { key: 'name', label: 'Atributo / Prop' },
                { key: 'type', label: 'Tipo' },
                { key: 'defaultVal', label: 'Por defecto' },
                { key: 'description', label: 'Descripción' },
              ]}
              .data=${story.props}
            ></jv-table>
          </jv-tab-panel>

          <jv-tab-panel name="events">
            <jv-table
              compact
              .hoverable=${false}
              empty-text="Este componente no emite eventos propios."
              .columns=${[
                { key: 'name', label: 'Evento' },
                { key: 'detail', label: 'event.detail' },
                { key: 'description', label: 'Descripción' },
              ]}
              .data=${story.events}
            ></jv-table>
          </jv-tab-panel>

          <jv-tab-panel name="slots">
            <jv-table
              compact
              .hoverable=${false}
              empty-text="Este componente no utiliza slots."
              .columns=${[
                { key: 'name', label: 'Slot' },
                { key: 'description', label: 'Descripción' },
              ]}
              .data=${story.slots}
            ></jv-table>
          </jv-tab-panel>
        </jv-tabs>
      </jv-card>
    `;
  }

  render() {
    const currentStory = this.getCurrentStory();
    const example = EXAMPLES.find((e) => e.id === this.activePage);
    const pageTitle =
      DOC_LINKS.find((l) => l.id === this.activePage)?.title ?? example?.title ?? currentStory?.title ?? '';
    const group = groupOf(this.activePage);

    return html`
      <div class="layout">
        ${this.renderSidebar()}
        <div class="main-area">
          <header class="topbar">
            <div class="breadcrumb">
              <span>jv-ui-kit</span>
              <span>/</span>
              ${group && group !== 'Documentación' ? html`<span>${group}</span><span>/</span>` : nothing}
              <strong>${pageTitle}</strong>
            </div>

            <div style="display:flex;align-items:center;gap:0.75rem;">
              <div class="preset-dots" title="Probar acento corporativo">
                <button
                  type="button"
                  class="dot-btn"
                  style="background:#4338ca"
                  aria-label="Índigo"
                  @click=${() => this.applyPreset('#4338ca', '#0f766e')}
                ></button>
                <button
                  type="button"
                  class="dot-btn"
                  style="background:#1e3a8a"
                  aria-label="Navy"
                  @click=${() => this.applyPreset('#1e3a8a', '#475569')}
                ></button>
                <button
                  type="button"
                  class="dot-btn"
                  style="background:#18181b"
                  aria-label="Grafito"
                  @click=${() => this.applyPreset('#18181b', '#047857')}
                ></button>
              </div>

              <jv-button size="sm" variant="neutral" @jv-click=${this.handleThemeToggle}>
                ${this.theme === 'dark' ? '☀️ Claro' : '🌙 Oscuro'}
              </jv-button>
            </div>
          </header>

          <main class="content">
            ${this.activePage === 'install'
              ? html`<jv-docs-install></jv-docs-install>`
              : this.activePage === 'theme'
                ? html`<jv-docs-theme></jv-docs-theme>`
                : this.activePage === 'tokens'
                  ? html`<jv-docs-tokens></jv-docs-tokens>`
                  : example
                    ? html`<jv-docs-templates .section=${example.section}></jv-docs-templates>`
                    : currentStory
                    ? this.renderStory(currentStory)
                    : nothing}
          </main>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-docs-app': JvDocsApp;
  }
}
