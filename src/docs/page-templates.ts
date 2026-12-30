import { html, type TemplateResult } from 'lit';
import type { JvContextChangeDetail, JvContextItem } from '../components/context-switcher/jv-context-switcher.js';
import type { JvTableColumn } from '../components/table/table-types.js';

/** Marcas inventadas para el selector de contexto. */
export const BRANDS: JvContextItem[] = [
  {
    "id": "alba",
    "label": "Alba Moda",
    "description": "España"
  },
  {
    "id": "altia",
    "label": "Altia Hogar",
    "description": "España"
  },
  {
    "id": "aqua",
    "label": "Aqua Vita",
    "description": "Portugal"
  },
  {
    "id": "brisa",
    "label": "Brisa Cosmética",
    "description": "España"
  },
  {
    "id": "cerro",
    "label": "Cerro Alto",
    "description": "Chile"
  },
  {
    "id": "cobalto",
    "label": "Cobalto Tech",
    "description": "México"
  },
  {
    "id": "delta",
    "label": "Delta Viajes",
    "description": "España"
  },
  {
    "id": "duna",
    "label": "Duna Café",
    "description": "Marruecos"
  },
  {
    "id": "eco",
    "label": "Eco Verde",
    "description": "España"
  },
  {
    "id": "faro",
    "label": "Faro Seguros",
    "description": "Portugal"
  },
  {
    "id": "gala",
    "label": "Gala Eventos",
    "description": "España"
  },
  {
    "id": "granito",
    "label": "Granito Obras",
    "description": "España"
  },
  {
    "id": "halo",
    "label": "Halo Salud",
    "description": "Colombia"
  },
  {
    "id": "iberia",
    "label": "Ibérica Foods",
    "description": "España"
  },
  {
    "id": "indigo",
    "label": "Índigo Textil",
    "description": "Perú"
  },
  {
    "id": "jara",
    "label": "Jara Vinos",
    "description": "España"
  },
  {
    "id": "kilo",
    "label": "Kilo Market",
    "description": "España"
  },
  {
    "id": "lumen",
    "label": "Lumen Energía",
    "description": "España"
  },
  {
    "id": "marea",
    "label": "Marea Náutica",
    "description": "España"
  },
  {
    "id": "nova",
    "label": "Nova Sport",
    "description": "Argentina"
  },
  {
    "id": "olivo",
    "label": "Olivo Gourmet",
    "description": "Italia"
  },
  {
    "id": "pampa",
    "label": "Pampa Carnes",
    "description": "Argentina"
  },
  {
    "id": "quinta",
    "label": "Quinta Rural",
    "description": "Portugal"
  },
  {
    "id": "roble",
    "label": "Roble Muebles",
    "description": "España"
  },
  {
    "id": "sal",
    "label": "Sal Marina",
    "description": "España"
  },
  {
    "id": "tierra",
    "label": "Tierra Bio",
    "description": "Francia"
  },
  {
    "id": "umbral",
    "label": "Umbral Diseño",
    "description": "España"
  },
  {
    "id": "vela",
    "label": "Vela Telecom",
    "description": "México"
  },
  {
    "id": "yunque",
    "label": "Yunque Industrial",
    "description": "España"
  },
  {
    "id": "zeta",
    "label": "Zeta Logística",
    "description": "España"
  }
];

/** Estado del selector de marca de la demo (dos instancias: barra abierta y contraída). */
export interface BrandState {
  value: string;
  recent: string[];
  favorites: string[];
  onChange: (detail: JvContextChangeDetail, source: HTMLElement) => void;
  onFavorites: (favorites: string[]) => void;
}

/** Datos inventados para las plantillas. */
const USERS = [
  { id: 1, name: 'Lucía Martín', email: 'lucia.martin@empresa.es', role: 'Administración', status: 'Activo' },
  { id: 2, name: 'Pablo Ortega', email: 'pablo.ortega@empresa.es', role: 'Edición', status: 'Activo' },
  { id: 3, name: 'Marta Gil', email: 'marta.gil@empresa.es', role: 'Lectura', status: 'Invitado' },
  { id: 4, name: 'Andrés Vidal', email: 'andres.vidal@empresa.es', role: 'Edición', status: 'Bloqueado' },
  { id: 5, name: 'Sara Romero', email: 'sara.romero@empresa.es', role: 'Lectura', status: 'Activo' },
  { id: 6, name: 'Iván Castro', email: 'ivan.castro@empresa.es', role: 'Administración', status: 'Activo' },
];

