import { html } from 'lit';
import type { JvNavigateDetail } from '../components/nav/jv-nav-item.js';
import type { ComponentStory } from './types.js';

/** En los ejemplos, pulsar no debe sacar de la página. */
const demoNavigate = (log: (name: string, detail?: unknown) => void) => (e: CustomEvent<JvNavigateDetail>) => {
  e.preventDefault();
  log('jv-navigate', e.detail);
};

/** Navegación y estructura de la aplicación. */
export const NAV_STORIES: ComponentStory[] = [
  {
    id: 'app-shell',
    tag: 'jv-app-shell',
    title: 'Estructura de app',
    category: 'Feedback y Navegación',
    description: 'Barra lateral, barra superior y contenido, ya conectados. En pantallas pequeñas, la lateral pasa a un menú.',
    controls: [
      { key: 'collapsed', label: 'Contraída', type: 'boolean' },
      { key: 'collapsible', label: 'Collapsible', type: 'boolean' },
      { key: 'small', label: 'Simular pantalla pequeña', type: 'boolean' },
    ],
    defaultArgs: { collapsed: false, collapsible: true, small: false },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;border:1px solid var(--jv-border-color);border-radius:8px;overflow:hidden;">
        <jv-app-shell style="--jv-shell-height:460px;" @jv-navigate=${demoNavigate(log)}>
          <jv-sidebar
            slot="sidebar"
            value="/clientes"
            .breakpoint=${args.small ? 99999 : 0}
            .collapsed=${Boolean(args.collapsed)}
            .collapsible=${Boolean(args.collapsible)}
            @jv-sidebar-toggle=${(e: CustomEvent<{ collapsed: boolean }>) => {
              if (e.detail.collapsed !== Boolean(args.collapsed)) updateArg('collapsed', e.detail.collapsed);
            }}
          >
            <strong slot="header">Iberia Tech</strong>
            <strong slot="header-collapsed">IT</strong>
            <jv-nav-item icon="house" label="Inicio" href="/inicio"></jv-nav-item>
            <jv-nav-item icon="users" label="Clientes" href="/clientes" badge="12"></jv-nav-item>
            <jv-nav-group label="Gestión">
              <jv-nav-item icon="wallet" label="Ventas">
                <jv-nav-item label="Facturas" href="/ventas/facturas"></jv-nav-item>
                <jv-nav-item label="Presupuestos" href="/ventas/presupuestos"></jv-nav-item>
              </jv-nav-item>
              <jv-nav-item icon="settings" label="Ajustes" href="/ajustes"></jv-nav-item>
            </jv-nav-group>
          </jv-sidebar>
          <jv-topbar slot="topbar">
            <jv-breadcrumb .items=${[{ label: 'Inicio', href: '/inicio' }, { label: 'Clientes' }]}></jv-breadcrumb>
            <jv-avatar slot="end" name="Ana Ruiz" size="sm" shape="circle"></jv-avatar>
          </jv-topbar>
          <jv-card title="Clientes">Contenido de la página, con su propio scroll.</jv-card>
        </jv-app-shell>
      </div>
    `,
    getCode: (args, lang) => `<jv-app-shell>
  <jv-sidebar slot="sidebar"${args.collapsible ? ' collapsible' : ''}${args.collapsed ? ' collapsed' : ''}${
    lang === 'angular' ? ' [value]="router.url" (jv-navigate)="ir($event)"' : ' value="/clientes"'
  }>
    <strong slot="header">Iberia Tech</strong>
    <jv-nav-item icon="house" label="Inicio" href="/inicio"></jv-nav-item>
    <jv-nav-item icon="users" label="Clientes" href="/clientes" badge="12"></jv-nav-item>
    <jv-nav-group label="Gestión">
      <jv-nav-item icon="wallet" label="Ventas">
        <jv-nav-item label="Facturas" href="/ventas/facturas"></jv-nav-item>
      </jv-nav-item>
    </jv-nav-group>
  </jv-sidebar>
  <jv-topbar slot="topbar">Clientes</jv-topbar>
  Contenido
</jv-app-shell>${
      lang === 'angular'
        ? `\n\nir(e: Event) {\n  e.preventDefault();               // no recarga la página\n  this.router.navigateByUrl((e as CustomEvent).detail.href);\n}`
        : ''
    }`,
    props: [
      { name: 'sidebar: value', type: 'string', defaultVal: "''", description: 'Entrada activa: su value o su href. Cambia al pulsar.' },
      { name: 'sidebar: collapsible / collapsed', type: 'boolean', defaultVal: 'false', description: 'Botón para contraerla y estado contraído (solo iconos).' },
      { name: 'sidebar: breakpoint / open', type: 'number / boolean', defaultVal: '900 / false', description: 'Ancho por debajo del cual pasa a menú, y si está abierto.' },
      { name: 'nav-item: label / icon / href / value / badge', type: 'string', defaultVal: "''", description: 'Entrada. Con otros jv-nav-item dentro es un apartado desplegable.' },
      { name: 'nav-item: active / open / disabled', type: 'boolean', defaultVal: 'false', description: 'Página actual (si no usas value), desplegado y deshabilitado.' },
      { name: 'nav-group: label', type: 'string', defaultVal: "''", description: 'Título que agrupa entradas.' },
      { name: 'topbar: menu', type: 'boolean', defaultVal: 'false', description: 'Botón de menú. Dentro de jv-app-shell se gestiona solo.' },
    ],
    events: [
      { name: 'jv-navigate', detail: '{ value, href, label }', description: 'Al pulsar una entrada. preventDefault() evita que el navegador siga el enlace.' },
      { name: 'jv-sidebar-toggle', detail: '{ collapsed, open, mobile }', description: 'Al contraer, expandir, abrir o cerrar la barra.' },
    ],
    slots: [
      { name: 'app-shell: sidebar / topbar / (por defecto)', description: 'Las dos barras y el contenido.' },
      { name: 'sidebar: header / header-collapsed / footer', description: 'Cabecera, cabecera contraída y pie.' },
      { name: 'topbar: (por defecto) / center / end', description: 'Izquierda, centro y derecha.' },
    ],
  },
  {
    id: 'breadcrumb',
    tag: 'jv-breadcrumb',
    title: 'Migas de pan',
    category: 'Feedback y Navegación',
    description: 'Dónde está el usuario y cómo volver atrás.',
    controls: [{ key: 'max', label: 'Max', type: 'select', options: ['0', '3', '4'] }],
    defaultArgs: { max: '4' },
    renderPreview: (args, _updateArg, log) => html`
      <jv-breadcrumb
        .max=${Number(args.max)}
        .items=${[
          { label: 'Inicio', href: '/', icon: 'house' },
          { label: 'Clientes', href: '/clientes' },
          { label: 'Iberia Tech', href: '/clientes/42' },
          { label: 'Facturas', href: '/clientes/42/facturas' },
          { label: '2026-001' },
        ]}
        @jv-navigate=${demoNavigate(log)}
      ></jv-breadcrumb>
    `,
    getCode: (args, lang) =>
      lang === 'angular'
        ? `<jv-breadcrumb [items]="ruta" max="${args.max}" (jv-navigate)="ir($event)"></jv-breadcrumb>`
        : `<jv-breadcrumb max="${args.max}" items='[{"label":"Inicio","href":"/"},{"label":"Clientes"}]'></jv-breadcrumb>`,
    props: [
      { name: 'items', type: '{ label, href, value, icon }[]', defaultVal: '[]', description: 'El último es la página actual.' },
      { name: 'max', type: 'number', defaultVal: '0', description: 'Si hay más, agrupa los del medio en «…» (mínimo 3).' },
    ],
    events: [{ name: 'jv-navigate', detail: '{ value, href, label }', description: 'Al pulsar. Cancelable.' }],
    slots: [],
  },
  {
    id: 'splitter',
    tag: 'jv-splitter',
    title: 'Divisor',
    category: 'Layout y Superficies',
    description: 'Dos paneles cuyo tamaño cambia el usuario, con el ratón o el teclado.',
    controls: [
      { key: 'orientation', label: 'Orientation', type: 'select', options: ['horizontal', 'vertical'] },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { orientation: 'horizontal', disabled: false },
    renderPreview: (args, _updateArg, log) => html`
      <div style="width:100%;height:260px;border:1px solid var(--jv-border-color);border-radius:8px;background:var(--jv-surface);">
        <jv-splitter
          position="35"
          min="20"
          max="80"
          orientation=${args.orientation as string}
          ?disabled=${Boolean(args.disabled)}
          @jv-resize=${(e: CustomEvent) => log('jv-resize', e.detail)}
        >
          <div slot="start" style="padding:1rem;">Lista</div>
          <div slot="end" style="padding:1rem;">Detalle</div>
        </jv-splitter>
      </div>
    `,
    getCode: (args) => `<jv-splitter position="35" min="20" max="80"${args.orientation === 'vertical' ? ' orientation="vertical"' : ''} style="height:400px">
  <div slot="start">Lista</div>
  <div slot="end">Detalle</div>
</jv-splitter>`,
    props: [
      { name: 'position / min / max', type: 'number', defaultVal: '50 / 10 / 90', description: 'Tamaño del primer panel y sus límites, en porcentaje.' },
      { name: 'orientation', type: "'horizontal' | 'vertical'", defaultVal: "'horizontal'", description: 'Uno al lado del otro, o uno encima del otro.' },
      { name: 'disabled / label', type: 'boolean / string', defaultVal: "false / ''", description: 'Divisor fijo y texto para lectores de pantalla.' },
    ],
    events: [{ name: 'jv-resize', detail: '{ position }', description: 'Al soltar o mover con el teclado.' }],
    slots: [{ name: 'start / end', description: 'Los dos paneles.' }],
  },
];
