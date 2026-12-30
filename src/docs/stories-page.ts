import { html, nothing } from 'lit';
import type { ComponentStory } from './types.js';
import { BRANDS } from './page-templates.js';

/** Estructura de página: el esqueleto común a todas las pantallas de administración. */

const CRUMBS = [
  { label: 'Inicio', href: '#' },
  { label: 'Administración', href: '#' },
  { label: 'Usuarios' },
];

const box = (text: string) =>
  html`<div
    style="padding:1rem;border:1px dashed var(--jv-border-color);border-radius:var(--jv-radius-md);color:var(--jv-ink-muted);font-size:.875rem;"
  >
    ${text}
  </div>`;

export const PAGE_STORIES: ComponentStory[] = [
  {
    id: 'context-switcher',
    tag: 'jv-context-switcher',
    title: 'Selector de contexto',
    description:
      'Para elegir con qué marca, cliente o sede se trabaja, y cambiar rápido. Va en la cabecera de `jv-sidebar`: muestra el actual y abre un panel con buscador, recientes, favoritos y el resto. No es un campo de formulario: para eso, `jv-select`.',
    controls: [
      { key: 'label', label: 'Qué se elige', type: 'text' },
      { key: 'favoritable', label: 'Favoritos con estrella', type: 'boolean' },
      { key: 'hotkey', label: 'Atajo Ctrl + M', type: 'boolean' },
      { key: 'compact', label: 'Compacto (barra contraída)', type: 'boolean' },
    ],
    defaultArgs: { label: 'Marca', favoritable: true, hotkey: true, compact: false },
    renderPreview: (args, _u, log) => html`
      <div style="width:240px;padding:0.75rem;border:1px solid var(--jv-border-color);border-radius:var(--jv-radius-lg);background:var(--jv-surface);">
        <jv-context-switcher
          label=${String(args.label)}
          .items=${BRANDS}
          value="iberia"
          .recent=${['iberia', 'nova', 'olivo']}
          .favorites=${['jara']}
          ?favoritable=${Boolean(args.favoritable)}
          hotkey=${args.hotkey ? 'm' : ''}
          ?compact=${Boolean(args.compact)}
          @jv-change=${(e: CustomEvent) => log('jv-change', { value: e.detail.value })}
          @jv-favorites-change=${(e: CustomEvent) => log('jv-favorites-change', e.detail)}
        ></jv-context-switcher>
      </div>
    `,
    getCode: (args, lang) =>
      lang === 'angular'
        ? `<jv-context-switcher
  slot="header"
  label="${args.label}"
  [items]="marcas()"
  [value]="marca()"${args.favoritable ? '\n  favoritable' : ''}${args.hotkey ? '\n  hotkey="m"' : ''}${args.compact ? '\n  compact' : ''}
  storage-key="marcas"
  (jv-change)="cambiarMarca($event)"
></jv-context-switcher>`
        : `<jv-context-switcher label="${args.label}" value="iberia" storage-key="marcas"${args.favoritable ? ' favoritable' : ''}${args.hotkey ? ' hotkey="m"' : ''}${args.compact ? ' compact' : ''}></jv-context-switcher>
<script>
  const selector = document.querySelector('jv-context-switcher');
  selector.items = [{ id: 'iberia', label: 'Ibérica Foods', description: 'España', logo: '/logos/iberica.svg' } /* … */];
  selector.addEventListener('jv-change', (e) => cargarMarca(e.detail.value));
</script>`,
    props: [
      { name: 'items', type: 'JvContextItem[]', defaultVal: '[]', description: '`{ id, label, description?, logo? }`. Sin `logo`, sus iniciales. Solo por propiedad.' },
      { name: 'value', type: 'string', defaultVal: "''", description: '`id` del contexto actual.' },
      { name: 'label', type: 'string', defaultVal: "''", description: 'Qué se elige («Marca»): sale sobre el nombre y en el buscador.' },
      { name: 'favoritable', type: 'boolean', defaultVal: 'false', description: 'Estrella para marcar favoritos, que salen arriba.' },
      { name: 'favorites / recent', type: 'string[]', defaultVal: '[]', description: 'Favoritos y recientes (`id`). Los recientes se actualizan solos al elegir.' },
      { name: 'storage-key', type: 'string', defaultVal: "''", description: 'Guarda recientes y favoritos en este navegador.' },
      { name: 'max-recent', type: 'number', defaultVal: '4', description: 'Cuántos recientes se muestran.' },
      { name: 'hotkey', type: 'string', defaultVal: "''", description: 'Letra que con Ctrl (⌘) abre el panel desde cualquier sitio.' },
      { name: 'compact', type: 'boolean', defaultVal: 'false', description: 'Solo el logotipo, para el slot `header-collapsed` de la barra.' },
    ],
    events: [
      {
        name: 'jv-change',
        detail: '{ value: string, item: JvContextItem }',
        description: 'Al elegir otro. Cancelable: si hay cambios sin guardar, cancélalo, pregunta y cambia `value` tú.',
      },
      { name: 'jv-favorites-change', detail: '{ favorites: string[] }', description: 'Al marcar o quitar un favorito.' },
      { name: 'jv-toggle', detail: '{ open: boolean }', description: 'Al abrir o cerrar el panel.' },
    ],
    slots: [],
  },
  {
    id: 'page',
    tag: 'jv-page',
    title: 'Página',
    description:
      'El esqueleto de toda página: migas de pan o «Volver», título, descripción y, si hay varias herramientas, pestañas de sección bajo la cabecera. Cada `<jv-page-section>` es una pestaña y, en la aplicación, una ruta.',
    controls: [
      { key: 'nav', label: 'Navegación superior', type: 'select', options: ['migas', 'volver', 'ninguna'] },
      { key: 'sections', label: 'Con secciones', type: 'boolean' },
      { key: 'badge', label: 'Contador en «Listado»', type: 'boolean' },
      { key: 'disabled', label: 'Sección deshabilitada', type: 'boolean' },
    ],
    defaultArgs: { nav: 'migas', sections: true, badge: true, disabled: false },
    renderPreview: (args, _u, log) => html`
      <div
        style="width:100%;max-width:760px;border:1px solid var(--jv-border-color);border-radius:var(--jv-radius-lg);padding:1.5rem;background:var(--jv-bg);"
      >
        <jv-page
          title="Usuarios"
          description="Quién tiene acceso a la plataforma, con qué rol y cómo entra."
          .breadcrumb=${args.nav === 'migas' ? CRUMBS : []}
          back-href=${args.nav === 'volver' ? '#' : nothing}
          @jv-section-change=${(e: CustomEvent) => log('jv-section-change', e.detail)}
          @jv-navigate=${(e: CustomEvent) => {
            e.preventDefault();
            log('jv-navigate', { href: e.detail.href });
          }}
        >
          ${args.sections
            ? html`
                <jv-page-section name="resumen" label="Resumen" icon="layout-dashboard">${box('Panel de resumen')}</jv-page-section>
                <jv-page-section name="listado" label="Listado" icon="list" badge=${args.badge ? '142' : ''}
                  >${box('Listado con filtros')}</jv-page-section
                >
                <jv-page-section name="ajustes" label="Ajustes" icon="settings" ?disabled=${Boolean(args.disabled)}
                  >${box('Formulario de ajustes')}</jv-page-section
                >
              `
            : box('Contenido de la página')}
        </jv-page>
      </div>
    `,
    getCode: (args, lang) => {
      const nav =
        args.nav === 'migas'
          ? lang === 'angular'
            ? '\n  [breadcrumb]="migas"'
            : '\n  <!-- page.breadcrumb = [{ label: "Inicio", href: "/" }, { label: "Usuarios" }] -->'
          : args.nav === 'volver'
            ? '\n  back-href="/admin"'
            : '';
      const navAttr = lang === 'angular' || args.nav !== 'migas' ? nav : '';
      const comment = lang === 'html' && args.nav === 'migas' ? `${nav.trim()}\n` : '';
      const route = lang === 'angular' ? '\n  [value]="seccion()"\n  (jv-section-change)="irASeccion($event)"' : '';
      const body = args.sections
        ? `\n  <jv-page-section name="resumen" label="Resumen" icon="layout-dashboard">…</jv-page-section>\n  <jv-page-section name="listado" label="Listado" icon="list"${args.badge ? ' badge="142"' : ''}>…</jv-page-section>\n  <jv-page-section name="ajustes" label="Ajustes" icon="settings"${args.disabled ? ' disabled' : ''}>…</jv-page-section>\n`
        : '\n  …\n';
      return `${comment}<jv-page\n  title="Usuarios"\n  description="Quién tiene acceso a la plataforma."${navAttr}${args.sections ? route : ''}\n>${body}</jv-page>`;
    },
    props: [
      { name: 'title', type: 'string', defaultVal: "''", description: 'Título de la página (h1).' },
      { name: 'description', type: 'string', defaultVal: "''", description: 'Una frase bajo el título que explica para qué sirve.' },
      { name: 'breadcrumb', type: 'JvBreadcrumbItem[]', defaultVal: '[]', description: 'Migas de pan. Solo por propiedad.' },
      { name: 'back-href', type: 'string', defaultVal: "''", description: 'Muestra «Volver» en lugar de las migas. Emite `jv-navigate` (cancelable).' },
      { name: 'back-label', type: 'string', defaultVal: "'Volver'", description: 'Texto del enlace de vuelta.' },
      { name: 'value', type: 'string', defaultVal: "''", description: 'Sección activa (`name`). Si no coincide, la primera disponible.' },
      { name: 'jv-page-section: name', type: 'string', defaultVal: "''", description: 'Identificador de la sección; úsalo como parámetro de ruta.' },
      { name: 'jv-page-section: label / icon / badge', type: 'string', defaultVal: "''", description: 'Texto, icono y contador de la pestaña.' },
      { name: 'jv-page-section: href', type: 'string', defaultVal: "''", description: 'Convierte la pestaña en un enlace real (abre en pestaña nueva con Ctrl).' },
      { name: 'jv-page-section: disabled', type: 'boolean', defaultVal: 'false', description: 'Pestaña visible pero no seleccionable.' },
    ],
    events: [
      {
        name: 'jv-section-change',
        detail: '{ name: string, href: string }',
        description: 'Al pulsar una pestaña. Cancelable: con `preventDefault()` el router decide (la página no cambia sola).',
      },
      { name: 'jv-navigate', detail: '{ value, href, label }', description: 'Al pulsar «Volver». Cancelable.' },
    ],
    slots: [
      { name: '(default)', description: 'Elementos `<jv-page-section>`, o el contenido directo si la página no tiene secciones.' },
      { name: 'breadcrumb', description: 'Sustituye a las migas generadas.' },
      { name: 'header', description: 'Algo extra bajo la descripción (avisos, filtros globales).' },
      { name: 'actions', description: 'Botones a la derecha del título. Opcional.' },
    ],
  },
  {
    id: 'form-section',
    tag: 'jv-form-section',
    title: 'Sección de formulario',
    description:
      'Bloque de ajustes: título y explicación a la izquierda, campos a la derecha. Por debajo de 640 px se apilan. Varias seguidas, en un `<jv-stack>`, forman la plantilla «Formulario de ajustes».',
    controls: [{ key: 'variant', label: 'Variante', type: 'select', options: ['card', 'plain'] }],
    defaultArgs: { variant: 'card' },
    renderPreview: (args) => html`
      <div style="width:100%;max-width:760px;">
        <jv-form-section title="Acceso" description="Cómo entran las personas y cuánto dura su sesión." variant=${String(args.variant)}>
          <jv-switch label="Pedir doble factor a todo el mundo" checked></jv-switch>
          <jv-input label="Dominios permitidos" value="empresa.es" hint="Separados por comas."></jv-input>
        </jv-form-section>
      </div>
    `,
    getCode: (args) =>
      `<jv-form-section\n  title="Acceso"\n  description="Cómo entran las personas y cuánto dura su sesión."${args.variant === 'plain' ? '\n  variant="plain"' : ''}\n>\n  <jv-switch label="Pedir doble factor a todo el mundo"></jv-switch>\n  <jv-input label="Dominios permitidos"></jv-input>\n</jv-form-section>`,
    props: [
      { name: 'title', type: 'string', defaultVal: "''", description: 'Título del bloque (h2).' },
      { name: 'description', type: 'string', defaultVal: "''", description: 'Explicación bajo el título.' },
      { name: 'variant', type: "'card' | 'plain'", defaultVal: "'card'", description: 'Campos dentro de una tarjeta o sin marco.' },
    ],
    events: [],
    slots: [
      { name: '(default)', description: 'Los campos, apilados con separación uniforme.' },
      { name: 'intro', description: 'Contenido extra en la columna del título (un enlace a la ayuda, por ejemplo).' },
    ],
  },
  {
    id: 'grid',
    tag: 'jv-grid',
    title: 'Rejilla y pila',
    description:
      '`<jv-grid>` reparte tarjetas en columnas que se ajustan solas al ancho disponible; un hijo con `data-span="2"`, `"3"` o `"full"` ocupa más. `<jv-stack>` apila bloques con la separación estándar de página: úsalo como raíz de cada sección.',
    controls: [
      { key: 'min', label: 'Ancho mínimo', type: 'select', options: ['180px', '240px', '320px'] },
      { key: 'gap', label: 'Separación', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'span', label: 'Último a todo el ancho', type: 'boolean' },
    ],
    defaultArgs: { min: '240px', gap: 'md', span: true },
    renderPreview: (args) => html`
      <div style="width:100%;max-width:820px;">
        <jv-stack>
          <jv-grid min=${String(args.min)} gap=${String(args.gap)}>
            <jv-stat label="Personas con acceso" value="142" value-format="number" icon="users" .trend=${4.2}></jv-stat>
            <jv-stat label="Accesos esta semana" value="1045" value-format="number" icon="log-in" .trend=${-2.1}></jv-stat>
            <jv-stat label="Con doble factor" value="0.87" value-format="percent" icon="shield-check" tone="success"></jv-stat>
            <div data-span=${args.span ? 'full' : nothing}>${box(args.span ? 'data-span="full"' : 'Un hueco más')}</div>
          </jv-grid>
          ${box('Siguiente bloque del jv-stack')}
        </jv-stack>
      </div>
    `,
    getCode: (args) =>
      `<jv-stack>\n  <jv-grid${args.min !== '240px' ? ` min="${args.min}"` : ''}${args.gap !== 'md' ? ` gap="${args.gap}"` : ''}>\n    <jv-stat label="Personas con acceso" value="142"></jv-stat>\n    <jv-stat label="Accesos esta semana" value="1045"></jv-stat>\n    <jv-stat label="Con doble factor" value="0.87" value-format="percent"></jv-stat>\n    <jv-card${args.span ? ' data-span="full"' : ''}>…</jv-card>\n  </jv-grid>\n  <jv-card>…</jv-card>\n</jv-stack>`,
    props: [
      { name: 'min', type: 'string', defaultVal: "'240px'", description: 'jv-grid: ancho mínimo de cada columna (cualquier unidad CSS).' },
      { name: 'gap', type: "'sm' | 'md' | 'lg'", defaultVal: "'md'", description: 'jv-grid: separación entre celdas.' },
      { name: 'data-span (hijo)', type: "'2' | '3' | 'full'", defaultVal: '—', description: 'jv-grid: columnas que ocupa un hijo; 2 y 3 solo cuando caben.' },
      { name: 'gap (jv-stack)', type: "'sm' | 'md' | 'page' | 'lg'", defaultVal: "'page'", description: 'jv-stack: separación vertical; `page` es la de toda la librería.' },
    ],
    events: [],
    slots: [{ name: '(default)', description: 'Las celdas (jv-grid) o los bloques apilados (jv-stack).' }],
  },
  {
    id: 'action-bar',
    tag: 'jv-action-bar',
    title: 'Barra de acciones',
    description:
      'El pie de un formulario: queda pegado al borde inferior mientras se desplaza la página, con los botones a la derecha y un texto opcional a la izquierda.',
    controls: [
      { key: 'sticky', label: 'Pegada abajo', type: 'boolean' },
      { key: 'start', label: 'Texto a la izquierda', type: 'boolean' },
    ],
    defaultArgs: { sticky: true, start: true },
    renderPreview: (args, _u, log) => html`
      <div style="width:100%;max-width:760px;">
        <jv-action-bar ?sticky=${Boolean(args.sticky)}>
          ${args.start ? html`<span slot="start">Los cambios se aplican a toda la organización.</span>` : nothing}
          <jv-button variant="neutral" @click=${() => log('cancelar')}>Cancelar</jv-button>
          <jv-button @click=${() => log('guardar')}>Guardar cambios</jv-button>
        </jv-action-bar>
      </div>
    `,
    getCode: (args) =>
      `<jv-action-bar${args.sticky ? '' : ' [sticky]="false"'}>\n${args.start ? '  <span slot="start">Los cambios se aplican a toda la organización.</span>\n' : ''}  <jv-button variant="neutral">Cancelar</jv-button>\n  <jv-button type="submit">Guardar cambios</jv-button>\n</jv-action-bar>`,
    props: [
      { name: 'sticky', type: 'boolean', defaultVal: 'true', description: 'Se queda pegada abajo al desplazar (dentro de jv-app-shell compensa el relleno).' },
    ],
    events: [],
    slots: [
      { name: '(default)', description: 'Botones, alineados a la derecha.' },
      { name: 'start', description: 'Texto o estado a la izquierda.' },
    ],
  },
];