const USER_COLUMNS: JvTableColumn[] = [
  { key: 'name', label: 'Nombre', type: 'avatar', sortable: true },
  { key: 'email', label: 'Correo' },
  { key: 'role', label: 'Rol', sortable: true },
  { key: 'status', label: 'Estado', type: 'badge', badge: { Activo: 'success', Invitado: 'info', Bloqueado: 'danger' } },
];

const ROLES = [
  { label: 'Todos los roles', value: '' },
  { label: 'Administración', value: 'Administración' },
  { label: 'Edición', value: 'Edición' },
  { label: 'Lectura', value: 'Lectura' },
];

const ACCESS_CHART = {
  labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  datasets: [{ label: 'Accesos', data: [182, 204, 197, 221, 168, 42, 31] }],
};

const ROLE_CHART = {
  labels: ['Administración', 'Edición', 'Lectura'],
  datasets: [{ label: 'Personas', data: [8, 31, 103] }],
};

export const summarySection = (): TemplateResult => html`<jv-stack>
  <jv-grid min="200px">
    <jv-stat label="Personas con acceso" value="142" value-format="number" icon="users" .trend=${4.2} trend-label="vs. mes pasado"></jv-stat>
    <jv-stat label="Accesos esta semana" value="1045" value-format="number" icon="log-in" .trend=${-2.1}></jv-stat>
    <jv-stat label="Con doble factor" value="0.87" value-format="percent" icon="shield-check" tone="success"></jv-stat>
    <jv-stat label="Invitaciones pendientes" value="6" icon="mail" tone="warning"></jv-stat>
  </jv-grid>
  <jv-grid min="320px">
    <jv-card title="Accesos por día" subtitle="Últimos 7 días" data-span="2">
      <jv-chart type="bar" height="220px" .data=${ACCESS_CHART} label="Accesos por día"></jv-chart>
    </jv-card>
    <jv-card title="Personas por rol">
      <jv-chart type="doughnut" height="220px" .data=${ROLE_CHART} label="Personas por rol"></jv-chart>
    </jv-card>
  </jv-grid>
</jv-stack>`;

export const listSection = (): TemplateResult => html`<jv-stack>
  <jv-toolbar label="Filtros de usuarios">
    <jv-input size="sm" type="search" placeholder="Buscar por nombre o correo" aria-label="Buscar usuarios" style="width:260px"></jv-input>
    <jv-select size="sm" placeholder="Rol" aria-label="Rol" .options=${ROLES} style="width:180px"></jv-select>
    <jv-button slot="end" size="sm" variant="neutral"><jv-icon slot="prefix" name="download" size="sm"></jv-icon>Exportar</jv-button>
    <jv-button slot="end" size="sm" variant="primary"><jv-icon slot="prefix" name="user-plus" size="sm"></jv-icon>Nuevo usuario</jv-button>
  </jv-toolbar>
  <jv-table .columns=${USER_COLUMNS} .data=${USERS} selectable="multiple" page-size="5" caption="Usuarios"></jv-table>
</jv-stack>`;

export const settingsSection = (): TemplateResult => html`<jv-stack>
  <jv-form-section title="Acceso" description="Cómo entran las personas y cuánto dura su sesión.">
    <jv-switch label="Pedir doble factor a todo el mundo" checked></jv-switch>
    <jv-select
      label="Cerrar la sesión tras"
      value="8h"
      .options=${[
        { label: '1 hora sin actividad', value: '1h' },
        { label: '8 horas sin actividad', value: '8h' },
        { label: '7 días', value: '7d' },
      ]}
    ></jv-select>
  </jv-form-section>
  <jv-form-section title="Invitaciones" description="Quién puede invitar y a qué dominios.">
    <jv-input label="Dominios permitidos" value="empresa.es" hint="Separados por comas."></jv-input>
    <jv-checkbox label="Solo administración puede invitar" checked></jv-checkbox>
  </jv-form-section>
  <jv-action-bar>
    <span slot="start">Los cambios se aplican a toda la organización.</span>
    <jv-button variant="neutral">Cancelar</jv-button>
    <jv-button variant="primary">Guardar cambios</jv-button>
  </jv-action-bar>
</jv-stack>`;

