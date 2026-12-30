# Guía de jv-ui-kit para agentes de IA

Léela antes de crear o cambiar pantallas en un proyecto que use `jv-ui-kit`. Corresponde a la versión instalada en `node_modules`.

La API exacta de cada componente está en [API.md](API.md), junto a este archivo. Es larga: **busca `## jv-table`** (o el componente que sea) y lee solo esa sección.

## Cómo trabajar

1. Comprueba que el proyecto tiene la [instalación](#instalación) hecha. Si falta algo, complétalo.
2. Elige componentes con la [tabla de abajo](#qué-componente-usar) y parte de la [receta](#recetas) más parecida. Si te piden un **dashboard**, un panel de administración o una pantalla nueva de la aplicación, empieza por la receta [Dashboard](#dashboard).
3. Lee en `API.md` la sección de **cada** componente que vayas a usar. No supongas props, valores, eventos ni slots por lo que hacen otras librerías: un atributo inventado no da error, simplemente no hace nada.
4. Registra los [iconos](#iconos) que uses.
5. Haz la [inspección](#inspección) antes de dar la pantalla por terminada.

## Reglas

**Haz**

- Usa el componente `jv-*` siempre que exista. Nada de `<button>`, `<input>`, `<select>`, `<table>` o modales propios.
- Monta cada página con `jv-page` (ver [Dashboard](#dashboard)). Dentro, apila los bloques con `jv-stack` y reparte tarjetas con `jv-grid`; no inventes márgenes ni rejillas propias.
- Toma colores, radios y sombras de las variables `--jv-*` (`color: var(--jv-ink-muted)`). Así el modo oscuro funciona solo.
- Cubre los tres estados de cualquier dato remoto: cargando (`loading`, `jv-skeleton`), vacío (`jv-empty`) y error (`jv-alert variant="danger"`).
- Pide confirmación con `jvConfirm` antes de borrar, y avisa del resultado con `jvToast`.
- Un solo botón `variant="primary"` por zona. Los demás, `neutral` u `outline`; `danger` solo para lo destructivo.

**No hagas**

- No cargues iconos, fuentes ni la librería desde un CDN. Todo sale de `node_modules`.
- No instales otra librería de componentes o de iconos para algo que ya está aquí.
- No pongas colores fijos (`#fff`, `gray`) ni reglas para el modo oscuro.
- No intentes cambiar el interior de un componente con CSS: está en Shadow DOM y tus selectores no llegan. Usa sus props, sus slots o las variables `--jv-*`.
- No edites nada dentro de `node_modules`.
- No dejes un botón de solo icono sin `aria-label`.

## Instalación

```bash
npm install jv-ui-kit
npm install chart.js   # solo si hay gráficos
```

Estilos globales (`styles.css` o equivalente):

```css
@import 'jv-ui-kit/tokens.css';
@import 'jv-ui-kit/fonts.css';   /* opcional: Inter y JetBrains Mono, incluidas en el paquete */

body {
  margin: 0;
  background: var(--jv-bg);
  color: var(--jv-ink);
  font-family: var(--jv-font-sans);
}
```

Al arrancar la aplicación (`main.ts`), una sola vez:

```ts
import 'jv-ui-kit';            // registra todas las etiquetas jv-*
import 'jv-ui-kit/charts';     // solo si usas jv-chart
import './iconos';             // ver «Iconos»
```

Tema e idioma, si hacen falta: `setTheme('dark' | 'light' | 'system')` y `configureJvUi({ locale: 'en-US' })`. Por defecto, claro y en español.

Para los colores de la marca, cambia `--jv-primary` (y `--jv-secondary` si hace falta) en `:root`, después de `tokens.css`. Los tonos `-hover`, `-active` y `-soft` salen solos: no los escribas. Lo de `:root` vale también en oscuro; si ahí no se lee bien, da otro valor en `[data-theme='dark']`.

## Qué componente usar

| Necesitas | Usa |
| --- | --- |
| Estructura de la aplicación con menú | `jv-app-shell` con `jv-sidebar` y `jv-topbar` |
| Elegir con qué marca, cliente o sede se trabaja (cambiar de contexto) | `jv-context-switcher` en el slot `header` de `jv-sidebar` (y otro `compact` en `header-collapsed`); nunca un `jv-select` en la cabecera |
| Un dashboard o panel de administración completo | Receta [Dashboard](#dashboard): `jv-app-shell` + `jv-page` con `jv-page-section` + las tres plantillas |
| Una página cualquiera: cabecera con título, descripción y migas | `jv-page` (siempre, ver [Dashboard](#dashboard)) |
| Varias herramientas en una página (Resumen, Listado, Ajustes) | `jv-page-section` dentro de `jv-page`, una por herramienta y cada una una ruta |
| Bloques uno debajo de otro con la separación estándar | `jv-stack` |
| Tarjetas o KPIs en columnas que se ajustan al ancho | `jv-grid` (`min`, `data-span` en los hijos) |
| Bloque de ajustes con título y explicación a la izquierda | `jv-form-section` |
| Guardar y Cancelar al pie de un formulario, siempre a la vista | `jv-action-bar` |
| Saber dónde está el usuario | `jv-breadcrumb` (en una página, `breadcrumb` de `jv-page`) |
| Listado con búsqueda, orden, páginas o acciones | `jv-table` |
| Buscador, filtros y botones encima de un listado | `jv-toolbar` (acciones en el slot `end`) |
| Cifra destacada (KPI) | `jv-stat` |
| Ficha con los datos de algo (pantalla de detalle) | `jv-descriptions` con `jv-description` |
| Historial de actividad | `jv-timeline` con `jv-timeline-item` |
| Tareas u oportunidades por estado, que se arrastran | `jv-kanban` |
| Elementos anidados: carpetas, categorías, permisos | `jv-tree` (`checkable` para marcar) |
| Organigrama o cualquier jerarquía con líneas (personas, departamentos, sedes, plataformas, servicios) | `jv-org-chart` (`orientation="horizontal"` de izquierda a derecha, `avatars` para personas, `renderNode` para tarjetas propias, `collapsible`) |
| Relaciones n-n entre columnas (sedes → plataformas → servicios, dependencias): un elemento con varios orígenes o destinos | `jv-relation-map` (`columns`, `nodes` con `column`, `links` `{ from, to }`; `isolate` para ver solo lo relacionado) |
| Gráfico | `jv-chart`; en miniatura, `jv-sparkline` |
| Agrupar contenido suelto | `jv-card` (`image` si lleva una foto, `header-image` para un logo junto al título, botones abajo con `slot="actions"`) |
| Varias fotos o tarjetas en fila | `jv-carousel`; dentro de una tarjeta, en su slot `media` |
| Sección de página con acciones o plegable | `jv-panel` |
| Varias secciones que se abren y cierran | `jv-accordion` |
| Vistas alternativas de lo mismo dentro de un bloque | `jv-tabs` (para las herramientas de una página, `jv-page-section`) |
| Proceso por pasos | `jv-stepper` |
| Lista y detalle a la vez | `jv-splitter` |
| Formulario corto o decisión | `jv-modal`; para confirmar, `jvConfirm()` |
| Formulario largo o detalle sin salir de la página | `jv-drawer` |
| Elegir de una lista | `jv-select` (`searchable` si es larga, `multiple` si son varias) |
| Elegir de una jerarquía (departamento, categoría, ubicación) | `jv-tree-select` (`leaf-only` si solo valen las hojas, `multiple` para varias) |
| Color (de marca, de una etiqueta, de un tipo de evento) | `jv-color-picker` (`swatches` con los colores sugeridos) |
| Texto libre con sugerencias | `jv-autocomplete` |
| Pocas opciones, todas a la vista | `jv-radio-group` o `jv-checkbox-group` |
| Cambiar de vista o filtrar con 2 a 5 opciones (lista o tarjetas, día o semana) | `jv-segmented` (`multiple` si se combinan) |
| Elegir varias de una lista larga viéndolas todas (permisos, roles) | `jv-listbox` (`multiple`, `searchable`); con poco sitio, `jv-select multiple` |
| Contraseña | `jv-input type="password" revealable`; al crearla, también `strength` |
| Código de verificación (SMS, correo, doble factor) | `jv-otp-input`; comprueba el código en `jv-complete` |
| Activar algo al momento | `jv-switch`; si se guarda con el formulario, `jv-checkbox` |
| Número, importe o porcentaje | `jv-number-input` |
| Fecha o periodo | `jv-date-picker` (`range`) |
| Hora | `jv-time-picker`; fecha y hora, los dos campos juntos |
| Cantidad aproximada o intervalo (filtros) | `jv-slider` (`range`); si importa la cifra exacta, `jv-number-input` |
| Valoración | `jv-rating` (`readonly` para mostrarla) |
| Reuniones, citas o eventos en un calendario | `jv-scheduler` (`editable` para crearlos y moverlos) |
| Horarios, turnos, vacaciones o reservas por servicio, persona o sala | `jv-scheduler` con `resources` y `view="timeline-week"` o `timeline-month`; lo que se repite, con `repeat` |
| Archivos | `jv-file-upload` |
| Aviso en la página / aviso pasajero | `jv-alert` / `jvToast()` |
| Nada que mostrar / cargando | `jv-empty` / `jv-skeleton`, `jv-spinner`, `jv-progress` |
| Estado o etiqueta | `jv-badge` |
| Menú de acciones | `jv-dropdown` (submenús con `children`) |
| Acción principal con alternativas (Guardar / Guardar y cerrar) | `jv-split-button` |
| Acciones con el botón derecho (filas, tarjetas) | `jv-context-menu` envolviendo el contenido; sobre `jv-table`, la fila llega antes en `jv-row-contextmenu` |
| Filtros, ficha rápida u otro contenido junto a un botón | `jv-popover`; un texto corto, `jv-tooltip` |
| Ir a cualquier pantalla con Ctrl+K | `jv-command`, uno en la raíz |
| Varias personas en poco sitio | `jv-avatar-group` |

## Cómo se enlazan

Son elementos HTML estándar. Los textos, números y booleanos van como atributos; los **arrays, objetos y funciones van como propiedades**, no como atributos (algunas listas admiten JSON; lo indica `API.md`). Los eventos empiezan por `jv-` y traen los datos en `event.detail`.

| | Propiedad | Evento |
| --- | --- | --- |
| Angular | `[options]="paises"` | `(jv-change)="pais = $any($event).detail.value"` |
| React 19 | `options={paises}` | `onjv-change={(e) => setPais(e.detail.value)}` |
| Vue 3 | `:options="paises"` | `@jv-change="pais = $event.detail.value"` |
| Sin framework | `el.options = paises` | `el.addEventListener('jv-change', …)` |

- **Angular:** añade `schemas: [CUSTOM_ELEMENTS_SCHEMA]` al componente. Angular tampoco avisa de atributos mal escritos: repásalos con `API.md`. Para `formControlName` y `ngModel` hace falta una directiva; cópiala del [anexo](#anexo-directiva-para-formularios-de-angular).
- **React 18:** no conecta propiedades ni eventos; usa `ref`. **React con TypeScript:** declara las etiquetas como en el [anexo](#anexo-etiquetas-jv--en-react-con-typescript).
- **Vue:** `isCustomElement: (tag) => tag.startsWith('jv-')` en `vite.config.ts`.

Errores habituales:

- **Los arrays y objetos se sustituyen, no se modifican.** `tabla.data = [...tabla.data, fila]` repinta; `tabla.data.push(fila)` no.
- **No crees arrays en la plantilla** (`[columns]="getColumns()"`): defínelos una vez en la clase o fuera del componente.
- **Los eventos burbujean.** Un `jv-change` de un campo también llega al `jv-tabs` que lo contiene, y el `jv-close` de un aviso al `jv-modal` de fuera. Si escuchas en un contenedor, comprueba que `event.target === event.currentTarget`.
- **Un modal o drawer se cierra solo** y avisa con `jv-close`: pon ahí tu variable a `false`, o no podrás volver a abrirlo.
- **Booleanos:** en HTML, `disabled="false"` sigue siendo verdadero; quita el atributo o enlaza la propiedad. Excepción: los que en `API.md` dicen «Se desactiva con…».
- **Fechas:** texto `AAAA-MM-DD`, nunca `Date`. Con `range`, `inicio/fin`.
- **Porcentajes:** en `jv-number-input`, `jv-stat` y `jv-chart`, `0.15` es 15 %. Pero `trend` de `jv-stat` va en puntos: `12.4` es +12,4 %.

## Iconos

`jv-icon` y las props `icon` usan nombres de [Lucide](https://lucide.dev/icons). Los que necesitan los propios componentes ya vienen registrados (lista en `API.md`); **los demás hay que registrarlos**. Un icono sin registrar no da error: no se ve.

Ten un único archivo, por ejemplo `src/iconos.ts`:

```ts
import { registerIcons, House, Plus, Trash2, Users, Wallet } from 'jv-ui-kit/icons';

registerIcons({ House, Plus, Trash2, Users, Wallet });
```

- Impórtalos siempre de `jv-ui-kit/icons`. No instales `lucide`: ya viene con la librería.
- Se importa en PascalCase (`Trash2`) y se usa en kebab-case (`trash-2`).
- Comprueba que existen antes de usarlos. Esto escribe los que no: `node -e "import('jv-ui-kit/icons').then((l) => console.log(['Trash2', 'House'].filter((n) => !(n in l))))"`
- No uses `registerAllIcons()` en una aplicación: mete en el paquete los 2.500.

## Recetas

Adáptalas: los nombres y datos son de ejemplo.

### Estructura de la aplicación

```html
<jv-app-shell>
  <jv-sidebar slot="sidebar" value="/clientes" collapsible>
    <strong slot="header">Mi empresa</strong>
    <strong slot="header-collapsed">ME</strong>
    <jv-nav-item icon="house" label="Inicio" href="/"></jv-nav-item>
    <jv-nav-item icon="users" label="Clientes" href="/clientes" badge="12"></jv-nav-item>
    <jv-nav-group label="Gestión">
      <jv-nav-item icon="wallet" label="Ventas">
        <jv-nav-item label="Facturas" href="/ventas/facturas"></jv-nav-item>
      </jv-nav-item>
    </jv-nav-group>
  </jv-sidebar>
  <jv-topbar slot="topbar">
    <jv-avatar slot="end" name="Ana Ruiz" size="sm" shape="circle"></jv-avatar>
  </jv-topbar>
  <!-- aquí va la página: <router-outlet>, <Outlet />, <RouterView />… -->
</jv-app-shell>
```

Un `jv-nav-item` con otros dentro es un **apartado con submenú**: se despliega y no navega. Solo un nivel (apartado → páginas): si una página reúne varias herramientas, van como `jv-page-section`, no como otro nivel de menú. Con la barra contraída, el apartado abre sus páginas en un menú flotante; no hagas nada para eso. Usa `jv-nav-group` solo como título que separa bloques de entradas.

Va **una sola vez**, en el componente raíz; cada ruta pinta su `jv-page` dentro. Para navegar con el router, escucha `jv-navigate` en `jv-app-shell`, llama a `event.preventDefault()` y navega a `event.detail.href`. Da a `value` de `jv-sidebar` la ruta actual, entera: con `/admin/usuarios/listado` marca la entrada `/admin/usuarios` y despliega su apartado. Las migas de pan no van en la barra superior: las pone cada `jv-page`. El contenido ya tiene margen y scroll propios: no los añadas.

### Dashboard

Un dashboard (o panel de administración) se monta siempre igual, en tres capas:

1. **Estructura de app**, una vez en el componente raíz: `jv-app-shell` con `jv-sidebar collapsible` y `jv-topbar` (receta [Estructura de la aplicación](#estructura-de-la-aplicación)). Si se trabaja sobre una marca, cliente o sede a elegir, `jv-context-switcher` en la cabecera de la barra:

   ```html
   <jv-context-switcher slot="header" label="Marca" favoritable storage-key="marcas" hotkey="m"></jv-context-switcher>
   <jv-context-switcher slot="header-collapsed" label="Marca" compact favoritable storage-key="marcas"></jv-context-switcher>
   ```

   Dales a los dos `items` y el mismo `value`. Pon la marca en la URL (`/marca/:marca/...`): en `jv-change`, llama a `preventDefault()` y navega a la misma pantalla con la otra marca. Si hay cambios sin guardar, pregunta antes.
2. **Una `jv-page` por ruta**, con migas, título y descripción. Cada página de un submenú es una ruta y una `jv-page`; sus migas incluyen el apartado (`Inicio › Administración › Roles`). Si la página reúne varias herramientas, una `jv-page-section` por herramienta, y cada una con su ruta.
3. **Cada sección sigue una de las tres plantillas**: panel de resumen, listado con filtros o formulario de ajustes (abajo).

No inventes otra disposición: así todas las pantallas del equipo se ven iguales. La web de la librería tiene las tres funcionando en el apartado «Dashboards».

**Toda página empieza por `jv-page`**, aunque solo tenga una cosa: así todas tienen la misma cabecera, márgenes y separaciones. Lleva `title`, una `description` de una frase y `breadcrumb` (o `back-href` si es una página de detalle). Si la página reúne varias herramientas, cada una va en un `jv-page-section` y sale como pestaña bajo la cabecera. No uses `jv-tabs` para esto: `jv-tabs` es para vistas alternativas dentro de un bloque.

Cada sección es una ruta (`/usuarios/:seccion`): la URL manda, la página no cambia sola.

```html
<!-- usuarios.component.html -->
<jv-page
  title="Usuarios"
  description="Quién tiene acceso a la plataforma, con qué rol y cómo entra."
  [breadcrumb]="[{ label: 'Inicio', href: '/inicio' }, { label: 'Usuarios' }]"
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
```

```ts
// usuarios.component.ts
seccion = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('seccion') ?? 'resumen')), { initialValue: 'resumen' });
private router = inject(Router);

irASeccion(e: Event) {
  e.preventDefault(); // manda la URL
  this.router.navigate(['/usuarios', (e as CustomEvent<{ name: string }>).detail.name]);
}

// app.routes.ts
{ path: 'usuarios', redirectTo: 'usuarios/resumen', pathMatch: 'full' },
{ path: 'usuarios/:seccion', component: UsuariosComponent },
```

El contenido de cada sección sigue una de tres plantillas, siempre con `jv-stack` como raíz para que la separación entre bloques sea la misma en todas:

- **Panel de resumen**: `jv-grid` con los `jv-stat` y debajo otro `jv-grid` con tarjetas de gráficos (`data-span="2"` para la ancha). Ver [Panel de indicadores](#panel-de-indicadores).
- **Listado con filtros**: `jv-toolbar` (buscador y filtros a la izquierda, botones en `slot="end"`) y `jv-table` debajo. Ver [Listado con alta y borrado](#listado-con-alta-y-borrado-angular).
- **Formulario de ajustes**: un `jv-form-section` por bloque y `jv-action-bar` con Cancelar y Guardar al final. Ver [Formulario](#formulario).

No pongas márgenes entre bloques ni un `h1` propio: los dan `jv-page` y `jv-stack`.

### Listado con alta y borrado (Angular)

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { jvConfirm, jvToast, type JvTableColumn } from 'jv-ui-kit';

interface Cliente {
  id: number;
  nombre: string;
  estado: 'Activo' | 'Baja';
  mrr: number;
}

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

@Component({
  selector: 'app-clientes',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <jv-table
      caption="Clientes"
      searchable
      page-size="10"
      [columns]="columnas"
      [data]="clientes"
      [loading]="cargando"
      (jv-row-action)="accion($any($event).detail)"
    >
      <jv-button slot="toolbar-end" (jv-click)="abierto = true">
        <jv-icon slot="prefix" name="plus" size="sm"></jv-icon>Nuevo cliente
      </jv-button>
    </jv-table>

    <jv-modal
      title="Nuevo cliente"
      confirm-text="Guardar"
      [open]="abierto"
      [beforeConfirm]="guardar"
      (jv-close)="cerrar($event)"
    >
      <jv-input
        label="Nombre"
        required
        [value]="nombre"
        [error]="error"
        (jv-input)="nombre = $any($event).detail.value"
      ></jv-input>
    </jv-modal>
  `,
})
export class ClientesComponent {
  clientes: Cliente[] = [{ id: 1, nombre: 'Iberia Tech', estado: 'Activo', mrr: 1200 }];
  cargando = false;
  abierto = false;
  nombre = '';
  error = '';

  columnas: JvTableColumn[] = [
    { key: 'nombre', label: 'Cliente', type: 'avatar', sortable: true },
    { key: 'estado', label: 'Estado', type: 'badge', badge: { Activo: 'success', Baja: 'neutral' } },
    { key: 'mrr', label: 'MRR', type: 'number', sortable: true, format: (v) => euros.format(Number(v)) },
    {
      key: 'acciones',
      label: 'Acciones',
      type: 'actions',
      actions: [{ id: 'eliminar', label: 'Eliminar', icon: 'trash-2', danger: true }],
    },
  ];

  /** Si devuelve false, el modal sigue abierto. También puede ser asíncrona. */
  guardar = (): boolean => {
    this.error = this.nombre.trim() ? '' : 'Escribe el nombre.';
    if (this.error) return false;
    this.clientes = [...this.clientes, { id: Date.now(), nombre: this.nombre, estado: 'Activo', mrr: 0 }];
    jvToast({ message: 'Cliente creado.', variant: 'success' });
    return true;
  };

  cerrar(evento: Event) {
    if (evento.target !== evento.currentTarget) return;
    this.abierto = false;
    this.nombre = this.error = '';
  }

  async accion({ action, row }: { action: string; row: Cliente }) {
    if (action !== 'eliminar') return;
    const ok = await jvConfirm({
      title: `¿Eliminar a ${row.nombre}?`,
      message: 'No se puede deshacer.',
      variant: 'danger',
    });
    if (!ok) return;
    this.clientes = this.clientes.filter((c) => c.id !== row.id);
    jvToast({ message: 'Cliente eliminado.', variant: 'success' });
  }
}
```

En un proyecto sin zone.js o con `OnPush`, guarda el estado en `signal()`. Si los datos se paginan en el servidor, añade `lazy` y `total-records`, y pide los datos al recibir `jv-query`.

### Formulario

```html
<form id="alta">
  <jv-stack>
    <jv-form-section title="Datos del cliente" description="Cómo aparece en facturas y avisos.">
      <jv-input name="nombre" label="Nombre" required></jv-input>
      <jv-input name="email" type="email" label="Correo" required></jv-input>
      <jv-select name="plan" label="Plan" required>
        <option value="basico">Básico</option>
        <option value="pro">Pro</option>
      </jv-select>
    </jv-form-section>
    <jv-form-section title="Facturación" description="Cuándo empieza y cuánto paga.">
      <jv-date-picker name="alta" label="Fecha de alta"></jv-date-picker>
      <jv-number-input name="cuota" label="Cuota" format="currency" min="0"></jv-number-input>
    </jv-form-section>
    <jv-action-bar>
      <jv-button type="reset" variant="neutral">Vaciar</jv-button>
      <jv-button type="submit">Guardar</jv-button>
    </jv-action-bar>
  </jv-stack>
</form>
```

```ts
const form = document.querySelector<HTMLFormElement>('#alta')!;
form.addEventListener('submit', (evento) => {
  evento.preventDefault(); // solo llega aquí si todos los campos son válidos
  const datos = Object.fromEntries(new FormData(form));
});
```

Para un formulario corto dentro de un modal o una tarjeta, pon los campos en un `jv-card` y los botones en su `slot="actions"`.

Los campos se validan solos al enviar y muestran su mensaje. `error` pinta un mensaje (el de tu API) pero no bloquea; `setCustomValidity()` sí. En Angular, los formularios llevan `novalidate`: valida con `Validators` y pasa el texto por `[error]`.

### Panel de indicadores

```html
<jv-stack>
  <jv-grid min="220px">
    <jv-stat label="Ingresos" value="48250" value-format="currency" trend="12.4"
             trend-label="vs. mes anterior" series="12,18,15,22,27,31"></jv-stat>
    <jv-stat label="Bajas" value="0.031" value-format="percent" trend="-0.4" invert-trend></jv-stat>
  </jv-grid>
  <jv-panel title="Ingresos por mes">
    <jv-chart id="ingresos" type="bar" value-format="currency" label="Ingresos por mes"></jv-chart>
  </jv-panel>
</jv-stack>
```

```ts
import type { JvChart } from 'jv-ui-kit/charts';

document.querySelector<JvChart>('#ingresos')!.data = {
  labels: ['Ene', 'Feb', 'Mar'],
  datasets: [{ label: 'Ingresos', data: [42000, 48000, 51000] }],
};
```

### Ficha con pestañas

```html
<jv-tabs value="datos" variant="underline">
  <jv-tab name="datos">Datos</jv-tab>
  <jv-tab name="facturas">Facturas</jv-tab>
  <jv-tab-panel name="datos">
    <jv-panel title="Datos fiscales">
      <jv-button slot="actions" size="sm" variant="neutral">Editar</jv-button>
      Contenido
    </jv-panel>
  </jv-tab-panel>
  <jv-tab-panel name="facturas">
    <jv-empty title="Aún no hay facturas" description="Aparecerán aquí al emitir la primera.">
      <jv-button slot="actions">Nueva factura</jv-button>
    </jv-empty>
  </jv-tab-panel>
</jv-tabs>
```

## Inspección

Antes de dar una pantalla por terminada:

1. Compila el proyecto y comprueba los tipos.
2. Repasa cada etiqueta `jv-*` que hayas escrito contra su sección de `API.md`: atributos, valores, eventos y slots.
3. Busca en lo que has escrito colores fijos, `<button>`, `<input>`, `<select>` o `<table>` nativos y direcciones de CDN. No debería quedar ninguno.
4. Si puedes abrir la página en un navegador, ejecuta esto en la consola. Las dos listas deben salir vacías y `sinEstilos`, `false`:

```js
(() => {
  const nodes = [];
  const walk = (root) =>
    root.querySelectorAll('*').forEach((el) => {
      nodes.push(el);
      if (el.shadowRoot) walk(el.shadowRoot);
    });
  walk(document);
  const unique = (list) => [...new Set(list)];
  return {
    etiquetasQueNoExisten: unique(nodes.map((n) => n.localName).filter((t) => t.startsWith('jv-') && !customElements.get(t))),
    iconosSinRegistrar: unique(
      nodes.filter((n) => n.localName === 'jv-icon' && n.name && !n.shadowRoot?.querySelector('svg')).map((n) => n.name)
    ),
    sinEstilos: !getComputedStyle(document.documentElement).getPropertyValue('--jv-primary'),
  };
})();
```

5. Mírala en claro y en oscuro (`document.documentElement.dataset.theme = 'dark'`), en ancho de móvil y sin datos. Recórrela con el tabulador.
6. Di qué has comprobado y qué no. Si algo no se puede hacer con la librería, dilo en vez de imitarlo con código propio.

## Anexo: directiva para formularios de Angular

Crea el archivo una vez y añade la directiva a `imports` de cada componente con `formControlName` o `ngModel`:

```ts
import { Directive, ElementRef, forwardRef, inject, OnDestroy, OnInit } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { bindJvControlValueAccessor, writeJvControlValue, type JvFormControlElement } from 'jv-ui-kit/angular';

@Directive({
  selector:
    'jv-input[formControlName], jv-textarea[formControlName], jv-select[formControlName], jv-radio-group[formControlName], jv-number-input[formControlName], jv-date-picker[formControlName], jv-autocomplete[formControlName], jv-checkbox-group[formControlName], jv-file-upload[formControlName], jv-time-picker[formControlName], jv-slider[formControlName], jv-rating[formControlName], jv-segmented[formControlName], jv-listbox[formControlName], jv-otp-input[formControlName], jv-tree-select[formControlName], jv-color-picker[formControlName], jv-checkbox[formControlName], jv-switch[formControlName], jv-input[ngModel], jv-textarea[ngModel], jv-select[ngModel], jv-radio-group[ngModel], jv-number-input[ngModel], jv-date-picker[ngModel], jv-autocomplete[ngModel], jv-checkbox-group[ngModel], jv-file-upload[ngModel], jv-time-picker[ngModel], jv-slider[ngModel], jv-rating[ngModel], jv-segmented[ngModel], jv-listbox[ngModel], jv-otp-input[ngModel], jv-tree-select[ngModel], jv-color-picker[ngModel], jv-checkbox[ngModel], jv-switch[ngModel]',
  standalone: true,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => JvValueAccessorDirective), multi: true }],
})
export class JvValueAccessorDirective implements ControlValueAccessor, OnInit, OnDestroy {
  private el = inject<ElementRef<JvFormControlElement>>(ElementRef).nativeElement;
  private isBoolean = this.el.tagName === 'JV-CHECKBOX' || this.el.tagName === 'JV-SWITCH';
  private onChange: (value: unknown) => void = () => {};
  private onTouched: () => void = () => {};
  private unbind?: () => void;

  ngOnInit() {
    this.unbind = bindJvControlValueAccessor(
      this.el,
      this.isBoolean,
      (value) => this.onChange(value),
      () => this.onTouched()
    );
  }

  ngOnDestroy() {
    this.unbind?.();
  }

  writeValue(value: unknown) {
    writeJvControlValue(this.el, this.isBoolean, value);
  }

  registerOnChange(fn: (value: unknown) => void) {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean) {
    this.el.disabled = disabled;
  }
}
```

Valor de cada control: `string[]` en `jv-select multiple` y `jv-checkbox-group`, `number | null` en `jv-number-input`, `File[]` en `jv-file-upload`, `boolean` en `jv-checkbox` y `jv-switch`, y texto en los demás.

## Anexo: etiquetas `jv-*` en React con TypeScript

Sin esto, TypeScript no conoce las etiquetas. En `src/jv-ui-kit.d.ts`:

```ts
import 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      [tag: `jv-${string}`]: any;
    }
  }
}
```
