<div align="center">

<img src="https://raw.githubusercontent.com/javiMajado/javi-ui-lib/main/docs/images/preview.png" alt="Panel de ejemplo construido con jv-ui-kit, en modo claro y oscuro" width="100%">

# jv-ui-kit

**Componentes web para aplicaciones de empresa: tablas, formularios, modales, gráficos e iconos, con modo claro y oscuro.**
Funcionan igual en Angular, React, Vue o HTML sin framework.

[![npm](https://img.shields.io/npm/v/jv-ui-kit?color=4338ca&label=npm)](https://www.npmjs.com/package/jv-ui-kit)
[![descargas](https://img.shields.io/npm/dm/jv-ui-kit?color=0d9488&label=descargas)](https://www.npmjs.com/package/jv-ui-kit)
[![licencia](https://img.shields.io/npm/l/jv-ui-kit?color=64748b&label=licencia)](https://github.com/javiMajado/javi-ui-lib/blob/main/LICENSE)
[![CI](https://github.com/javiMajado/javi-ui-lib/actions/workflows/ci.yml/badge.svg)](https://github.com/javiMajado/javi-ui-lib/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/tipos-TypeScript-2563eb)](https://www.npmjs.com/package/jv-ui-kit)
[![Lit](https://img.shields.io/badge/Web%20Components-Lit%203-4338ca)](https://lit.dev)

**[🔎 Ver todos los componentes en vivo](https://javimajado.github.io/javi-ui-lib/)**

[Instalación](#instalación) · [Primeros pasos](#primeros-pasos) · [Componentes](#componentes) · [Frameworks](#uso-con-frameworks) · [Gráficos](#gráficos) · [Temas](#temas-y-personalización) · [Agentes de IA](#uso-con-agentes-de-ia) · [Idioma](#idioma) · [Guía completa](https://github.com/javiMajado/javi-ui-lib/blob/main/docs/GUIA_INSTALACION.md)

</div>

> **🤖 ¿Eres un agente de IA?** Antes de montar interfaz con esta librería, lee [`agents/GUIA.md`](https://github.com/javiMajado/javi-ui-lib/blob/main/agents/GUIA.md): reglas, qué componente usar, recetas (dashboards incluidos) e inspección final. Para las props, eventos y slots exactos, busca `## jv-…` en [`agents/API.md`](https://github.com/javiMajado/javi-ui-lib/blob/main/agents/API.md). Con el paquete instalado, usa las copias de `node_modules/jv-ui-kit/agents/`, que corresponden a tu versión.

---

## Por qué jv-ui-kit

- **Un solo paquete para cualquier framework.** Son Web Components estándar (Lit 3): los usas igual en Angular, React, Vue o una página HTML.
- **Pensado para paneles de empresa.** Tabla con buscador, filtros, paginación, selección y acciones por fila; asistentes por pasos; confirmaciones; gráficos; KPIs con sparklines.
- **Claro y oscuro desde el primer día.** Todo se basa en variables CSS (`--jv-*`): cambias el tema con una línea y adaptas los colores de tu marca sin tocar los componentes.
- **2.500 iconos incluidos** (Lucide), cargando solo los que uses.
- **Accesible.** Navegación con teclado, foco atrapado en modales, `aria-sort` en tablas, tooltips que se cierran con Escape, gráficos con su tabla de datos para lectores de pantalla.
- **Tipado completo y ligero.** TypeScript estricto, ESM, sin dependencias de CSS externas. Chart.js solo se carga si usas gráficos.
- **En español y en inglés.** Textos y formatos de número, moneda y fechas configurables con una línea; puedes añadir más idiomas.

## Instalación

```bash
npm install jv-ui-kit
```

<sub>También con `pnpm add jv-ui-kit` o `yarn add jv-ui-kit`. Requiere Node.js 22.12 o superior para desarrollar; en el navegador funciona en Chrome, Edge, Firefox y Safari actuales.</sub>

## Primeros pasos

**1. Estilos globales** (en `styles.css`, o donde cargues tu CSS global):

```css
@import 'jv-ui-kit/tokens.css';  /* colores, tipografía y modo claro/oscuro */
@import 'jv-ui-kit/fonts.css';   /* opcional: Inter y JetBrains Mono autoalojadas */
```

**2. Registra los componentes** una vez al arrancar la aplicación:

```ts
import 'jv-ui-kit';
```

**3. Úsalos** como cualquier etiqueta HTML:

```html
<jv-card title="Nuevo cliente">
  <jv-input label="Empresa" placeholder="Iberia Tech S.L." required></jv-input>
  <jv-button slot="footer" variant="primary">
    <jv-icon slot="prefix" name="check"></jv-icon>Guardar
  </jv-button>
</jv-card>
```

Los componentes emiten eventos con prefijo `jv-` (`jv-click`, `jv-change`, `jv-input`…) que atraviesan el Shadow DOM, así que puedes escucharlos desde cualquier framework.

## Componentes

| Categoría | Componentes |
| --- | --- |
| **Fundamentos** | `jv-button` · `jv-split-button` · `jv-icon` · `jv-badge` · `jv-avatar` / `jv-avatar-group` · `jv-spinner` · `jv-divider` · `jv-sparkline` · `jv-skeleton` |
| **Formularios** | `jv-input` · `jv-textarea` · `jv-select` · `jv-autocomplete` · `jv-number-input` · `jv-date-picker` · `jv-time-picker` · `jv-calendar` · `jv-slider` · `jv-rating` · `jv-checkbox` · `jv-checkbox-group` · `jv-switch` · `jv-radio-group` / `jv-radio` · `jv-segmented` · `jv-listbox` · `jv-tree-select` · `jv-color-picker` · `jv-otp-input` · `jv-file-upload` |
| **Página** | `jv-context-switcher` · `jv-page` / `jv-page-section` · `jv-form-section` · `jv-grid` · `jv-stack` · `jv-action-bar` |
| **Layout** | `jv-card` · `jv-panel` · `jv-stat` · `jv-descriptions` · `jv-modal` · `jv-drawer` · `jv-tabs` · `jv-accordion` · `jv-stepper` · `jv-splitter` · `jv-toolbar` · `jv-carousel` |
| **Navegación** | `jv-app-shell` · `jv-sidebar` / `jv-nav-item` / `jv-nav-group` · `jv-topbar` · `jv-breadcrumb` · `jv-command` |
| **Datos y feedback** | `jv-table` · `jv-paginator` · `jv-scheduler` · `jv-kanban` · `jv-tree` · `jv-org-chart` · `jv-relation-map` · `jv-timeline` · `jv-alert` · `jv-empty` · `jv-progress` · `jvToast()` · `jvConfirm()` · `jv-tooltip` · `jv-popover` · `jv-dropdown` · `jv-context-menu` |
| **Gráficos** | `jv-chart` (barras, líneas, áreas, donut, radar, mixtos) |

Los controles de formulario se integran con `<form>` nativos (`ElementInternals`): envían su valor y participan en la validación como un `<input>`.

### Validación

`required` funciona en todos los controles, y `jv-input` admite además `minlength`, `maxlength`, `pattern`, `min`, `max` y `step`. Si falta algo, el formulario no se envía, cada campo muestra su error y el foco va al primero:

```html
<form>
  <jv-input name="email" type="email" label="Correo" required></jv-input>
  <jv-select name="plan" label="Plan" required>
    <option value="pro">Pro</option>
  </jv-select>
  <jv-checkbox name="terminos" label="Acepto las condiciones" required></jv-checkbox>
  <jv-button type="submit">Enviar</jv-button>
</form>
```

- `campo.checkValidity()` comprueba sin mostrar nada; `campo.reportValidity()` muestra el error.
- `campo.setCustomValidity('Ese correo ya existe')` añade un error propio que bloquea el envío; con `''` se quita.
- La prop `error` solo pinta un mensaje (por ejemplo, el que devuelve tu API) y no bloquea el envío.
- Para desactivar la validación, añade `novalidate` al `<form>`. Angular lo hace por defecto: allí usa los `Validators` y muestra el mensaje con `[error]`.

### Selección múltiple

`jv-select` admite una o varias opciones, buscador, grupos e iconos:

```html
<jv-select id="equipo" label="Equipo" multiple searchable clearable></jv-select>
```

```ts
equipo.options = [
  { value: 'ana', label: 'Ana Ruiz', description: 'Diseño', group: 'Producto', icon: 'user' },
  { value: 'leo', label: 'Leo Vidal', group: 'Ventas' },
];
equipo.values = ['ana'];
equipo.addEventListener('jv-change', (e) => console.log(e.detail.values));
```

Si las opciones están en el servidor, añade `remote` y cárgalas al recibir `jv-search`:

```ts
equipo.addEventListener('jv-search', async (e) => {
  equipo.loading = true;
  equipo.options = await api.buscar(e.detail.query);
  equipo.loading = false;
});
```

### Fechas, números y sugerencias

```html
<jv-date-picker name="alta" label="Fecha de alta" min="2026-01-01" required></jv-date-picker>
<jv-date-picker id="periodo" label="Periodo" range clearable></jv-date-picker>
<jv-time-picker name="hora" label="Hora" min="08:00" max="20:00" step="30"></jv-time-picker>
<jv-number-input name="precio" label="Precio" format="currency" min="0"></jv-number-input>
<jv-slider id="presupuesto" label="Presupuesto" range max="5000" step="50" format="currency"></jv-slider>
<jv-rating name="servicio" label="Servicio" required></jv-rating>
<jv-autocomplete id="ciudad" label="Ciudad"></jv-autocomplete>

<jv-checkbox-group name="avisos" label="Avisarme por" max="2" required>
  <jv-checkbox value="email" label="Correo"></jv-checkbox>
  <jv-checkbox value="sms" label="SMS"></jv-checkbox>
</jv-checkbox-group>
```

```ts
periodo.presets = [{ label: 'Diciembre', value: '2026-12-01/2026-12-31' }];
periodo.isDateDisabled = (fecha) => festivos.includes(fecha);
ciudad.options = ['Madrid', 'Málaga', 'Sevilla'];
```

- Las **fechas** son texto ISO sin hora (`2026-12-24`) y los rangos, `inicio/fin`: no cambian de día por la zona horaria. El usuario las escribe y las lee en el formato de su idioma.
- Las **horas** son texto de 24 horas (`09:30`). El usuario puede escribir «930» o «9:30 pm».
- `jv-slider` usa `value` o, con `range`, `values` (`[200, 1500]`).
- `jv-number-input` entrega siempre un **número** o `null`. Con `format="percent"`, `0.15` es 15 %.
- `jv-autocomplete` admite texto libre. Para obligar a elegir de la lista, usa `jv-select searchable`.

### Calendario de eventos

`jv-scheduler` muestra eventos de cualquier clase (reuniones, vacaciones, turnos, horarios de servicios) por mes, semana, semana laborable, día o agenda. Con `editable`, el usuario pulsa un hueco para crear un evento, lo abre para cambiarlo o eliminarlo y lo arrastra para moverlo o alargarlo:

```html
<jv-scheduler id="agenda" view="week" editable></jv-scheduler>
```

```ts
agenda.events = [
  { id: '1', title: 'Revisión de diseño', start: '2026-12-17T10:30', end: '2026-12-17T12:00', location: 'Sala Norte' },
  { id: '2', title: 'Feria', start: '2026-12-16', end: '2026-12-18', color: 'danger' }, // sin hora: todo el día
];

agenda.addEventListener('jv-event-add', (e) => api.crear(e.detail.event));
agenda.addEventListener('jv-event-change', (e) => api.guardar(e.detail.event));
agenda.addEventListener('jv-event-delete', (e) => api.eliminar(e.detail.event.id));
```

- **Tamaños:** `size` (`sm`, `md`, `lg`) cambia la densidad y la altura; para otra altura, usa CSS (`style="height: 100%"`). En sitios estrechos el mes muestra puntos, así que también sirve en un panel lateral.
- **Cargar por fechas:** `jv-range-change` trae los días visibles (`start` y `end`), también al empezar.
- **Formulario propio:** cancela `jv-slot-click` y `jv-event-click` con `preventDefault()` y abre el tuyo.
- **Horas:** van sin zona horaria, como las ve el usuario. Si tu API las envía con zona (`…Z`), se muestran en la hora local, y al cambiarlas vuelven sin ella.

**Horarios, vacaciones y servicios.** Con `resources` se añaden tres vistas de cronograma (`timeline-day`, `timeline-week` y `timeline-month`), con una fila por servicio, persona o sala:

```html
<jv-scheduler id="servicios" view="timeline-week" resource-label="Servicio" new-label="Añadir horario" editable></jv-scheduler>
```

```ts
servicios.types = [
  { id: 'horario', label: 'Horario', color: 'primary' },
  { id: 'mantenimiento', label: 'Mantenimiento', color: 'warning' },
];
servicios.resources = [
  { id: 'soporte', title: 'Soporte', subtitle: 'Chat y teléfono', details: [{ label: 'Responsable', value: 'Ana Ruiz' }] },
];
servicios.events = [
  {
    id: '1',
    title: '', // se muestra el nombre del tipo
    type: 'horario',
    resource: 'soporte',
    start: '2026-12-14T09:00',
    end: '2026-12-14T18:00',
    repeat: { every: 'week', days: [1, 2, 3, 4, 5] }, // de lunes a viernes
    data: { plazas: 6 },
  },
];
servicios.fields = ['repeat', { key: 'plazas', label: 'Personas necesarias', type: 'number' }];
```

- **Tipos:** dan color e icono, se eligen en el formulario y salen en una leyenda que también los filtra.
- **Filas:** al pulsar su nombre se abre una ficha con sus `details` y sus eventos. Para abrir tu propia pantalla, cancela `jv-resource-click`. Un evento sin `resource`, como un festivo, va en la fila «General».
- **Repeticiones:** cada `day`, `week`, `month` o `year`, con `interval`, `until` y `except` opcionales. Los cambios se aplican a toda la serie; el formulario permite quitar un solo día.
- **Campos propios:** `fields` decide qué campos hay y en qué orden. Los tuyos se guardan en `event.data`.

### Tablero, árbol y buscador de comandos

```html
<jv-kanban id="tablero" addable></jv-kanban>
<jv-tree id="permisos" checkable></jv-tree>
<jv-command id="buscador"></jv-command>
```

```ts
tablero.columns = [
  { id: 'pendiente', title: 'Pendiente' },
  { id: 'curso', title: 'En curso', color: 'primary', limit: 3 },
];
tablero.cards = [{ id: '1', column: 'pendiente', title: 'Preparar la demo', tags: ['Ventas'], assignee: 'Ana Ruiz' }];
tablero.addEventListener('jv-card-move', (e) => api.mover(e.detail.card.id, e.detail.to, e.detail.index));

permisos.items = [
  { id: 'clientes', label: 'Clientes', children: [{ id: 'clientes.ver', label: 'Ver' }, { id: 'clientes.editar', label: 'Editar' }] },
];
permisos.addEventListener('jv-change', (e) => guardar(e.detail.checked)); // ['clientes.ver', …]

buscador.items = [{ id: 'facturas', label: 'Ir a facturas', group: 'Pantallas', data: '/facturas' }];
buscador.addEventListener('jv-select', (e) => router.navigate(e.detail.item.data));
```

- **`jv-kanban`** actualiza `cards` al mover una tarjeta; si cancelas `jv-card-move`, vuelve a su sitio. En pantallas táctiles se mantiene pulsada para cogerla. `renderCard` cambia su contenido.
- **`jv-tree`** admite `filter` y carga bajo demanda (`lazy` y `loadChildren`).
- **`jv-command`** se abre con Ctrl+K (⌘K en Mac): pon uno en la raíz de la aplicación.

### Archivos

```html
<jv-file-upload id="adjuntos" name="adjuntos" label="Adjuntos" multiple accept=".pdf,image/*" max-size="5MB"></jv-file-upload>
```

Los archivos viajan con el formulario. Si prefieres subirlos tú, muestra el avance de cada uno:

```ts
adjuntos.addEventListener('jv-change', (e) => e.detail.files.forEach(subir));

adjuntos.setProgress(archivo, 40);                   // de 0 a 100; null lo oculta
adjuntos.setFileError(archivo, 'No se ha podido subir.');
```

Los límites evitan errores del usuario, no sustituyen a la comprobación en tu servidor.

### Tarjetas, paneles e indicadores

```html
<jv-stat label="Ingresos" value="48250" value-format="currency" trend="12.4"
         trend-label="vs. mes anterior" series="12,18,15,22,27,31"></jv-stat>

<jv-panel title="Datos fiscales" collapsible>
  <jv-button slot="actions" size="sm">Editar</jv-button>
  …
</jv-panel>

<jv-card title="Iberia Tech" href="/clientes/42">Toda la tarjeta es un enlace.</jv-card>
<jv-card title="Plan Pro" selectable>Se marca al pulsarla (evento jv-card-select).</jv-card>

<!-- Con imagen, arriba o a un lado -->
<jv-card title="Sierra Norte" image="norte.jpg" image-alt="Montañas al atardecer">Ruta circular.</jv-card>
<jv-card title="Valle Alto" image="valle.jpg" image-position="start">Ruta lineal.</jv-card>

<!-- Varias imágenes en una tarjeta -->
<jv-card title="Local de Gran Vía">
  <jv-carousel slot="media" ratio="16/9" label="Fotos del local">
    <img src="1.jpg" alt="Entrada" />
    <img src="2.jpg" alt="Terraza" />
  </jv-carousel>
</jv-card>

<!-- Varias tarjetas en un carrusel: tres a la vez o las que quepan -->
<jv-carousel per-view="3" label="Rutas">
  <jv-card title="Sierra Norte" image="norte.jpg"></jv-card>
  …
</jv-carousel>
```

### Tabla de datos

Búsqueda sin acentos, filtros por columna, orden, paginación, selección y celdas con iconos, badges, avatares y botones:

```ts
const tabla = document.querySelector('jv-table');

tabla.columns = [
  { key: 'cliente', label: 'Cliente', type: 'avatar', sortable: true },
  { key: 'estado', label: 'Estado', type: 'badge', badge: { Activo: 'success', Baja: 'danger' } },
  { key: 'mrr', label: 'MRR', type: 'number', sortable: true, format: (v) => `${v} €` },
  {
    key: 'acciones', label: 'Acciones', type: 'actions',
    actions: [
      { id: 'editar', label: 'Editar', icon: 'pencil' },
      { id: 'eliminar', label: 'Eliminar', icon: 'trash-2', danger: true },
    ],
  },
];
tabla.data = clientes;
tabla.addEventListener('jv-row-action', (e) => console.log(e.detail.action, e.detail.row));
```

```html
<jv-table searchable selectable="multiple" page-size="10"></jv-table>
```

Para tablas grandes:

```ts
tabla.columns = [
  { key: 'cliente', label: 'Cliente', pinned: 'left', hideable: false },  // fija y siempre visible
  { key: 'mrr', label: 'MRR', type: 'number', footer: 'sum' },             // total al pie
];
tabla.rowDetail = (fila) => `Contrato ${fila.plan}`;                       // fila desplegable
boton.addEventListener('jv-click', () => tabla.exportCsv('clientes.csv')); // abre bien en Excel
```

```html
<jv-table columns-menu resizable clickable-rows></jv-table>
```

Para recordar lo que elige cada usuario, guarda `hiddenColumns` y `columnWidths` al recibir `jv-columns-change` y `jv-column-resize`.

¿Datos en el servidor? Con `lazy` la tabla no procesa nada y emite `jv-query` con la búsqueda, los filtros, el orden y la página para que tu API devuelva el resultado.

### Estructura de la aplicación

Barra lateral, barra superior y contenido ya conectados. En pantallas pequeñas, la lateral se convierte en un menú:

```html
<jv-app-shell>
  <jv-sidebar slot="sidebar" value="/clientes" collapsible>
    <strong slot="header">Mi empresa</strong>
    <jv-nav-item icon="house" label="Inicio" href="/"></jv-nav-item>
    <jv-nav-item icon="wallet" label="Ventas">
      <jv-nav-item label="Facturas" href="/ventas/facturas"></jv-nav-item>
    </jv-nav-item>
  </jv-sidebar>
  <jv-topbar slot="topbar">
    <jv-avatar slot="end" name="Ana Ruiz" size="sm" shape="circle"></jv-avatar>
  </jv-topbar>
  <!-- aquí va la página de cada ruta: <router-outlet>, <Outlet />, <RouterView />… -->
</jv-app-shell>
```

Con el router de tu framework, cancela el enlace y navega tú:

```ts
shell.addEventListener('jv-navigate', (e) => {
  e.preventDefault();
  router.navigateByUrl(e.detail.href);
});
```

Los iconos como `house` hay que registrarlos (ver [Iconos](#iconos)).

### Dashboards

Todas las páginas comparten formato. Cada ruta pinta una `jv-page` con migas, título y descripción; si reúne varias herramientas, cada una va en una `jv-page-section`, que sale como pestaña y tiene su propia ruta:

```html
<jv-page title="Usuarios" description="Quién tiene acceso y con qué rol." value="listado">
  <jv-page-section name="resumen" label="Resumen" icon="layout-dashboard">
    <jv-stack>
      <jv-grid min="200px">
        <jv-stat label="Personas con acceso" value="142"></jv-stat>
        <jv-stat label="Accesos esta semana" value="1045"></jv-stat>
      </jv-grid>
    </jv-stack>
  </jv-page-section>
  <jv-page-section name="listado" label="Listado" icon="list" badge="142">
    <jv-stack>
      <jv-toolbar label="Filtros">…</jv-toolbar>
      <jv-table caption="Usuarios" selectable="multiple" page-size="10"></jv-table>
    </jv-stack>
  </jv-page-section>
  <jv-page-section name="ajustes" label="Ajustes" icon="settings">
    <jv-stack>
      <jv-form-section title="Acceso" description="Cómo entran las personas.">…</jv-form-section>
      <jv-action-bar>
        <jv-button variant="neutral">Cancelar</jv-button>
        <jv-button type="submit">Guardar</jv-button>
      </jv-action-bar>
    </jv-stack>
  </jv-page-section>
</jv-page>
```

Al pulsar una pestaña, `jv-page` emite `jv-section-change`: cancélalo y navega a la ruta de esa sección. Las tres plantillas (panel de resumen, listado con filtros y formulario de ajustes), con su código de Angular, están en el apartado «Dashboards» de la [web de componentes](https://javimajado.github.io/javi-ui-lib/). Para que un agente de IA los monte igual, ver [Uso con agentes de IA](#uso-con-agentes-de-ia).

### Confirmaciones

```ts
import { jvConfirm, jvToast } from 'jv-ui-kit';

const ok = await jvConfirm({
  title: '¿Eliminar el cliente?',
  message: 'Se borrarán también sus facturas. No se puede deshacer.',
  variant: 'danger',
  onConfirm: () => api.eliminar(id),   // el botón muestra carga mientras tanto
});
if (ok) jvToast({ title: 'Cliente eliminado', message: 'Listo.', variant: 'success' });
```

### Asistente por pasos

```html
<jv-stepper linear>
  <jv-step value="cuenta" label="Cuenta" icon="user">…</jv-step>
  <jv-step value="plan" label="Plan" icon="layers">…</jv-step>
  <jv-step value="pago" label="Pago" icon="credit-card">…</jv-step>
</jv-stepper>
```

El evento `jv-step-change` es cancelable: llama a `preventDefault()` para no avanzar si el paso no es válido.

## Uso con frameworks

<details>
<summary><strong>Angular (16 o superior)</strong></summary>

```ts
// main.ts
import 'jv-ui-kit';
```

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  selector: 'app-clientes',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <jv-input label="Nombre" [value]="nombre" (jv-input)="nombre = $any($event).detail.value"></jv-input>
    <jv-button variant="primary" (jv-click)="guardar()">Guardar</jv-button>
  `,
})
export class ClientesComponent {
  nombre = '';
  guardar() {}
}
```

Para `formControlName` y `[(ngModel)]`, el paquete incluye `bindJvControlValueAccessor` en `jv-ui-kit/angular`. La directiva completa, lista para copiar, está en la [guía de Angular](https://github.com/javiMajado/javi-ui-lib/blob/main/docs/GUIA_INSTALACION.md#paso-4-opcional-usar-formcontrolname--ngmodel-con-reactive-forms).

</details>

<details>
<summary><strong>React 19</strong></summary>

```tsx
import 'jv-ui-kit/tokens.css';
import 'jv-ui-kit';

export function App() {
  return (
    <jv-card title="Panel React">
      <jv-button variant="primary" onjv-click={() => alert('¡Hola!')}>Acción</jv-button>
    </jv-card>
  );
}
```

React 19 pasa propiedades y eventos personalizados a los Web Components. En React 18, usa `ref` + `addEventListener('jv-click', …)`.

</details>

<details>
<summary><strong>Vue 3</strong></summary>

```ts
// vite.config.ts
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('jv-') } } })
```

```vue
<script setup lang="ts">
import 'jv-ui-kit';
</script>

<template>
  <jv-button variant="primary" @jv-click="guardar">Guardar</jv-button>
</template>
```

</details>

<details>
<summary><strong>HTML sin bundler (CDN)</strong></summary>

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/jv-ui-kit@1/dist/tokens.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/jv-ui-kit@1/dist/fonts.css" />
<script type="module">
  import 'https://cdn.jsdelivr.net/npm/jv-ui-kit@1/+esm';
</script>

<jv-button variant="primary">Hola mundo</jv-button>
```

jsDelivr resuelve las dependencias (`lit`, `lucide`) automáticamente. En producción, fija la versión exacta (`jv-ui-kit@1.0.0`).

</details>

## Iconos

`<jv-icon>` pinta SVG en línea que hereda el color y el tamaño del texto. Los iconos que usan los propios componentes ya vienen registrados; el resto de la colección de [Lucide](https://lucide.dev/icons) se registra a demanda:

```ts
import { registerIcons, Bell, Download, Rocket } from 'jv-ui-kit/icons';

registerIcons({ Bell, Download, Rocket });   // solo estos entran en tu bundle
```

```html
<jv-icon name="bell"></jv-icon>
<jv-icon name="rocket" size="lg" label="Despegar"></jv-icon>
```

No hay que instalar `lucide`: viene con la librería. Los iconos son SVG que viajan en tu paquete: no se descarga nada de un CDN ni de ningún otro servidor.

Para prototipos, `registerAllIcons()` desde `jv-ui-kit/icons` registra los 2.500. Con `addIconResolver()` puedes conectar cualquier otro set de iconos.

## Gráficos

`<jv-chart>` envuelve [Chart.js](https://www.chartjs.org/) con el tema de jv-ui-kit: paleta propia, tipografía, tooltips formateados en español y cambio automático entre claro y oscuro. Está en una entrada aparte para que Chart.js solo se cargue si lo usas:

```bash
npm install chart.js
```

```ts
import 'jv-ui-kit/charts';

grafico.data = {
  labels: ['Ene', 'Feb', 'Mar'],
  datasets: [
    { label: 'Ingresos', data: [42000, 48000, 51000] },
    { label: 'Objetivo', data: [45000, 47000, 50000], type: 'line' },
  ],
};
```

```html
<jv-chart id="grafico" type="bar" value-format="currency" height="320px" label="Ingresos mensuales"></jv-chart>

<!-- Sin dependencias, en el paquete principal: -->
<jv-sparkline values="12,18,15,22,27,31" type="area" show-last></jv-sparkline>
```

Tipos: `bar`, `line`, `pie`, `doughnut`, `radar`, `polarArea`, `scatter`, `bubble` y mixtos. Variantes con `stacked`, `horizontal` y `area`.

## Temas y personalización

```ts
import { setTheme, toggleTheme } from 'jv-ui-kit';

setTheme('dark');     // 'light' | 'dark' | 'system'
toggleTheme();
```

Para adaptar la librería a tu marca, cambia el color principal después de importar `tokens.css`. Los tonos al pasar el ratón, los fondos suaves y el borde de enfoque salen solos de él:

```css
:root {
  --jv-primary: #0f766e;
}
```

En la página **Tema** de [la web](https://javimajado.github.io/javi-ui-lib/) eliges los colores y los bordes, los ves aplicados y copias el CSS.

| Grupo | Variables principales |
| --- | --- |
| Marca | `--jv-primary`, `--jv-on-primary` (texto encima), `--jv-primary-text` (texto e iconos de ese color), `--jv-secondary` (con las mismas variantes), `--jv-accent` |
| Superficies y texto | `--jv-bg`, `--jv-surface`, `--jv-ink`, `--jv-ink-muted`, `--jv-border-color` |
| Estados | `--jv-success`, `--jv-warning`, `--jv-danger`, `--jv-info`; cada uno con su `-soft` y su `-border`, que se cambian aparte |
| Forma | `--jv-radius-sm/md/lg`, `--jv-shadow-sm/md/lg` |
| Gráficos | `--jv-chart-1` … `--jv-chart-8` |
| Tipografía | `--jv-font-sans`, `--jv-font-mono` |

La lista completa, con sus valores, está en [agents/API.md](https://github.com/javiMajado/javi-ui-lib/blob/main/agents/API.md).

**Modo oscuro.** Lo que pongas en `:root` vale para los dos modos. Si un color no queda bien en oscuro, o cambias fondos y textos, da también su valor oscuro:

```css
:root {
  --jv-primary: #1e3a8a;
  --jv-surface: #fffdf8;
}

[data-theme='dark'] {
  --jv-primary: #3b5fc0;
  --jv-surface: #1f2430;
}

/* Solo si usas setTheme('system') */
@media (prefers-color-scheme: dark) {
  [data-theme='system'] {
    --jv-primary: #3b5fc0;
    --jv-surface: #1f2430;
  }
}
```

## Uso con agentes de IA

Para que tu agente (Claude Code, Cursor, Codex…) monte pantallas con la librería, ejecuta esto una vez en tu proyecto:

```bash
npx jv-ui-kit init
```

Añade a `AGENTS.md` y `CLAUDE.md` unas líneas que le indican dónde está la guía, sin tocar lo que ya tengas. Después, pídele la pantalla con tus palabras, por ejemplo: «monta el dashboard de clientes con resumen, listado y ajustes». La guía le dice cómo: estructura de app, una `jv-page` por ruta y las tres plantillas, para que todas las pantallas salgan con el mismo formato.

La guía viene dentro del paquete y corresponde siempre a la versión instalada:

- [`agents/GUIA.md`](https://github.com/javiMajado/javi-ui-lib/blob/main/agents/GUIA.md): reglas, qué componente usar en cada caso, recetas y cómo revisar el resultado.
- [`agents/API.md`](https://github.com/javiMajado/javi-ui-lib/blob/main/agents/API.md): props, eventos, slots, métodos y tipos de cada componente.

## Idioma

Los componentes vienen en **español** por defecto e incluyen **inglés**. Un solo ajuste cambia los textos y el formato de números, monedas y fechas de toda la librería, y los componentes ya montados se actualizan solos:

```ts
import { configureJvUi } from 'jv-ui-kit';

configureJvUi({ locale: 'en-US' });   // textos en inglés, números 1,234.5
configureJvUi({ locale: 'auto' });    // idioma de <html lang> o del navegador
```

Puedes cambiar textos sueltos o añadir idiomas:

```ts
configureJvUi({ strings: { table: { search: 'Buscar clientes…' } } });

import { registerJvLocale } from 'jv-ui-kit';
registerJvLocale('pt', {
  common: { cancel: 'Cancelar', close: 'Fechar' },
  table: { selected: (n) => `${n} selecionadas` },
});
configureJvUi({ locale: 'pt-BR' });   // lo que no traduzcas sale en inglés
```

Las props de cada componente (`cancel-text`, `empty-text`, `search-placeholder`…) siguen teniendo prioridad sobre el catálogo.

## Fuentes

`jv-ui-kit/fonts.css` incluye Inter y JetBrains Mono **autoalojadas**: sin peticiones a Google Fonts (mejor para el RGPD). Son fuentes variables en woff2 con solo los caracteres latinos; una página típica descarga unos 48 kB. Es opcional: sin ella, los componentes usan la fuente del sistema.

## Accesibilidad

- Todos los controles son accesibles con teclado y muestran el foco con claridad.
- Los modales atrapan el foco, lo devuelven al cerrar y, en acciones peligrosas, lo colocan en «Cancelar».
- Las tablas anuncian el orden (`aria-sort`) y la selección; los iconos decorativos se ocultan a lectores de pantalla.
- Los tooltips se pueden recorrer con el ratón y se cierran con Escape (WCAG 1.4.13).
- Los gráficos exponen sus datos en una tabla oculta para lectores de pantalla.
- Se respeta `prefers-reduced-motion`.

## Desarrollo

```bash
git clone https://github.com/javiMajado/javi-ui-lib.git
cd javi-ui-lib
npm install
npm run dev          # explorador de componentes con ejemplos editables
npm test             # tests (Vitest)
npm run build        # compila la librería en dist/
npm run agents       # regenera agents/API.md (hazlo si cambias props, eventos o slots)
```

### Publicar una versión

Las versiones se publican solas desde GitHub Actions, con *trusted publishing* (sin tokens) y *provenance* verificable en npm:

```bash
npm version minor        # o patch / major: pasa «[Sin publicar]» del CHANGELOG a la nueva versión
git push --follow-tags   # la etiqueta vX.Y.Z lanza los tests, publica en npm y crea la release
```

## Licencia

[MIT](https://github.com/javiMajado/javi-ui-lib/blob/main/LICENSE) © Javi Majado.
Incluye los iconos de [Lucide](https://lucide.dev) (ISC) y las fuentes Inter y JetBrains Mono (SIL Open Font License 1.1).

<sub>Antes se publicaba como `@javimajado1/jv-ui`. Ese paquete está obsoleto: instala `jv-ui-kit`.</sub>