/** La página de ejemplo entera, dentro de la estructura de app. */
export const templatesDemo = (value: string, onSection: (name: string) => void, brand: BrandState): TemplateResult => {
  const brandName = BRANDS.find((b) => b.id === brand.value)?.label ?? '';
  const switcher = (compact: boolean) => html`<jv-context-switcher
    slot=${compact ? 'header-collapsed' : 'header'}
    label="Marca"
    .items=${BRANDS}
    value=${brand.value}
    .recent=${brand.recent}
    .favorites=${brand.favorites}
    favoritable
    hotkey=${compact ? '' : 'm'}
    ?compact=${compact}
    @jv-change=${(e: CustomEvent<JvContextChangeDetail>) => brand.onChange(e.detail, e.currentTarget as HTMLElement)}
    @jv-favorites-change=${(e: CustomEvent<{ favorites: string[] }>) => brand.onFavorites(e.detail.favorites)}
  ></jv-context-switcher>`;
  return html`
  <jv-app-shell style="--jv-shell-height:720px;" @jv-navigate=${(e: Event) => e.preventDefault()}>
    <jv-sidebar slot="sidebar" value=${`/admin/usuarios/${value}`} collapsible .breakpoint=${700}>
      ${switcher(false)}${switcher(true)}
      <jv-nav-item icon="house" label="Inicio" href="/inicio"></jv-nav-item>
      <jv-nav-item icon="shield-check" label="Administración">
        <jv-nav-item label="Usuarios" href="/admin/usuarios"></jv-nav-item>
        <jv-nav-item label="Roles" href="/admin/roles"></jv-nav-item>
        <jv-nav-item label="Auditoría" href="/admin/auditoria"></jv-nav-item>
      </jv-nav-item>
      <jv-nav-item icon="server" label="Servicios" href="/servicios"></jv-nav-item>
      <jv-nav-item icon="settings" label="Ajustes" href="/ajustes"></jv-nav-item>
    </jv-sidebar>
    <jv-topbar slot="topbar">
      <jv-avatar slot="end" name="Ana Ruiz" size="sm" shape="circle"></jv-avatar>
    </jv-topbar>
    <jv-page
      title="Usuarios"
      description=${`Quién tiene acceso a ${brandName}, con qué rol y cómo entra.`}
      .breadcrumb=${[{ label: 'Inicio', href: '/inicio' }, { label: 'Administración' }, { label: 'Usuarios' }]}
      value=${value}
      @jv-section-change=${(e: CustomEvent<{ name: string }>) => {
        e.preventDefault();
        onSection(e.detail.name);
      }}
    >
      <jv-page-section name="resumen" label="Resumen" icon="layout-dashboard">${summarySection()}</jv-page-section>
      <jv-page-section name="listado" label="Listado" icon="list" badge="142">${listSection()}</jv-page-section>
      <jv-page-section name="ajustes" label="Ajustes" icon="settings">${settingsSection()}</jv-page-section>
    </jv-page>
  </jv-app-shell>
`;
};

/** Código para copiar, en Angular (lo que usa el equipo). */
export const TEMPLATE_CODE = {
  shell: `<!-- app.component.html: la estructura de app va UNA vez, en el componente raíz -->
<jv-app-shell (jv-navigate)="navegar($event)">
  <!-- [value] puede ser la URL completa: /admin/usuarios/listado marca «Usuarios» y abre su apartado -->
  <jv-sidebar slot="sidebar" [value]="ruta()" collapsible>
    <!-- la marca con la que se trabaja: buscador, recientes y favoritos. Contraída, solo el logo -->
    <jv-context-switcher slot="header" label="Marca" [items]="marcas()" [value]="marca()"
      favoritable storage-key="marcas" hotkey="m" (jv-change)="cambiarMarca($event)"></jv-context-switcher>
    <jv-context-switcher slot="header-collapsed" label="Marca" [items]="marcas()" [value]="marca()"
      compact favoritable storage-key="marcas" (jv-change)="cambiarMarca($event)"></jv-context-switcher>
    <jv-nav-item icon="house" label="Inicio" href="/inicio"></jv-nav-item>
    <!-- apartado con submenú: un solo nivel. Contraído, abre sus páginas en un menú flotante -->
    <jv-nav-item icon="shield-check" label="Administración">
      <jv-nav-item label="Usuarios" href="/admin/usuarios"></jv-nav-item>
      <jv-nav-item label="Roles" href="/admin/roles"></jv-nav-item>
      <jv-nav-item label="Auditoría" href="/admin/auditoria"></jv-nav-item>
    </jv-nav-item>
    <jv-nav-item icon="server" label="Servicios" href="/servicios"></jv-nav-item>
    <jv-nav-item icon="settings" label="Ajustes" href="/ajustes"></jv-nav-item>
  </jv-sidebar>
  <jv-topbar slot="topbar">
    <!-- las migas de pan las pone cada jv-page, no la barra superior -->
    <jv-avatar slot="end" [name]="usuario.nombre" size="sm" shape="circle"></jv-avatar>
  </jv-topbar>
  <router-outlet />
</jv-app-shell>

// app.component.ts
private router = inject(Router);
ruta = toSignal(this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map(() => this.router.url)), { initialValue: this.router.url });

navegar(e: Event) {
  e.preventDefault(); // el router navega, sin recargar la página
  this.router.navigateByUrl((e as CustomEvent<{ href: string }>).detail.href);
}

// La marca va en la URL (/marca/:marca/...): al cambiarla sigues en la misma pantalla con la otra marca
marca = toSignal(this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map(() => this.router.url.split('/')[2] ?? '')), { initialValue: '' });

cambiarMarca(e: Event) {
  e.preventDefault(); // la URL manda
  if (this.hayCambiosSinGuardar() && !confirm('Hay cambios sin guardar. ¿Cambiar de marca?')) return;
  const { value } = (e as CustomEvent<{ value: string }>).detail;
  this.router.navigateByUrl(this.router.url.replace(/^\\/marca\\/[^/]+/, '/marca/' + value));
}`,
  page: `<!-- usuarios.component.html: TODAS las páginas empiezan así. Las migas repiten el apartado del menú -->
<jv-page
  title="Usuarios"
  description="Quién tiene acceso a la plataforma, con qué rol y cómo entra."
  [breadcrumb]="[{ label: 'Inicio', href: '/inicio' }, { label: 'Administración' }, { label: 'Usuarios' }]"
  [value]="seccion()"
  (jv-section-change)="irASeccion($event)"
>
  <jv-page-section name="resumen" label="Resumen" icon="layout-dashboard">
    @if (seccion() === 'resumen') { <app-usuarios-resumen /> }
  </jv-page-section>
  <jv-page-section name="listado" label="Listado" icon="list" [badge]="total()">
    @if (seccion() === 'listado') { <app-usuarios-listado /> }
  </jv-page-section>
  <jv-page-section name="ajustes" label="Ajustes" icon="settings">
    @if (seccion() === 'ajustes') { <app-usuarios-ajustes /> }
  </jv-page-section>
</jv-page>

// usuarios.component.ts — cada sección es una ruta: /admin/usuarios/:seccion
private route = inject(ActivatedRoute);
private router = inject(Router);
seccion = toSignal(this.route.paramMap.pipe(map((p) => p.get('seccion') ?? 'resumen')), { initialValue: 'resumen' });

irASeccion(e: Event) {
  e.preventDefault(); // la página no cambia sola: manda la URL
  const { name } = (e as CustomEvent<{ name: string }>).detail;
  this.router.navigate(['/admin/usuarios', name]);
}

// app.routes.ts
{ path: 'admin/usuarios', redirectTo: 'admin/usuarios/resumen', pathMatch: 'full' },
{ path: 'admin/usuarios/:seccion', component: UsuariosComponent },
{ path: 'admin/roles', component: RolesComponent },       // cada página del submenú, su jv-page
{ path: 'admin/auditoria', component: AuditoriaComponent },`,
  summary: `<!-- usuarios-resumen.component.html — Panel de resumen: KPIs arriba, gráficos debajo -->
<jv-stack>
<jv-grid min="200px">
  <jv-stat label="Personas con acceso" [value]="kpis.personas" value-format="number" icon="users" [trend]="kpis.tendencia"></jv-stat>
  <jv-stat label="Accesos esta semana" [value]="kpis.accesos" value-format="number" icon="log-in"></jv-stat>
  <jv-stat label="Con doble factor" [value]="kpis.dobleFactor" value-format="percent" icon="shield-check" tone="success"></jv-stat>
  <jv-stat label="Invitaciones pendientes" [value]="kpis.invitaciones" icon="mail" tone="warning"></jv-stat>
</jv-grid>
<jv-grid min="320px">
  <jv-card title="Accesos por día" subtitle="Últimos 7 días" data-span="2">
    <jv-chart type="bar" height="220px" [data]="accesosPorDia" label="Accesos por día"></jv-chart>
  </jv-card>
  <jv-card title="Personas por rol">
    <jv-chart type="doughnut" height="220px" [data]="personasPorRol" label="Personas por rol"></jv-chart>
  </jv-card>
</jv-grid>
</jv-stack>`,
  list: `<!-- usuarios-listado.component.html — Listado con filtros: barra de herramientas + tabla -->
<jv-stack>
<jv-toolbar label="Filtros de usuarios">
  <jv-input size="sm" type="search" placeholder="Buscar por nombre o correo" aria-label="Buscar usuarios"
    [value]="busqueda()" (jv-input)="busqueda.set($any($event).detail.value)"></jv-input>
  <jv-select size="sm" placeholder="Rol" aria-label="Rol" [options]="roles"
    (jv-change)="rol.set($any($event).detail.value)"></jv-select>
  <jv-button slot="end" size="sm" variant="neutral" (jv-click)="exportar()">Exportar</jv-button>
  <jv-button slot="end" size="sm" variant="primary" (jv-click)="nuevo()">Nuevo usuario</jv-button>
</jv-toolbar>
<jv-table [columns]="columnas" [data]="filtrados()" selectable="multiple" page-size="10" caption="Usuarios"
  (jv-selection-change)="seleccion.set($any($event).detail.keys)"></jv-table>
</jv-stack>`,
  settings: `<!-- usuarios-ajustes.component.html — Formulario de ajustes: bloques con título a la izquierda, Guardar/Cancelar fijos abajo -->
<jv-stack>
<form [formGroup]="form" (ngSubmit)="guardar()" style="display:contents">
  <jv-form-section title="Acceso" description="Cómo entran las personas y cuánto dura su sesión.">
    <jv-switch label="Pedir doble factor a todo el mundo" formControlName="dobleFactor"></jv-switch>
    <jv-select label="Cerrar la sesión tras" formControlName="sesion" [options]="duraciones"></jv-select>
  </jv-form-section>
  <jv-form-section title="Invitaciones" description="Quién puede invitar y a qué dominios.">
    <jv-input label="Dominios permitidos" formControlName="dominios" hint="Separados por comas."></jv-input>
    <jv-checkbox label="Solo administración puede invitar" formControlName="soloAdmin"></jv-checkbox>
  </jv-form-section>
  <jv-action-bar>
    <span slot="start">Los cambios se aplican a toda la organización.</span>
    <jv-button variant="neutral" (jv-click)="form.reset()">Cancelar</jv-button>
    <jv-button variant="primary" type="submit" [disabled]="form.pristine">Guardar cambios</jv-button>
  </jv-action-bar>
</form>
</jv-stack>`,
};
