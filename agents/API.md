# Referencia de la API de jv-ui-kit

<!-- Generado desde el código con `npm run agents`. No lo edites a mano. -->

Es una referencia para consultar, no para leer entera: busca `## jv-…` o el nombre del tipo. Cómo se montan las pantallas está en [GUIA.md](GUIA.md).

Cada prop aparece como `nombre: tipo = valor por defecto`. El atributo HTML se llama igual salvo que se indique otro. «Solo propiedad» significa que no se puede escribir en el HTML: se asigna desde código o con el enlace del framework. Todos los eventos son `CustomEvent`, burbujean y atraviesan el Shadow DOM.

**Componentes:** `jv-accordion`, `jv-accordion-item`, `jv-action-bar`, `jv-alert`, `jv-app-shell`, `jv-autocomplete`, `jv-avatar`, `jv-avatar-group`, `jv-badge`, `jv-breadcrumb`, `jv-button`, `jv-calendar`, `jv-card`, `jv-carousel`, `jv-chart`, `jv-checkbox`, `jv-checkbox-group`, `jv-color-picker`, `jv-command`, `jv-context-menu`, `jv-context-switcher`, `jv-date-picker`, `jv-description`, `jv-descriptions`, `jv-divider`, `jv-drawer`, `jv-dropdown`, `jv-empty`, `jv-file-upload`, `jv-form-section`, `jv-grid`, `jv-icon`, `jv-input`, `jv-kanban`, `jv-listbox`, `jv-modal`, `jv-nav-group`, `jv-nav-item`, `jv-number-input`, `jv-org-chart`, `jv-otp-input`, `jv-page`, `jv-page-section`, `jv-paginator`, `jv-panel`, `jv-popover`, `jv-progress`, `jv-radio`, `jv-radio-group`, `jv-rating`, `jv-relation-map`, `jv-scheduler`, `jv-segmented`, `jv-select`, `jv-sidebar`, `jv-skeleton`, `jv-slider`, `jv-sparkline`, `jv-spinner`, `jv-split-button`, `jv-splitter`, `jv-stack`, `jv-stat`, `jv-step`, `jv-stepper`, `jv-switch`, `jv-tab`, `jv-tab-panel`, `jv-table`, `jv-tabs`, `jv-textarea`, `jv-time-picker`, `jv-timeline`, `jv-timeline-item`, `jv-toolbar`, `jv-tooltip`, `jv-topbar`, `jv-tree`, `jv-tree-select`

## Campos de formulario

Props y métodos comunes a `jv-autocomplete`, `jv-checkbox`, `jv-checkbox-group`, `jv-color-picker`, `jv-date-picker`, `jv-file-upload`, `jv-input`, `jv-listbox`, `jv-number-input`, `jv-otp-input`, `jv-radio-group`, `jv-rating`, `jv-segmented`, `jv-select`, `jv-slider`, `jv-switch`, `jv-textarea`, `jv-time-picker`, `jv-tree-select`:

- `label: string`
- `name: string` — Se refleja porque el navegador envía el valor con el atributo `name`.
- `hint: string`
- `error: string`
- `disabled: boolean = false`
- `required: boolean = false`

- `checkValidity(): boolean` — Comprueba sin mostrar nada.
- `reportValidity(): boolean` — Comprueba y, si no es válido, muestra el error y enfoca el campo.
- `setCustomValidity(message: string): void` — Error propio que sí bloquea el envío. Cadena vacía para quitarlo.
- `form`, `validity`, `validationMessage`, `willValidate` (solo lectura) — Como en un `<input>`.

## jv-accordion

**Props**

- `multiple: boolean = false`

**Slots:** contenido por defecto

## jv-accordion-item

**Props**

- `title: string`
- `open: boolean = false`
- `disabled: boolean = false`

**Eventos**

- `jv-toggle` — detail: `{ open: boolean; item: HTMLElement; }`.

**Slots:** contenido por defecto, `title`

## jv-action-bar

Barra de acciones fija abajo mientras se ve su bloque: Guardar, Cancelar… Funciona dentro de
cualquier componente (por ejemplo, el de una sección), sin depender de dónde esté.
Los botones van a la derecha; el slot `start`, a la izquierda (un «Cambios sin guardar»).

**Props**

- `sticky: boolean = true` — Se queda pegada abajo al hacer scroll. Sin él, es una fila normal al final del bloque.

**Slots:** contenido por defecto, `start`

## jv-alert

**Props**

- `variant: 'info' | 'success' | 'warning' | 'danger' | 'neutral' = 'info'`
- `title: string`
- `dismissible: boolean = false`
- `open: boolean = true` — Se desactiva con `open="false"`.

**Eventos**

- `jv-close`

**Slots:** contenido por defecto

## jv-app-shell

Esqueleto de aplicación: barra lateral, barra superior y contenido con su propio scroll.
Conecta las dos barras: en pantallas pequeñas, el botón de menú abre la lateral.

```html
<jv-app-shell>
  <jv-sidebar slot="sidebar">…</jv-sidebar>
  <jv-topbar slot="topbar">…</jv-topbar>
  Contenido de la página
</jv-app-shell>
```

Ocupa toda la ventana; `--jv-shell-height` cambia su altura y `--jv-shell-padding`, el margen interior.

**Slots:** contenido por defecto, `sidebar`, `topbar`

## jv-autocomplete

Campo de texto libre con sugerencias: se puede elegir una o escribir otra cosa. El valor es el texto.
(Para obligar a elegir de una lista, usa `<jv-select searchable>`.)

- `options`: textos u objetos como los de `jv-select` (`label`, `value`, `icon`, `description`, `group`).
- `remote`: no filtra; emite `jv-search` al escribir para que cargues las sugerencias.
- Al elegir una, `jv-change` lleva `option`, con el `value` que le hayas puesto (por ejemplo, un id).

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: string`
- `options: (string | JvSelectOption)[] = []` — Como atributo, en JSON.
- `placeholder: string`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `readonly: boolean = false`
- `clearable: boolean = false`
- `minChars: number = 1` (atributo `min-chars`) — Letras necesarias para sugerir. Con 0, se abre al pulsar el campo.
- `limit: number = 50` — Sugerencias como máximo (0 = todas).
- `remote: boolean = false`
- `loading: boolean = false`

**Eventos**

- `jv-search` — detail: `{ query: string; }`.
- `jv-input` — detail: `{ value: string; }`.
- `jv-change` — detail: `{ value: string; option: JvSelectOption | undefined; }`.

**Slots:** `prefix`, `suffix`

## jv-avatar

**Props**

- `src: string`
- `alt: string`
- `name: string`
- `size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md'`
- `shape: 'square' | 'rounded' | 'circle' = 'rounded'`
- `status: '' | 'online' | 'offline' | 'busy' | 'away'`

## jv-avatar-group

Avatares superpuestos, con «+N» para los que no caben:

```html
<jv-avatar-group max="3">
  <jv-avatar name="Ana Ruiz"></jv-avatar>
  <jv-avatar name="Leo Vidal"></jv-avatar>
</jv-avatar-group>
```

El tamaño y la forma del grupo se aplican a todos.

**Props**

- `max: number = 0` — Avatares visibles como máximo (0 = todos).
- `total: number = 0` — Personas en total, si hay más de las que has puesto como avatar.
- `size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md'`
- `shape: 'square' | 'rounded' | 'circle' = 'circle'`

**Slots:** contenido por defecto

## jv-badge

**Props**

- `variant: 'primary' | 'secondary' | 'accent' | 'neutral' | 'success' | 'warning' | 'danger' | 'info' = 'accent'`
- `size: 'sm' | 'md' = 'md'`
- `pill: boolean = false`
- `dot: boolean = false`
- `removable: boolean = false`

**Eventos**

- `jv-remove`

**Slots:** contenido por defecto

## jv-breadcrumb

Ruta de navegación. El último elemento es la página actual y no se puede pulsar.

```html
<jv-breadcrumb items='[{"label":"Inicio","href":"/"},{"label":"Clientes"}]'></jv-breadcrumb>
```

Al pulsar emite `jv-navigate`, cancelable para usar el router de la app.

**Props**

- `items: JvBreadcrumbItem[] = []` — Como atributo, en JSON.
- `max: number = 0` — Con más elementos, los del medio se agrupan en «…» (mínimo 3; 0 = nunca).

**Eventos**

- `jv-navigate` — detail: `JvNavigateDetail`. Cancelable con `preventDefault()`.

## jv-button

**Props**

- `variant: 'primary' | 'secondary' | 'accent' | 'neutral' | 'outline' | 'ghost' | 'danger' = 'primary'`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `disabled: boolean = false`
- `loading: boolean = false`
- `fullWidth: boolean = false` (atributo `full-width`)
- `pill: boolean = false`
- `type: 'button' | 'submit' | 'reset' = 'button'`
- `ariaLabel: string | null = null` (atributo `aria-label`)
- `ariaHasPopup: string | null = null` (atributo `aria-haspopup`)
- `ariaExpanded: string | null = null` (atributo `aria-expanded`)

**Eventos**

- `jv-click` — detail: `{ originalEvent: MouseEvent; }`.

**Slots:** contenido por defecto, `prefix`, `suffix`

**Métodos**

- `click(): void` — Pulsa el botón desde código, igual que un clic del usuario.

## jv-calendar

Calendario para elegir un día o, con `range`, un intervalo. Es el que abre `jv-date-picker`, pero
también sirve suelto en una página.

Teclado: flechas por días, Inicio y Fin de la semana, Re Pág y Av Pág por meses (con Mayús, por
años) y Enter para elegir. Al pulsar el título se pasa a elegir mes y luego año.

**Props**

- `value: string`
- `range: boolean = false`
- `min: string` — Primer y último día permitidos (`AAAA-MM-DD`).
- `max: string`
- `isDateDisabled?: (date: IsoDate) => boolean` (solo propiedad) — Días que no se pueden elegir: `(iso) => boolean`.

**Eventos**

- `jv-change` — detail: `JvDateChangeDetail`.

**Métodos**

- `focus(): void` — Coloca el foco en el día actual del calendario.
- `reset(): void` — Vuelve al mes del valor y descarta un rango a medio elegir.

## jv-card

Tarjeta con imagen, cabecera, cuerpo y pie.

- `href`: toda la tarjeta es un enlace. `interactive`: toda la tarjeta es un botón. En ambos casos
  emite `jv-card-click` (cancelable: útil para navegar con el router de tu framework).
- `selectable`: se marca y desmarca; emite `jv-card-select` con `{ selected }`.
- `image`: imagen a todo el ancho o a un lado (`image-position`). Para varias, pon un `jv-carousel` en
  el slot `media`.
- Cabecera: `icon` o `header-image` (un logo, una foto) junto al título, a la izquierda o a la derecha
  (`icon-position`).
- Botones de acción abajo: ponlos con `slot="actions"`; se colocan solos en fila (`actions-align`).
- Los botones y enlaces de dentro siguen funcionando por su cuenta.

**Props**

- `title: string`
- `subtitle: string`
- `icon: string` — Icono junto al título.
- `headerImage: string` (atributo `header-image`) — Imagen pequeña junto al título (un logo, una foto), en lugar del icono.
- `headerImageAlt: string` (atributo `header-image-alt`) — Qué se ve en la imagen de la cabecera. Vacío si solo adorna.
- `iconPosition: 'start' | 'end' = 'start'` (atributo `icon-position`) — Lado del título en el que va el icono o la imagen de la cabecera.
- `actionsAlign: 'end' | 'start' | 'between' | 'stretch' = 'end'` (atributo `actions-align`) — Cómo se colocan los botones del slot `actions`: a la derecha, a la izquierda, repartidos o a todo el ancho.
- `image: string` — Dirección de la imagen.
- `imageAlt: string` (atributo `image-alt`) — Qué se ve en la imagen. Vacío si solo adorna.
- `imageRatio: string = '16/9'` (atributo `image-ratio`) — Proporción de la imagen de arriba: `16/9`, `4/3`, `1`… Se recorta lo que sobre.
- `imagePosition: 'top' | 'start' | 'end' = 'top'` (atributo `image-position`) — Arriba, o a un lado ocupando todo el alto. También vale para el slot `media`.
- `variant: 'surface' | 'outline' | 'plain' | 'alt' | 'accent' | 'primary' = 'surface'`
- `interactive: boolean = false` — Toda la tarjeta se puede pulsar, también con el teclado.
- `href: string` — Convierte la tarjeta en un enlace.
- `target: string`
- `selectable: boolean = false` — La tarjeta se puede marcar, como una casilla.
- `selected: boolean = false`
- `disabled: boolean = false`
- `loading: boolean = false` — Muestra huecos animados en lugar del contenido.
- `padding: 'none' | 'sm' | 'md' | 'lg' = 'md'`

**Eventos**

- `jv-card-click` — detail: `{ originalEvent: Event; }`. Cancelable con `preventDefault()`.
- `jv-card-select` — detail: `{ selected: boolean; }`.

**Slots:** contenido por defecto, `actions`, `footer`, `header`, `header-actions`, `media`

## jv-carousel

**Props**

- `index: number = 0` — Primera diapositiva visible, empezando en 0.
- `perView: number = 1` (atributo `per-view`) — Diapositivas a la vez, como máximo.
- `minWidth: number = 220` (atributo `min-width`) — Ancho mínimo de cada una, en píxeles, cuando se ven varias.
- `gap: number = 16` — Separación en píxeles.
- `ratio: string` — Proporción de cada diapositiva (`16/9`, `1`…). Vacío: la altura del contenido.
- `loop: boolean = false` — De la última pasa a la primera.
- `autoplay: number = 0` — Segundos entre una y otra (0 = no avanza solo).
- `controls: 'auto' | 'overlay' | 'outside' | 'none' = 'auto'` — Flechas y puntos: `overlay` encima, `outside` debajo. `auto`: encima si todo son imágenes y, si no, debajo.
- `label: string` — Qué contiene, para lectores de pantalla.

**Eventos**

- `jv-change` — detail: `{ index: number; }`.

**Slots:** contenido por defecto

**Métodos**

- `goTo(index: number): void` — Va a una diapositiva, empezando en 0.
- `next(): void`
- `previous(): void`

## jv-chart

Se importa aparte: `import 'jv-ui-kit/charts'` (necesita `chart.js` instalado).

`<jv-chart type="bar" .data=${…} height="320px" value-format="currency"></jv-chart>`

Envoltorio de Chart.js con el tema de jv-ui: colores de la paleta (--jv-chart-1…8),
tipografía, rejilla y tooltips con los tokens, y cambio automático claro/oscuro.
Las `options` que pases se mezclan por encima de las de jv-ui.

**Props**

- `type: ChartType = 'bar'`
- `data: ChartData = { labels: [], datasets: [] }` (solo propiedad)
- `options: ChartOptions = {}` (solo propiedad)
- `plugins: Plugin[] = []` (solo propiedad)
- `height: string = '300px'` — Alto del gráfico (cualquier longitud CSS). El ancho se adapta al contenedor.
- `label: string` — Descripción accesible del gráfico.
- `locale: string` — Formato regional. Por defecto, el locale global (configureJvUi).
- `valueFormat: 'number' | 'percent' | 'currency' = 'number'` (atributo `value-format`)
- `currency: string = 'EUR'`
- `formatter?: (value: number) => string` (solo propiedad) — Formateador propio para ejes y tooltips (sustituye a value-format).
- `stacked: boolean = false` — Barras o áreas apiladas.
- `horizontal: boolean = false` — Barras horizontales.
- `area: boolean = false` — Rellena el área bajo las líneas.
- `hideLegend: boolean = false` (atributo `hide-legend`)

**Eventos**

- `jv-chart-click` — detail: `JvChartClickDetail`.

## jv-checkbox

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `checked: boolean = false`
- `indeterminate: boolean = false`
- `value: string = 'on'`

**Eventos**

- `jv-change` — detail: `{ checked: boolean; value: string; }`.

**Slots:** contenido por defecto

## jv-checkbox-group

Varias casillas que forman un solo campo: sus valores marcados están en `values`.

```html
<jv-checkbox-group label="Avisos" name="avisos" values="email" required>
  <jv-checkbox value="email" label="Correo"></jv-checkbox>
  <jv-checkbox value="sms" label="SMS"></jv-checkbox>
</jv-checkbox-group>
```

Se envía una entrada por valor marcado. Emite `jv-change` con `{ values }`.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `values: string[] = []` — Valores marcados. Como atributo, separados por comas.
- `orientation: 'vertical' | 'horizontal' = 'vertical'`
- `min: number = 0` — Mínimo de casillas marcadas.
- `max: number = 0` — Máximo de casillas marcadas (0 = sin límite). Al llegar, las demás se deshabilitan.

**Eventos**

- `jv-change` — detail: `{ values: string[]; }`.

**Slots:** contenido por defecto

**Métodos**

- `focus(options?: FocusOptions): void`

## jv-color-picker

Selector de color: el código se escribe en el campo o se elige en el panel, con la zona de
saturación y brillo, la barra de tono, colores predefinidos (`swatches`) y, en los navegadores
que lo tienen, el cuentagotas para tomar un color de la pantalla.

`value` es siempre `#rrggbb` en minúsculas, o cadena vacía si no hay color. Al escribir se admite
también `#abc` o sin almohadilla. Mientras se arrastra emite `jv-input`; al soltar, `jv-change`.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: string`
- `swatches: string[] = []` — Colores predefinidos, en hexadecimal. Como atributo, separados por comas.
- `placeholder: string = '#000000'`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `clearable: boolean = false` — Botón para quitar el color.

**Eventos**

- `jv-input` — detail: `{ value: string; }`.
- `jv-change` — detail: `{ value: string; }`.

## jv-command

Buscador de pantallas y acciones que se abre con Ctrl+K (⌘K en Mac).

Pon uno en la raíz de la aplicación y actúa al recibir `jv-select`, que llega con el elemento
elegido. Con `remote` no filtra: emite `jv-search` al escribir y tú cambias `items`.

Para elegir un valor en un formulario, usa `jv-select` o `jv-autocomplete`.

**Props**

- `open: boolean = false`
- `items: JvCommandItem[] = []` (solo propiedad)
- `placeholder: string`
- `hotkey: string = 'k'` — Letra que lo abre junto con Ctrl o ⌘. Vacía, ninguna.
- `remote: boolean = false` — Busca el servidor.
- `loading: boolean = false`

**Eventos**

- `jv-close`
- `jv-search` — detail: `{ query: string; }`.
- `jv-select` — detail: `{ item: JvCommandItem; }`.

**Métodos**

- `show(): void`
- `hide(): void`

## jv-context-menu

Menú contextual: envuelve cualquier contenido y abre `items` al pulsar con el botón derecho,
en el punto del clic. Mismo formato de opciones que `jv-dropdown`, submenús incluidos.

- `jv-open` avisa justo antes de abrir: cambia `items` ahí para adaptarlas a lo pulsado.
- Sobre una `jv-table`, la tabla emite antes `jv-row-contextmenu` con la fila.
- Teclado: la tecla de menú o Mayús+F10 lo abren sobre el elemento enfocado.

**Props**

- `items: JvDropdownItem[] = []` — Como atributo, en JSON.
- `label: string` — Nombre del menú para lectores de pantalla. Por defecto, el del idioma configurado.
- `disabled: boolean = false` — Deja el menú del navegador.

**Eventos**

- `jv-open` — detail: `JvContextMenuOpenDetail`.
- `jv-select` — detail: `JvContextMenuSelectDetail`.

**Slots:** contenido por defecto

**Métodos**

- `show(x: number, y: number, target: Element | null = null): void` — Abre el menú en un punto de la pantalla, como si se hubiera pulsado ahí.
- `close(returnFocus = false): void` — Cierra el menú.

## jv-context-switcher

Selector del contexto de trabajo (marca, cliente, sede) para la cabecera de `jv-sidebar`: muestra
el actual y, al pulsarlo, un panel con buscador, los recientes, los favoritos y el resto.
Pensado para «elegir, trabajar, cambiar»: no es un campo de formulario.

Emite `jv-change` (cancelable: si hay cambios sin guardar, cancélalo, pregunta y cambia `value`
tú). Con `storage-key` recuerda los recientes y favoritos en este navegador. En modo `compact`,
un tooltip con el nombre y la descripción evita confundir logotipos o iniciales parecidos.

**Props**

- `items: JvContextItem[] = []` (solo propiedad)
- `value: string` — `id` del contexto actual.
- `label: string` — Qué se elige («Marca», «Cliente»): aparece sobre el nombre y en el panel.
- `compact: boolean = false` — Solo el logotipo, para la barra contraída (slot `header-collapsed`).
- `favoritable: boolean = false` — Permite marcar favoritos con la estrella.
- `favorites: string[] = []` (solo propiedad) — `id` de los favoritos.
- `recent: string[] = []` (solo propiedad) — `id` de los usados hace poco, del más reciente al más antiguo. Se actualiza al elegir.
- `maxRecent: number = 4` (atributo `max-recent`) — Cuántos recientes se muestran.
- `storageKey: string` (atributo `storage-key`) — Clave para guardar recientes y favoritos en `localStorage`. Sin ella, no se guardan.
- `hotkey: string` — Letra que, con Ctrl (⌘ en Mac), abre el panel desde cualquier sitio.
- `open: boolean = false` — Abierto.

**Eventos**

- `jv-toggle` — detail: `{ open: boolean; }`.
- `jv-change` — detail: `JvContextChangeDetail`. Cancelable con `preventDefault()`.
- `jv-favorites-change` — detail: `{ favorites: string[]; }`.

**Métodos**

- `show(): void` — Abre el panel con el buscador listo.
- `hide(): void`

## jv-date-picker

Campo de fecha: se escribe a mano en el formato del idioma o se elige en el calendario.

- `value` es texto ISO sin hora: `2026-12-24`. Con `range`, un intervalo: `2026-12-01/2026-12-15`.
  Así no cambia de día al pasar por zonas horarias y se envía tal cual al servidor.
- `min`, `max` e `isDateDisabled` limitan lo que se puede elegir, también al escribir.
- `presets` añade accesos rápidos («Últimos 7 días»).
- Teclado: flecha abajo abre el calendario; Escape lo cierra.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: string`
- `range: boolean = false`
- `min: string`
- `max: string`
- `isDateDisabled?: (date: IsoDate) => boolean` (solo propiedad)
- `presets: JvDatePreset[] = []` — Como atributo, en JSON.
- `placeholder: string` — Por defecto, la plantilla del idioma: «dd/mm/aaaa».
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `readonly: boolean = false`
- `clearable: boolean = false`

**Eventos**

- `jv-change` — detail: `JvDateChangeDetail`.

## jv-description

Un dato de `jv-descriptions`: la etiqueta y, como contenido, el valor. Vacío se muestra «—».

**Props**

- `label: string`
- `icon: string`
- `full: boolean = false` — Ocupa toda la fila, para textos largos.

**Slots:** contenido por defecto

## jv-descriptions

Ficha de datos: pares de etiqueta y valor para las pantallas de detalle.

```html
<jv-descriptions columns="3">
  <jv-description label="Cliente">Iberia Tech</jv-description>
  <jv-description label="Estado"><jv-badge variant="success">Activo</jv-badge></jv-description>
  <jv-description label="Notas" full>Prefiere que le llamen por la mañana.</jv-description>
</jv-descriptions>
```

Reduce las columnas si no caben. No pinta fondo: ponla dentro de un `jv-card` o un `jv-panel`.

**Props**

- `columns: number = 2` — Columnas como máximo.
- `layout: 'vertical' | 'horizontal' = 'vertical'` — `horizontal` pone la etiqueta a la izquierda del valor.
- `divided: boolean = false` — Línea de separación entre los datos.

**Slots:** contenido por defecto

## jv-divider

**Props**

- `orientation: 'horizontal' | 'vertical' = 'horizontal'`
- `variant: 'solid' | 'dashed' = 'solid'`
- `label: string`

## jv-drawer

Panel lateral o inferior. Atrapa el foco dentro, lo devuelve al cerrar y bloquea el scroll
de la página. Se cierra con la X, Escape o clic en el fondo (`close-on-backdrop="false"` lo evita).

**Props**

- `open: boolean = false`
- `title: string`
- `placement: 'right' | 'left' | 'bottom' = 'right'`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `closeOnBackdrop: boolean = true` (atributo `close-on-backdrop`) — Se desactiva con `close-on-backdrop="false"`.

**Eventos**

- `jv-close` — detail: `{ reason: 'button' | 'backdrop' | 'escape'; }`.

**Slots:** contenido por defecto, `footer`, `header`

**Métodos**

- `close(reason: 'button' | 'backdrop' | 'escape' = 'button'): void`

## jv-dropdown

Menú de acciones, con el patrón «menu button» de WAI-ARIA.

- Las opciones pueden llevar icono, atajo y submenús (`children`), a cualquier profundidad.
- Teclado: flecha abajo o Enter para abrir; flechas, Inicio, Fin y letras para moverse; flecha
  derecha para entrar en un submenú y flecha izquierda para salir; Escape para cerrar.
- El menú se pinta en la capa superior del navegador: no lo recortan contenedores con overflow.

**Props**

- `items: JvDropdownItem[] = []` — Como atributo, en JSON.
- `label: string` — Texto del botón por defecto. Por defecto, el del idioma configurado.
- `placement: 'bottom-start' | 'bottom-end' = 'bottom-start'`
- `disabled: boolean = false` — No se abre. Deshabilita también el botón por defecto.

**Eventos**

- `jv-select` — detail: `{ value: string; item: JvDropdownItem; }`.

**Slots:** `trigger`

## jv-empty

Estado vacío: qué falta y qué se puede hacer.

```html
<jv-empty icon="users" title="Aún no hay clientes" description="Crea el primero para empezar.">
  <jv-button slot="actions">Nuevo cliente</jv-button>
</jv-empty>
```

**Props**

- `title: string`
- `description: string`
- `icon: string = 'inbox'`
- `size: 'sm' | 'md' = 'md'`
- `bordered: boolean = false` — Marco discontinuo, para zonas vacías dentro de una página.

**Slots:** contenido por defecto, `actions`

## jv-file-upload

Zona para elegir o arrastrar archivos, con límites, vista previa y progreso.

```html
<jv-file-upload label="Adjuntos" name="adjuntos" multiple accept=".pdf,image/*" max-size="5MB"></jv-file-upload>
```

El componente no sube nada: los archivos están en `files` y viajan con el formulario. Si los subes
tú, informa del avance con `setProgress(file, 40)` y de los fallos con `setFileError(file, 'texto')`.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `files: File[] = []` (solo propiedad)
- `multiple: boolean = false`
- `accept: string` — Como en `<input type="file">`: `.pdf,image/*`.
- `maxSize: string` (atributo `max-size`) — Máximo por archivo: «5MB», «500KB» o bytes.
- `maxFiles: number = 0` (atributo `max-files`) — Máximo de archivos con `multiple` (0 = sin límite).

**Eventos**

- `jv-change` — detail: `JvFilesChangeDetail`.

**Métodos**

- `addFiles(incoming: Iterable<File>): void` — Añade archivos aplicando los límites, como si los hubiera elegido el usuario.
- `removeFile(file: File): void`
- `setProgress(file: File, percent: number | null): void` — Avance de la subida, de 0 a 100; null para ocultarlo.
- `setFileError(file: File, message: string): void` — Marca el archivo como fallido. Cadena vacía para quitar el error.

## jv-form-section

Bloque de un formulario de ajustes: título y explicación a la izquierda, campos a la derecha.
Si no hay sitio (menos de ~640 px), la explicación pasa arriba. Varios seguidos dentro de una
`jv-page-section` mantienen la misma columna, así todos los formularios se ven igual.
Los botones Guardar / Cancelar van en el slot `footer` de la sección o de la página.

**Props**

- `title: string`
- `description: string`
- `variant: 'card' | 'plain' = 'card'` — `card`: los campos van en una tarjeta. `plain`: sin ella.

**Slots:** contenido por defecto, `intro`

## jv-grid

Rejilla que reparte sus hijos en tantas columnas como quepan, cada una de `min` como mínimo:
KPIs, tarjetas, gráficos. Un hijo con `data-span="2"` o `"3"` ocupa más columnas cuando hay sitio
(desde unos 520 y 780 px de ancho); con `data-span="full"`, toda la fila.

**Props**

- `min: string = '240px'` — Ancho mínimo de cada columna.
- `gap: 'sm' | 'md' | 'lg' = 'md'`

**Slots:** contenido por defecto

## jv-icon

`<jv-icon name="check" size="sm" label="Correcto"></jv-icon>`

Pinta un icono del registro como SVG en línea con `currentColor`, así hereda el color del texto.
Sin `label` es decorativo (`aria-hidden`); con `label` se anuncia como imagen.

**Props**

- `name: string`
- `size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | string = 'md'` — 'xs' | 'sm' | 'md' | 'lg' | 'xl', un número (px) o cualquier longitud CSS.
- `strokeWidth: number = 2` (atributo `stroke-width`)
- `label: string`

## jv-input

Campo de texto. Con `type="password"`, `revealable` añade el botón para ver lo escrito y
`strength` una barra que indica lo segura que es la contraseña mientras se escribe.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `type: 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel' = 'text'`
- `value: string`
- `placeholder: string`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `readonly: boolean = false`
- `clearable: boolean = false`
- `revealable: boolean = false` — Con `type="password"`: botón para mostrar y ocultar lo escrito.
- `strength: boolean = false` — Con `type="password"`: barra de seguridad bajo el campo (ver `passwordStrength`).
- `minlength?: number` — Reglas nativas de validación.
- `maxlength?: number`
- `pattern?: string` — Expresión regular que debe cumplir todo el valor.
- `min?: string`
- `max?: string`
- `step?: string`
- `autocomplete?: string`

**Eventos**

- `jv-input` — detail: `{ value: string; }`.
- `jv-change` — detail: `{ value: string; }`.

**Slots:** `prefix`, `suffix`

## jv-kanban

Tablero de columnas con tarjetas que se arrastran, con ratón o manteniendo pulsado el dedo.

El componente actualiza `cards` y avisa con `jv-card-move`: si se cancela, la tarjeta vuelve a su
sitio. `jv-card-click` avisa al pulsar una tarjeta y, con `addable`, `jv-card-add` al pulsar «Añadir»
en una columna: abre ahí tu formulario y añade la tarjeta a `cards`.

Teclado: Espacio coge la tarjeta, las flechas la mueven, Espacio la suelta y Escape lo cancela.
Enter equivale a pulsarla.

Llena la altura que le des (`style="height: 100%"`) y entonces cada columna tiene su scroll.

**Props**

- `columns: JvKanbanColumn[] = []` (solo propiedad)
- `cards: JvKanbanCard[] = []` (solo propiedad)
- `readonly: boolean = false` — Las tarjetas no se mueven.
- `addable: boolean = false` — Botón para añadir tarjetas en cada columna.
- `renderCard?: (card: JvKanbanCard) => unknown` (solo propiedad) — Contenido propio de cada tarjeta: una plantilla de Lit, un nodo o texto.

**Eventos**

- `jv-card-move` — detail: `JvKanbanMoveDetail`. Cancelable con `preventDefault()`.
- `jv-card-click` — detail: `{ card: JvKanbanCard; }`.
- `jv-card-add` — detail: `{ column: string; }`.

## jv-listbox

Lista de opciones siempre a la vista, sin desplegable: asignar permisos, roles o elementos
viendo todas las opciones a la vez. Mismo formato de opciones que `jv-select`.

- `multiple`: casillas y `values`; si no, una opción en `value`.
- `searchable`: buscador encima de la lista.
- Teclado: flechas, Inicio, Fin y letras para moverse; espacio o Enter para elegir.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `options: JvSelectOption[] = []` — Como atributo, en JSON.
- `value: string`
- `values: string[] = []` — Valores elegidos con `multiple`. Como atributo, separados por comas.
- `multiple: boolean = false`
- `searchable: boolean = false`
- `maxHeight: string = '280px'` (atributo `max-height`) — Altura máxima de la lista (CSS). Con más opciones, hace scroll.
- `emptyText: string` (atributo `empty-text`) — Texto cuando no hay opciones. Por defecto, el del idioma configurado.

**Eventos**

- `jv-change` — detail: `JvSelectChangeDetail`.
- `jv-search` — detail: `{ query: string; }`.

## jv-modal

Diálogo modal.

- Con `confirm-text` pinta los botones Confirmar / Cancelar; emite `jv-confirm` (cancelable)
  y `jv-cancel`. `before-confirm` (propiedad) admite una función asíncrona: mientras se
  resuelve, el botón muestra carga; si devuelve false, el modal no se cierra.
- Atrapa el foco dentro, lo devuelve al cerrar y bloquea el scroll de la página.
- Cierre con la X, Escape o clic en el fondo (configurables); `jv-close` indica el motivo.

**Props**

- `open: boolean = false`
- `title: string`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `closeOnBackdrop: boolean = true` (atributo `close-on-backdrop`) — Se desactiva con `close-on-backdrop="false"`.
- `closeOnEscape: boolean = true` (atributo `close-on-escape`) — Se desactiva con `close-on-escape="false"`.
- `hideClose: boolean = false` (atributo `hide-close`) — Oculta la X de cierre.
- `confirmText: string` (atributo `confirm-text`) — Texto del botón de confirmación. Si se indica, se pintan los botones integrados.
- `cancelText: string` (atributo `cancel-text`) — Texto de Cancelar. Por defecto, el del idioma configurado.
- `confirmVariant: 'primary' | 'secondary' | 'danger' = 'primary'` (atributo `confirm-variant`)
- `confirmDisabled: boolean = false` (atributo `confirm-disabled`)
- `hideCancel: boolean = false` (atributo `hide-cancel`) — Oculta el botón Cancelar (diálogos de solo aceptar).
- `icon: string` — Icono destacado junto al contenido (p. ej. 'triangle-alert').
- `tone: 'neutral' | 'info' | 'success' | 'warning' | 'danger' = 'neutral'` — Color del icono destacado.
- `beforeConfirm?: () => boolean | void | Promise<boolean | void>` (solo propiedad) — Se ejecuta al confirmar; si devuelve false (o rechaza), el modal sigue abierto.

**Eventos**

- `jv-close` — detail: `{ reason: JvModalCloseReason; }`.
- `jv-cancel` — detail: `{ reason: 'button' | 'backdrop' | 'escape'; }`.
- `jv-confirm` — Cancelable con `preventDefault()`.

**Slots:** contenido por defecto, `footer`, `header`

**Métodos**

- `close(reason: JvModalCloseReason = 'button'): void`
- `confirm(): Promise<boolean>` — Confirma desde código (equivale a pulsar el botón de confirmar).

## jv-nav-group

Título que agrupa entradas de la barra: `<jv-nav-group label="Ventas">…</jv-nav-group>`.

**Props**

- `label: string`

**Slots:** contenido por defecto

## jv-nav-item

Entrada de `<jv-sidebar>`: enlace si tiene `href`, botón si no. Con otros `<jv-nav-item>` dentro
es un apartado que se despliega (entonces no navega). Con la barra contraída, el apartado abre
sus páginas en un menú flotante al lado del icono. Un solo nivel: apartado → páginas.

**Props**

- `label: string`
- `icon: string`
- `href: string`
- `target: string`
- `value: string` — Identificador para el `value` de la barra. Por defecto, `href`.
- `badge: string` — Contador o aviso a la derecha.
- `active: boolean = false` — Página actual. Lo gestiona la barra si le das `value`.
- `disabled: boolean = false`
- `open: boolean = false` — Apartado desplegado.

**Eventos**

- `jv-navigate` — detail: `JvNavigateDetail`. Cancelable con `preventDefault()`.
- `jv-nav-toggle` — detail: `{ open: boolean; }`.

**Slots:** contenido por defecto

## jv-number-input

Campo numérico con el formato del idioma: se escribe «1234,5» y al salir se lee «1234,50 €».

`value` es siempre un número (o `null` si está vacío). Con `format="percent"` es una proporción:
escribir 12 da 0.12, igual que en `jv-stat` y `jv-chart`. En el formulario se envía con punto decimal.

Teclado: flechas para sumar o restar `step`; con Mayús o Re Pág / Av Pág, diez veces más.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: number | null = null`
- `min?: number`
- `max?: number`
- `step?: number` — Cuánto suman o restan los botones y las flechas. Por defecto 1 (o 0.01 en porcentajes).
- `decimals?: number` — Decimales como máximo. Por defecto, los de la moneda o los que se escriban.
- `format: 'number' | 'currency' | 'percent' = 'number'`
- `currency: string = 'EUR'`
- `placeholder: string`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `readonly: boolean = false`
- `hideStepper: boolean = false` (atributo `hide-stepper`) — Oculta los botones de subir y bajar.

**Eventos**

- `jv-input` — detail: `{ value: number | null; }`.
- `jv-change` — detail: `{ value: number | null; }`.

**Slots:** `prefix`, `suffix`

## jv-org-chart

Organigrama genérico: cualquier jerarquía (personas, departamentos, sedes, plataformas,
servicios, activos…), con líneas que unen cada tarjeta con las que dependen de ella. De arriba
abajo por defecto; con `orientation="horizontal"`, de izquierda a derecha, que aprovecha mejor
el espacio en jerarquías profundas o con muchos hermanos.

- Cada nodo es una tarjeta con nombre, subtítulo, descripción, badge y franja de color. La foto
  (`avatar`) y el icono son opcionales; `avatars` pone iniciales a quien no tiene foto.
- `renderNode` sustituye el contenido de la tarjeta por el tuyo (un nodo del DOM o una plantilla).
  Las líneas, la selección, el plegado y el teclado siguen funcionando igual.
- Pulsar una tarjeta la elige (`selected`) y avisa con `jv-select`.
- Con `collapsible`, el botón bajo cada tarjeta pliega o despliega lo que depende de ella; `collapsed` guarda
  los plegados y `depth` pliega lo que está por debajo de ese nivel al cargar.
- `stack-leaves` pone en columna los grupos del último nivel, para que no crezca tanto a lo ancho.
- Si no cabe, se desplaza dentro de su caja; los botones de zoom acercan, alejan o lo ajustan al ancho.

Teclado: flecha abajo baja a los hijos (y los despliega), flecha arriba sube al padre,
izquierda y derecha pasan entre hermanos, Enter elige y Espacio pliega o despliega. En
horizontal se giran: derecha va a los hijos, izquierda al padre, arriba y abajo entre hermanos.

**Props**

- `nodes: JvOrgNode[] = []` (solo propiedad) — Raíces del organigrama; normalmente, una.
- `selected: string` — `id` de la tarjeta elegida.
- `collapsible: boolean = false` — Permite plegar y desplegar ramas.
- `collapsed: string[] = []` — `id` de los plegados. Como atributo, separados por comas.
- `depth: number = 0` — Con `collapsible`: niveles visibles al cargar (0 = todos). Lo de debajo empieza plegado.
- `orientation: 'vertical' | 'horizontal' = 'vertical'` — Sentido del árbol: de arriba abajo o de izquierda a derecha.
- `stackLeaves: boolean = false` (atributo `stack-leaves`) — En vertical: los hijos del último nivel, en columna en vez de en fila.
- `avatars: boolean = false` — Círculo con las iniciales en los nodos sin foto ni icono (organigramas de personas).
- `compact: boolean = false` — Tarjetas más pequeñas: sin foto ni descripción.
- `renderNode?: (node: JvOrgNode) => unknown` (solo propiedad) — Contenido propio para cada tarjeta. Devuelve un nodo del DOM, una plantilla de Lit o texto. Si devuelve `undefined`, se usa la tarjeta normal.
- `zoom: number = 1` — Escala, de 0.5 a 1.25.
- `controls: boolean = false` — Botones de zoom en la esquina.
- `label: string` — Nombre para lectores de pantalla.

**Eventos**

- `jv-toggle` — detail: `{ id: string; open: boolean; node: JvOrgNode; }`.
- `jv-select` — detail: `{ id: string; node: JvOrgNode; }`.
- `jv-zoom` — detail: `{ zoom: number; }`.

**Métodos**

- `expandAll(): void` — Despliega todo.
- `collapseAll(): void` — Pliega todo por debajo de las raíces.
- `reveal(id: string): void` — Despliega lo necesario para ver un nodo, lo enfoca y lo trae a la vista.
- `fit(): void` — Ajusta la escala para que quepa a lo ancho (sin pasar del 100 %).

## jv-otp-input

Código de un solo uso (verificación en dos pasos, confirmación por SMS o correo): una casilla por
carácter. Pasa sola a la siguiente, Retroceso vuelve a la anterior y pegar el código entero lo
reparte. En móvil, el teclado numérico y el autorrelleno del SMS funcionan solos.

`jv-complete` avisa cuando están todas las casillas, para comprobar el código sin botón.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: string`
- `length: number = 6` — Número de casillas.
- `mode: 'numeric' | 'text' = 'numeric'` — `numeric`: solo cifras. `text`: letras y cifras.
- `mask: boolean = false` — Oculta lo escrito con puntos, como una contraseña.
- `size: 'sm' | 'md' | 'lg' = 'md'`

**Eventos**

- `jv-input` — detail: `{ value: string; }`.
- `jv-complete` — detail: `{ value: string; }`.
- `jv-change` — detail: `{ value: string; }`.

## jv-page

Página de la aplicación, siempre con la misma forma: migas de pan o «Volver», título, descripción,
acciones a la derecha y, si tiene varias herramientas (`jv-page-section`), pestañas debajo que se
quedan pegadas arriba al hacer scroll.

Cada sección puede ser una ruta: la página emite `jv-section-change` (cancelable) al pulsar una
pestaña; cancélalo, navega con tu router y pasa la sección de la URL en `value`. Si nadie lo cancela,
la página cambia de sección por su cuenta.

```html
<jv-page title="Usuarios" description="Accesos y permisos" value="roles">
  <jv-page-section name="listado" label="Listado">…</jv-page-section>
  <jv-page-section name="roles" label="Roles">…</jv-page-section>
</jv-page>
```

**Props**

- `title: string`
- `description: string`
- `breadcrumb: JvBreadcrumbItem[] = []` (solo propiedad) — Ruta de la página. Si se pasa, el título no se puede pulsar: es solo para el lector.
- `backHref: string` (atributo `back-href`) — Enlace «← Volver» encima del título, en lugar de las migas de pan.
- `backLabel: string` (atributo `back-label`)
- `value: string` — Sección activa. Vacío o desconocido: la primera que no esté deshabilitada.

**Eventos**

- `jv-section-change` — detail: `JvSectionChangeDetail`. Cancelable con `preventDefault()`.
- `jv-navigate` — detail: `JvNavigateDetail`. Cancelable con `preventDefault()`.

**Slots:** contenido por defecto, `actions`, `breadcrumb`, `header`

## jv-page-section

Una herramienta de la página: su pestaña sale de `label` (con `icon` y `badge` opcionales) y su
contenido solo se ve cuando está activa. Lo que pongas dentro se apila con la separación de la página;
si el contenido es un componente tuyo, envuélvelo en `jv-stack` para tener la misma separación.

**Props**

- `name: string` — Identificador: el valor de `value` en la página y lo que llega en `jv-section-change`.
- `label: string`
- `icon: string`
- `badge: string | number`
- `href: string` — Ruta de la sección: la pestaña es un enlace de verdad (se abre en otra pestaña, se copia…).
- `disabled: boolean = false`
- `active: boolean = false` — La pone la página.

**Slots:** contenido por defecto

## jv-paginator

`<jv-paginator total="230" page="1" page-size="10"></jv-paginator>`

Independiente de la tabla: sirve para cualquier listado. Las páginas empiezan en 1.

**Props**

- `total: number = 0`
- `page: number = 1`
- `pageSize: number = 10` (atributo `page-size`)
- `pageSizeOptions: number[] = [10, 25, 50]` (atributo `page-size-options`) — Opciones del selector de tamaño. Vacío para ocultarlo. Como atributo, en JSON.
- `hideSummary: boolean = false` (atributo `hide-summary`) — Oculta el texto "1–10 de 230".

**Eventos**

- `jv-page` — detail: `JvPageChangeDetail`.

**Métodos**

- `goTo(page: number): void`

## jv-panel

Sección de página con cabecera, acciones y, si quieres, plegable.

```html
<jv-panel title="Datos fiscales" icon="building" collapsible>
  <jv-button slot="actions" size="sm">Editar</jv-button>
  …
</jv-panel>
```

A diferencia de `jv-accordion`, cada panel es independiente y admite botones en la cabecera.

**Props**

- `title: string`
- `subtitle: string`
- `icon: string` — Icono junto al título.
- `variant: 'surface' | 'alt' | 'plain' = 'surface'` — `plain`: sin fondo ni borde, para separar secciones dentro de otra superficie.
- `padding: 'none' | 'sm' | 'md' | 'lg' = 'md'`
- `collapsible: boolean = false` — La cabecera pliega y despliega el contenido.
- `open: boolean = true` — Desplegado. Solo se aplica con `collapsible`. Se desactiva con `open="false"`.

**Eventos**

- `jv-toggle` — detail: `{ open: boolean; }`.

**Slots:** contenido por defecto, `actions`, `footer`

**Métodos**

- `toggle(): void`

## jv-popover

Panel flotante con cualquier contenido, junto al elemento que lo abre:

```html
<jv-popover label="Filtros">
  <jv-button slot="trigger">Filtrar</jv-button>
  <jv-select label="Estado"></jv-select>
</jv-popover>
```

Se cierra con Escape, al pulsar fuera o al salir con Tab; `hide()` lo cierra desde el código. No
bloquea la página: para eso, usa `jv-modal`. Para un texto corto, `jv-tooltip`; para acciones, `jv-dropdown`.

**Props**

- `open: boolean = false`
- `label: string` — Nombre del panel para lectores de pantalla.
- `placement: 'bottom-start' | 'bottom-end' = 'bottom-start'`
- `width: string` — Ancho del panel (cualquier longitud CSS). Por defecto, el del contenido.
- `flush: boolean = false` — Quita el relleno, por ejemplo para una lista que llega a los bordes.

**Eventos**

- `jv-toggle` — detail: `{ open: boolean; }`.

**Slots:** contenido por defecto, `trigger`

**Métodos**

- `show(): void`
- `hide(): void`

## jv-progress

Barra de progreso. Sin `value`, muestra una animación de «en curso, sin saber cuánto queda».

```html
<jv-progress label="Importando clientes" value="40" show-value></jv-progress>
```

**Props**

- `value?: number | null`
- `max: number = 100`
- `label: string`
- `showValue: boolean = false` (atributo `show-value`) — Muestra el porcentaje.
- `size: 'sm' | 'md' = 'md'`
- `tone: 'primary' | 'success' | 'warning' | 'danger' = 'primary'`

## jv-radio

**Props**

- `value: string`
- `label: string`
- `checked: boolean = false`
- `disabled: boolean = false`

**Slots:** contenido por defecto

## jv-radio-group

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: string`
- `orientation: 'vertical' | 'horizontal' = 'vertical'`

**Eventos**

- `jv-change` — detail: `{ value: string; }`.

**Slots:** contenido por defecto

**Métodos**

- `focus(options?: FocusOptions): void` — Enfoca la opción marcada o, si no hay, la primera disponible.

## jv-rating

Valoración con estrellas. Con `readonly` solo se muestra y admite decimales (`4.3`).

`value` es un número, o `null` si no se ha valorado. Pulsar la estrella elegida quita la valoración,
salvo con `required`. Teclado: flechas para cambiarla, Inicio y Fin para el mínimo y el máximo.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: number | null = null`
- `max: number = 5`
- `half: boolean = false` — Permite medias estrellas.
- `readonly: boolean = false`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `showValue: boolean = false` (atributo `show-value`) — Escribe la cifra junto a las estrellas.

**Eventos**

- `jv-change` — detail: `{ value: number | null; }`.

## jv-relation-map

Mapa de relaciones: elementos repartidos en columnas (por ejemplo Sedes → Plataformas →
Servicios) con líneas entre ellos. A diferencia de `jv-org-chart`, un elemento puede
relacionarse con varios de la columna siguiente y recibir de varios de la anterior (n-n), y una
línea puede saltarse columnas.

- `columns` fija el orden y el título de las columnas; cada elemento de `nodes` dice en cuál va,
  y `links` une elementos por su `id` (`from` → `to`).
- Con `ordering="auto"` (por defecto) cada columna se reordena para que se crucen menos líneas;
  con `"none"` se respeta el orden de `nodes`.
- Pasar por encima de un elemento, o elegirlo, resalta todos sus caminos hacia delante y hacia
  atrás y atenúa el resto. Con `isolate`, elegir un elemento oculta lo que no tiene que ver.
- Las tarjetas son las de `jv-org-chart`: nombre, subtítulo, descripción, badge, color, icono o
  foto, y `renderNode` para poner contenido propio.

Teclado: arriba y abajo dentro de la columna, izquierda y derecha a la columna de al lado (a un
elemento relacionado si lo hay), Enter elige y Escape quita la elección.

**Props**

- `columns: JvRelationColumn[] = []` (solo propiedad) — Columnas, de izquierda a derecha.
- `nodes: JvRelationNode[] = []` (solo propiedad) — Elementos; cada uno con el `id` de su columna.
- `links: JvRelationLink[] = []` (solo propiedad) — Relaciones entre elementos.
- `selected: string` — `id` del elemento elegido.
- `ordering: 'auto' | 'none' = 'auto'` — `auto`: reordena cada columna para cruzar menos líneas. `none`: el orden de `nodes`.
- `isolate: boolean = false` — Con un elemento elegido, muestra solo lo relacionado con él.
- `avatars: boolean = false` — Círculo con las iniciales en los elementos sin foto ni icono.
- `compact: boolean = false` — Tarjetas más pequeñas: sin foto ni descripción.
- `renderNode?: (node: JvRelationNode) => unknown` (solo propiedad) — Contenido propio para cada tarjeta. Devuelve un nodo del DOM, una plantilla de Lit o texto. Si devuelve `undefined`, se usa la tarjeta normal.
- `label: string` — Nombre para lectores de pantalla.

**Eventos**

- `jv-select` — detail: `{ id: string; node: JvRelationNode | null; upstream: string[]; downstream: string[]; }`.
- `jv-link-click` — detail: `{ link: JvRelationLink; index: number; }`.

**Métodos**

- `relayout(): void` — Vuelve a medir y trazar las líneas, por si el contenido de las tarjetas cambió por fuera.

## jv-scheduler

Calendario de eventos: reuniones, vacaciones, turnos, horarios de servicios, mantenimientos…

Vistas de mes, semana, semana laborable, día y agenda. Con `resources` se añaden las
`timeline-day`, `timeline-week` y `timeline-month`, con una fila por servicio, persona o sala: se
ve de un vistazo quién está y cuándo. Al pulsar su nombre se abre su ficha, con sus `details`.

Para adaptarlo a lo que necesites:
- `types`: clases de evento, con su color e icono. Salen en una leyenda que también los filtra.
- `repeat` en un evento: se repite cada día, semana, mes o año (un horario de lunes a viernes).
- `fields`: qué campos tiene el formulario, con los tuyos. Sus valores van en `event.data`.

Con `editable`, al pulsar un hueco (o arrastrar sobre varios) se abre un formulario para crear un
evento; los que hay se abren para cambiarlos o eliminarlos, y con el ratón se mueven y se alargan.
El componente actualiza `events` y avisa con `jv-event-add`, `jv-event-change` y `jv-event-delete`:
si se cancelan, el cambio no se aplica.

- `jv-slot-click`: se pulsa un hueco (con `editable`). Cancélalo para usar tu propio formulario.
- `jv-event-click`: se pulsa un evento. Cancélalo para que no se abra su ventana.
- `jv-resource-click`: se pulsa el nombre de una fila. Cancélalo para que no se abra su ficha.
- `jv-range-change`: cambian los días visibles, también al empezar. Sirve para pedir los eventos.

Los eventos que se repiten se cambian enteros desde el formulario, que permite quitar un solo día;
no se arrastran.

Para elegir una fecha en un formulario, usa `jv-date-picker` o `jv-calendar`.

Cada `size` tiene su altura; para otra, dásela con CSS (`style="height: 100%"`). El slot `actions`
añade botones a la cabecera.

**Props**

- `events: JvSchedulerEvent[] = []` (solo propiedad)
- `view: 'month' | 'week' | 'workweek' | 'day' | 'agenda' | 'timeline-day' | 'timeline-week' | 'timeline-month' = 'week'`
- `date: string` — Día de referencia (`AAAA-MM-DD`): se ve su mes, su semana… Vacío: hoy.
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `editable: boolean = false` — Permite crear, cambiar, mover y eliminar eventos.
- `types: JvSchedulerType[] = []` (solo propiedad) — Clases de evento: `id`, `label`, `color` e `icon`.
- `hiddenTypes: string[] = []` (atributo `hidden-types`) — `id` de los tipos ocultos. Cambia al pulsar la leyenda. Como atributo, separados por comas.
- `resources: JvSchedulerResource[] = []` (solo propiedad) — Filas de las vistas `timeline-*`: servicios, personas, salas…
- `resourceLabel: string` (atributo `resource-label`) — Cómo se llama un recurso: «Servicio», «Persona»…
- `newLabel: string` (atributo `new-label`) — Texto del botón de crear: «Añadir ausencia». Por defecto, «Nuevo evento».
- `fields?: (JvSchedulerBuiltInField | JvSchedulerField)[]` (solo propiedad) — Campos del formulario tras el título y las fechas, en orden: `repeat`, `location`, `description`, `color` o los tuyos (`{ key, label, type, options }`). Por defecto, los cuatro; con `types`, sin el color.
- `views: JvSchedulerView[] = VIEWS` — Vistas que se pueden elegir; por defecto, todas (las `timeline-*`, solo si hay `resources`). Como atributo, separadas por comas. Con una sola, no hay selector.
- `startHour: number = 0` (atributo `start-hour`) — Primera y última hora visibles (0–24). Se amplían si hay eventos fuera.
- `endHour: number = 24` (atributo `end-hour`)

**Eventos**

- `jv-range-change` — detail: `JvSchedulerRangeDetail`.
- `jv-slot-click` — detail: `JvSchedulerSlotDetail`. Cancelable con `preventDefault()`.
- `jv-event-click` — detail: `{ event: JvSchedulerEvent; date: string; } | { event: JvSchedulerEvent; date?: undefined; }`. Cancelable con `preventDefault()`.
- `jv-resource-click` — detail: `{ resource: JvSchedulerResource; }`. Cancelable con `preventDefault()`.
- `jv-types-change` — detail: `{ hidden: string[]; }`.
- `jv-event-add` — detail: `JvSchedulerEventDetail`. Cancelable con `preventDefault()`.
- `jv-event-change` — detail: `JvSchedulerChangeDetail`. Cancelable con `preventDefault()`.
- `jv-event-delete` — detail: `JvSchedulerEventDetail`. Cancelable con `preventDefault()`.

**Slots:** `actions`

**Métodos**

- `goTo(date: string, view: JvSchedulerView = this.currentView): void` — Va a una fecha (`AAAA-MM-DD`) y, si se indica, a otra vista.
- `create(start?: string, end?: string): void` — Abre el formulario de un evento nuevo. Sin fecha, propone la próxima media hora.

## jv-segmented

Botones segmentados: unas pocas opciones pegadas, siempre a la vista. Para cambiar de vista
(lista o tarjetas, día o semana) o filtrar con un toque. Con más de cinco opciones, mejor `jv-select`.

- Sin `multiple` funciona como un grupo de radios: siempre queda una elegida y las flechas la cambian.
- Con `multiple`, cada botón se activa y desactiva por separado (`values`).

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `options: JvSegmentedOption[] = []` — Como atributo, en JSON.
- `value: string`
- `values: string[] = []` — Valores elegidos con `multiple`. Como atributo, separados por comas.
- `multiple: boolean = false`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `fullWidth: boolean = false` (atributo `full-width`) — Ocupa todo el ancho y reparte el espacio entre las opciones.
- `iconOnly: boolean = false` (atributo `icon-only`) — Muestra solo los iconos; el texto queda para lectores de pantalla y al pasar el ratón.

**Eventos**

- `jv-change` — detail: `JvSegmentedChangeDetail`.

## jv-select

Selector de una o varias opciones, con el patrón «combobox» de WAI-ARIA.

- `multiple`: varias opciones en `values`, mostradas como etiquetas que se pueden quitar.
- `searchable`: buscador dentro del menú. Con `remote`, no filtra: emite `jv-search` para que
  cargues las opciones (y `loading` mientras llegan).
- Teclado: flechas, Inicio, Fin, Enter o espacio para elegir, Escape para cerrar, búsqueda al
  teclear y Retroceso para quitar la última etiqueta.
- La lista se pinta en la capa superior del navegador: no la recortan tarjetas, modales ni tablas.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: string`
- `values: string[] = []` — Valores elegidos con `multiple`. Como atributo, separados por comas.
- `placeholder: string` — Por defecto, el del idioma configurado.
- `options: JvSelectOption[] = []` — Como atributo, en JSON.
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `multiple: boolean = false`
- `searchable: boolean = false` — Muestra un buscador dentro del menú.
- `clearable: boolean = false` — Botón para vaciar la selección.
- `remote: boolean = false` — Opciones en servidor: no filtra; emite `jv-search` al abrir y al escribir.
- `loading: boolean = false` — Muestra «Cargando…» dentro del menú.
- `maxChips: number = 3` (atributo `max-chips`) — Con `multiple`, etiquetas visibles antes de resumir el resto en «+N» (0 = todas).

**Eventos**

- `jv-search` — detail: `{ query: string; }`.
- `jv-change` — detail: `JvSelectChangeDetail`.

**Slots:** contenido por defecto

## jv-sidebar

**Props**

- `value: string` — Entrada activa: el `value` o el `href` de uno de los `jv-nav-item`. Cambia al pulsar. Puede ser la URL completa: si ninguna coincide exacta, se marca aquella cuyo `href` es el comienzo de la ruta (`/usuarios/listado` marca `/usuarios`).
- `collapsed: boolean = false` — Solo iconos.
- `collapsible: boolean = false` — Muestra el botón para contraerla y expandirla.
- `open: boolean = false` — Abierta en pantallas pequeñas.
- `breakpoint: number = 900` — Ancho de pantalla, en píxeles, por debajo del cual se oculta. 0 = nunca.
- `label: string`
- `mobile: boolean = false` — Solo lectura: la pantalla es pequeña.

**Eventos**

- `jv-sidebar-toggle` — detail: `JvSidebarToggleDetail`.

**Slots:** contenido por defecto, `footer`, `header`, `header-collapsed`

**Métodos**

- `setOpen(open: boolean): void` — Abre o cierra el panel en pantallas pequeñas.

## jv-skeleton

Hueco animado mientras carga el contenido. Es decorativo: pon `aria-busy="true"` en la zona
que se está cargando para que los lectores de pantalla lo sepan.

```html
<jv-skeleton lines="3"></jv-skeleton>
<jv-skeleton variant="circle" width="40px"></jv-skeleton>
<jv-skeleton variant="rect" height="160px"></jv-skeleton>
```

**Props**

- `variant: 'text' | 'rect' | 'circle' = 'text'`
- `lines: number = 1` — Líneas de texto; la última es más corta.
- `width: string` — Medidas CSS. Por defecto, el ancho disponible.
- `height: string`

## jv-slider

Control deslizante para un número o, con `range`, para un mínimo y un máximo.

Con un solo tirador se usa `value`; con `range`, `values` (`[20, 80]`). `jv-input` avisa mientras se
mueve y `jv-change` al soltarlo. Con `format="percent"`, los valores son proporciones: de 0 a 1.

Para escribir una cifra exacta, usa `jv-number-input`.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: number = 0`
- `values: number[] = []` — Menor y mayor, con `range`. Como atributo, separados por una coma. Por defecto, los extremos.
- `range: boolean = false`
- `min: number = 0`
- `max?: number` — Por defecto 100 (o 1 en porcentajes).
- `step?: number` — Por defecto 1 (o 0.01 en porcentajes).
- `format: 'number' | 'currency' | 'percent' = 'number'`
- `currency: string = 'EUR'`
- `showValue: boolean = true` (atributo `show-value`) — Muestra el valor junto a la etiqueta. Se desactiva con `show-value="false"`.

**Eventos**

- `jv-input` — detail: `JvSliderDetail`.
- `jv-change` — detail: `JvSliderDetail`.

## jv-sparkline

`<jv-sparkline values="3,6,9,5,2,4" type="area"></jv-sparkline>`

Mini gráfico SVG sin dependencias para tarjetas y tablas. Se adapta al ancho del contenedor
y usa `color` (o el color del texto) para el trazo.

**Props**

- `values: number[] = []` — Valores: array o texto separado por comas.
- `type: 'line' | 'area' | 'bar' = 'area'`
- `color: string = 'var(--jv-primary, #4338ca)'` — Color CSS. Por defecto, el primario.
- `height: number = 32` — Alto en px.
- `min?: number`
- `max?: number`
- `showLast: boolean = false` (atributo `show-last`) — Marca el último valor con un punto.
- `label: string` — Descripción accesible. Si falta, se genera ("de 3 a 9").

## jv-spinner

**Props**

- `size: 'sm' | 'md' | 'lg' = 'md'`
- `variant: 'primary' | 'secondary' | 'ink' | 'accent' = 'primary'`
- `label: string` — Texto accesible. Por defecto, el del idioma configurado.

## jv-split-button

Botón con una acción principal y una flecha que abre el resto: «Guardar» y, en la flecha,
«Guardar y cerrar» o «Guardar como…».

El texto va dentro, como en `jv-button`. Pulsar el botón emite `jv-click`; elegir una opción de
la flecha emite `jv-select`, con el mismo formato que `jv-dropdown` (submenús incluidos).

**Props**

- `items: JvDropdownItem[] = []` — Como atributo, en JSON.
- `variant: 'primary' | 'secondary' | 'accent' | 'neutral' | 'outline' | 'ghost' | 'danger' = 'primary'`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `icon: string` — Icono antes del texto.
- `disabled: boolean = false`
- `loading: boolean = false` — Muestra un indicador en el botón principal y lo bloquea. La flecha sigue disponible.
- `menuLabel: string` (atributo `menu-label`) — Nombre de la flecha para lectores de pantalla. Por defecto, «Más opciones».

**Eventos**

- `jv-select` — detail: `any`.

**Slots:** contenido por defecto

## jv-splitter

Dos paneles con un divisor que se arrastra o se mueve con las flechas.

```html
<jv-splitter position="30" style="height:400px">
  <div slot="start">Lista</div>
  <div slot="end">Detalle</div>
</jv-splitter>
```

Emite `jv-resize` con `{ position }` al soltar. Doble clic vuelve a la posición inicial.

**Props**

- `position: number = 50` — Tamaño del primer panel, en porcentaje.
- `min: number = 10` — Límites del primer panel, en porcentaje.
- `max: number = 90`
- `orientation: 'horizontal' | 'vertical' = 'horizontal'` — `vertical` pone un panel encima del otro.
- `disabled: boolean = false`
- `label: string`

**Eventos**

- `jv-resize` — detail: `{ position: number; }`.

**Slots:** `end`, `start`

## jv-stack

Apila sus hijos en vertical con la separación de la página (`--jv-page-gap`). Úsalo como raíz del
contenido de cada sección cuando ese contenido sea un componente tuyo: así todas las secciones
respiran igual, las monte quien las monte.

**Props**

- `gap: 'sm' | 'md' | 'page' | 'lg' = 'page'` — Separación: `page` (la de la página), o más pequeña o más grande.

**Slots:** contenido por defecto

## jv-stat

Indicador (KPI): cifra grande con etiqueta, variación y tendencia.

```html
<jv-stat label="Ingresos" value="48250" value-format="currency" trend="12.4"
         trend-label="vs. mes anterior" icon="wallet" series="12,18,15,22,27,31"></jv-stat>
```

**Props**

- `label: string`
- `value: string | number`
- `valueFormat: '' | 'number' | 'currency' | 'percent'` (atributo `value-format`)
- `currency: string = 'EUR'`
- `trend?: number` — Variación en puntos porcentuales: 12.4 → «+12,4 %».
- `trendLabel: string` (atributo `trend-label`) — Con qué se compara («vs. mes anterior»).
- `invertTrend: boolean = false` (atributo `invert-trend`) — Bajar es bueno (costes, incidencias, bajas): invierte los colores.
- `icon: string`
- `tone: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' = 'primary'` — Color del icono.
- `series: number[] = []` — Evolución para el mini gráfico: array o texto separado por comas.
- `variant: 'surface' | 'plain' = 'surface'` — `plain`: sin borde ni fondo, para colocarlo dentro de una tarjeta.
- `loading: boolean = false`

**Slots:** contenido por defecto

## jv-step

Un paso de <jv-stepper>. Su contenido (slot por defecto) solo se muestra cuando es el paso activo.

**Props**

- `value: string` — Identificador del paso. Si se omite, el stepper usa su posición (1, 2, 3…).
- `label: string`
- `description: string`
- `icon: string` — Icono del marcador (nombre de jv-icon). Si se omite, se muestra el número.
- `disabled: boolean = false`
- `error: boolean = false`
- `optional: boolean = false`

**Slots:** contenido por defecto

## jv-stepper

```html
<jv-stepper value="datos" linear>
  <jv-step value="datos" label="Datos" icon="user">…</jv-step>
  <jv-step value="plan" label="Plan">…</jv-step>
</jv-stepper>
```

Emite `jv-step-change` (cancelable) antes de cambiar de paso: llama a `preventDefault()`
para bloquear el cambio, por ejemplo si el formulario del paso no es válido.

**Props**

- `value: string` — Valor del paso activo.
- `orientation: 'horizontal' | 'vertical' = 'horizontal'`
- `linear: boolean = false` — Obliga a avanzar en orden (solo se puede ir al siguiente o a pasos ya visitados).

**Eventos**

- `jv-step-change` — detail: `JvStepChangeDetail`. Cancelable con `preventDefault()`.

**Métodos**

- `next(): boolean` — Avanza al siguiente paso navegable. Devuelve false si no se pudo.
- `prev(): boolean` — Vuelve al paso anterior navegable.
- `goTo(value: string): boolean` — Va a un paso por su valor, respetando `linear`, `disabled` y el evento cancelable.
- `reset(): void` — Vuelve al primer paso y olvida el progreso del modo lineal.

## jv-switch

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `checked: boolean = false`
- `size: 'sm' | 'md' = 'md'`

**Eventos**

- `jv-change` — detail: `{ checked: boolean; }`.

**Slots:** contenido por defecto

## jv-tab

Una pestaña. El propio elemento lleva role="tab", así puede enlazarse con su panel
(aria-controls / aria-labelledby) sin cruzar Shadow DOM.

**Props**

- `name: string`
- `active: boolean = false`
- `disabled: boolean = false`
- `closable: boolean = false` — Muestra una X para cerrar la pestaña (emite jv-tab-close en jv-tabs; también con Supr).

**Slots:** contenido por defecto

## jv-tab-panel

Panel de una pestaña. Con `lazy` en jv-tabs, si contiene un <template> se clona la primera vez
que se muestra (útil para tablas o gráficos pesados).

**Props**

- `name: string`
- `active: boolean = false`

**Eventos**

- `jv-tab-show` — detail: `{ name: string; first: boolean; }`.

**Slots:** contenido por defecto

## jv-table

Tabla de datos con búsqueda, filtros, orden, paginación, selección y celdas enriquecidas.

Toda la lógica de datos vive en `table-pipeline.ts` (funciones puras); el componente solo pinta.
En modo `lazy` no procesa nada en cliente: emite `jv-query` y pinta lo que le pases en `data`.

**Props**

- `columns: JvTableColumn[] = []` — Como atributo, en JSON.
- `data: JvTableRow[] = []` — Como atributo, en JSON.
- `rowKey: string = 'id'` (atributo `row-key`) — Campo que identifica cada fila (para la selección). Si falta, se usa la posición.
- `striped: boolean = true` — Se desactiva con `striped="false"`.
- `hoverable: boolean = true` — Se desactiva con `hoverable="false"`.
- `compact: boolean = false`
- `emptyText: string` (atributo `empty-text`) — Texto sin datos. Por defecto, el del idioma configurado.
- `caption: string` — Descripción de la tabla para lectores de pantalla.
- `locale: string` — Formato regional para números y fechas. Por defecto, el locale global (configureJvUi).
- `searchable: boolean = false` — Muestra el buscador global en la barra superior.
- `searchPlaceholder: string` (atributo `search-placeholder`)
- `query: string` — Texto de búsqueda actual.
- `filters: JvTableFilters = {}` — Filtros por columna: `{ estado: 'Activo', plan: ['Pro', 'Enterprise'] }` o predicados. Como atributo, en JSON.
- `sortKey: string` (atributo `sort-key`)
- `sortDir: 'asc' | 'desc' = 'asc'` (atributo `sort-dir`)
- `pageSize: number = 0` (atributo `page-size`) — Filas por página. 0 = sin paginación.
- `page: number = 1`
- `pageSizeOptions: number[] = [10, 25, 50]` (atributo `page-size-options`) — Como atributo, en JSON.
- `selectable: 'none' | 'single' | 'multiple' = 'none'`
- `selectedKeys: unknown[] = []` (atributo `selectedkeys`) — Claves (rowKey) de las filas seleccionadas. Como atributo, en JSON.
- `loading: boolean = false`
- `lazy: boolean = false` — Datos en servidor: la tabla no filtra, ordena ni pagina; emite `jv-query`.
- `totalRecords: number = 0` (atributo `total-records`) — Total de registros en modo lazy (para el paginador).
- `maxHeight: string` (atributo `max-height`) — Altura máxima con scroll y cabecera fija (p. ej. '420px').
- `hiddenColumns: string[] = []` (atributo `hiddencolumns`) — Claves de las columnas ocultas. Como atributo, en JSON.
- `columnsMenu: boolean = false` (atributo `columns-menu`) — Muestra el botón para elegir qué columnas se ven.
- `resizable: boolean = false` — Las columnas se pueden ensanchar arrastrando su borde o con las flechas.
- `columnWidths: Record<string, number> = {}` (solo propiedad) — Anchos elegidos por el usuario, en píxeles por clave. Guárdalos para recordarlos.
- `rowDetail?: (row: JvTableRow) => unknown` (solo propiedad) — Contenido que se despliega bajo cada fila. Si se indica, aparece el botón para abrirlo.
- `rowExpandable?: (row: JvTableRow) => boolean` (solo propiedad) — Filas que tienen detalle (por defecto, todas).
- `expandedKeys: unknown[] = []` (atributo `expandedkeys`) — Claves (rowKey) de las filas desplegadas. Como atributo, en JSON.
- `clickableRows: boolean = false` (atributo `clickable-rows`) — Las filas se enfocan con Tab y Enter emite `jv-row-click`.

**Eventos**

- `jv-columns-change` — detail: `{ hidden: string[]; }`.
- `jv-column-resize` — detail: `{ key: string; width: number; widths: { [x: string]: number; }; }`.
- `jv-row-expand` — detail: `JvRowExpandDetail`.
- `jv-query` — detail: `JvTableQueryDetail`.
- `jv-sort` — detail: `{ key: string; direction: JvSortDirection; }`.
- `jv-filter` — detail: `{ query: string; filters: JvTableFilters; }`.
- `jv-page` — detail: `JvPageChangeDetail`.
- `jv-selection-change` — detail: `JvSelectionChangeDetail`.
- `jv-row-action` — detail: `JvRowActionDetail`.
- `jv-row-click` — detail: `{ row: JvTableRow; index: number; }`.
- `jv-row-contextmenu` — detail: `{ row: JvTableRow; index: number; originalEvent: MouseEvent; }`.

**Slots:** `bulk-actions`, `empty`, `toolbar`, `toolbar-end`

**Métodos**

- `toCsv(options: JvCsvOptions & { selected?: boolean } = {}): string` — CSV con las columnas visibles y las filas del resultado actual (todas las páginas) o las seleccionadas.
- `exportCsv(filename = 'datos.csv', options: JvCsvOptions & { selected?: boolean } = {}): void` — Descarga el CSV, listo para Excel. En modo `lazy` solo contiene las filas cargadas.
- `clearSelection(): void`

## jv-tabs

```html
<jv-tabs value="general" variant="underline">
  <jv-tab name="general">General</jv-tab>
  <jv-tab-panel name="general">…</jv-tab-panel>
</jv-tabs>
```

Teclado (patrón WAI-ARIA): flechas, Inicio y Fin mueven entre pestañas; solo la activa
está en el orden de tabulación. Con activation="manual" se activa con Intro o Espacio.

**Props**

- `value: string`
- `variant: 'segmented' | 'underline' | 'pills' = 'segmented'`
- `orientation: 'horizontal' | 'vertical' = 'horizontal'`
- `activation: 'auto' | 'manual' = 'auto'` — 'auto': las flechas activan la pestaña. 'manual': solo mueven el foco (Intro/Espacio activan).
- `fullWidth: boolean = false` (atributo `full-width`) — Las pestañas ocupan todo el ancho a partes iguales.
- `lazy: boolean = false` — Los paneles con <template> se pintan la primera vez que se abren.
- `label: string` — Etiqueta accesible de la lista de pestañas.

**Eventos**

- `jv-change` — detail: `{ value: string; previousValue: string; }`.
- `jv-tab-close` — detail: `{ name: string; }`. Cancelable con `preventDefault()`.

**Slots:** contenido por defecto, `tab`

**Métodos**

- `select(name: string): boolean` — Activa una pestaña por nombre. Devuelve false si no existe o está deshabilitada.

## jv-textarea

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: string`
- `placeholder: string`
- `rows: number = 4`
- `resize: 'vertical' | 'none' | 'both' = 'vertical'`
- `readonly: boolean = false`
- `minlength?: number`
- `maxlength?: number`

**Eventos**

- `jv-input` — detail: `{ value: string; }`.
- `jv-change` — detail: `{ value: string; }`.

## jv-time-picker

Campo de hora: se escribe a mano («930», «9:30», «9:30 pm») o se elige en la lista.

- `value` es texto de 24 horas sin zona horaria: `09:30`. El usuario la lee en el formato de su idioma.
- `step` son los minutos entre las horas de la lista; escribiendo se puede poner cualquiera.
- Teclado: flechas para recorrer la lista, Enter para elegir y Escape para cerrarla.

Para fecha y hora, ponlo junto a un `jv-date-picker`.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `value: string`
- `min: string` — Primera y última hora permitidas (`HH:mm`).
- `max: string`
- `step: number = 15` — Minutos entre las horas de la lista.
- `placeholder: string`
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `readonly: boolean = false`
- `clearable: boolean = false`

**Eventos**

- `jv-change` — detail: `{ value: string; }`.

## jv-timeline

Historial de actividad o hitos, en vertical y en el orden en que se escriben:

```html
<jv-timeline>
  <jv-timeline-item title="Factura enviada" date="2026-12-17T10:30" icon="mail"></jv-timeline-item>
  <jv-timeline-item title="Factura creada" date="2026-12-16">Por Ana Ruiz</jv-timeline-item>
</jv-timeline>
```

Es para leer lo que ha pasado; para un proceso que el usuario va completando, usa `jv-stepper`.

**Slots:** contenido por defecto

## jv-timeline-item

Una entrada de `jv-timeline`. El contenido es el detalle, y el slot `marker` cambia el punto por otra
cosa, como un `jv-avatar` de tamaño `sm`.

**Props**

- `title: string`
- `date: string` — Fecha ISO (`2026-12-17T10:30`), que se lee como «hace 2 horas» y se actualiza sola. Otro texto («Fase 1») se muestra tal cual.
- `icon: string`
- `tone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'neutral'`

**Slots:** contenido por defecto, `marker`

## jv-toolbar

Barra de herramientas: acciones y filtros encima de una tabla, un formulario o un editor.

Tres zonas: el contenido normal va a la izquierda, `center` al centro y `end` a la derecha.
En pantallas estrechas las zonas pasan a la línea siguiente en vez de apretarse.

**Props**

- `variant: 'surface' | 'plain' = 'surface'` — `surface`: con fondo y borde. `plain`: sin ellos, para ir dentro de una tarjeta o panel.
- `sticky: boolean = false` — Se queda pegada arriba al hacer scroll.
- `label: string` — Nombre del grupo para lectores de pantalla, como «Acciones de pedidos».

**Slots:** contenido por defecto, `center`, `end`

## jv-tooltip

`<jv-tooltip text="Guardar cambios"><jv-button>…</jv-button></jv-tooltip>`

- Se abre al pasar el ratón o al enfocar con teclado, tras `delay` ms; se cierra con Escape.
- Se pinta en la capa superior del navegador (Popover API): no lo recortan contenedores con overflow.
- Cambia de lado si no cabe y se mantiene dentro de la pantalla.
- Se puede pasar el ratón por encima del tooltip sin que se cierre (WCAG 1.4.13).
- Contenido rico con `<div slot="content">…</div>`; `text` también se anuncia a lectores de pantalla.

**Props**

- `text: string`
- `placement: 'top' | 'bottom' | 'left' | 'right' = 'top'`
- `delay: number = 150` — Retardo en ms antes de mostrarse.
- `disabled: boolean = false`
- `open: boolean = false` — Estado abierto. Se puede forzar desde fuera.

**Eventos**

- `jv-show`
- `jv-hide`

**Slots:** contenido por defecto, `content`

**Métodos**

- `show(): void`
- `hide(): void`

## jv-topbar

Barra superior: contenido a la izquierda (slot por defecto), en el centro (`center`) y a la
derecha (`end`). `menu` muestra el botón de menú, que emite `jv-menu-click`; dentro de
`jv-app-shell` aparece solo en pantallas pequeñas y abre la barra lateral.

**Props**

- `menu: boolean = false`

**Eventos**

- `jv-menu-click`

**Slots:** contenido por defecto, `center`, `end`

## jv-tree

Árbol de elementos anidados: carpetas, categorías, permisos…

- Al pulsar un elemento se elige (`selected`) y avisa con `jv-select`. Si es una carpeta, además se
  despliega o se pliega (`jv-toggle`).
- Con `checkable`, cada uno tiene una casilla. `checked` guarda solo los del último nivel: marcar una
  carpeta marca todo lo que hay dentro. Pulsar el nombre de un elemento sin hijos lo marca; el de una
  carpeta, la despliega.
- `filter` deja a la vista lo que coincide y sus carpetas; conéctalo a un `jv-input`.
- Para cargar los hijos al desplegar, marca el elemento como `lazy` y define `loadChildren`.

Teclado: flechas para moverse, desplegar y plegar; Enter para elegir; Espacio para marcar; letras para buscar.

**Props**

- `items: JvTreeItem[] = []` (solo propiedad)
- `selected: string` — `id` del elemento elegido.
- `expanded: string[] = []` — `id` de los desplegados. Como atributo, separados por comas.
- `checkable: boolean = false`
- `checked: string[] = []` — `id` de los marcados, solo del último nivel. Como atributo, separados por comas.
- `filter: string`
- `label: string` — Nombre del árbol para lectores de pantalla.
- `loadChildren?: (item: JvTreeItem) => Promise<JvTreeItem[]>` (solo propiedad) — Pide los hijos de un elemento `lazy`.

**Eventos**

- `jv-toggle` — detail: `{ id: string; open: boolean; item: JvTreeItem; }`.
- `jv-select` — detail: `{ id: string; item: JvTreeItem; }`.
- `jv-change` — detail: `{ checked: string[]; }`.

**Métodos**

- `expandAll(): void` — Despliega todo lo que ya está cargado.
- `collapseAll(): void`

## jv-tree-select

Selector cuyas opciones forman un árbol: departamentos, categorías, ubicaciones…
Usa los mismos elementos que `jv-tree` (`JvTreeItem`), carga perezosa incluida.

- Pulsar una carpeta la despliega o la pliega.
- Sin `multiple` se elige un elemento (`value`): al pulsar una carpeta queda elegida y el menú sigue
  abierto para bajar más; al pulsar algo sin hijos, se elige y se cierra. Con `leaf-only`, solo se
  eligen los del último nivel: pulsar una carpeta solo la despliega.
- Con `multiple` cada elemento tiene casilla y `values` guarda los del último nivel marcados:
  marcar una carpeta marca todo lo que hay dentro; pulsar el nombre de un elemento sin hijos lo marca.
- `searchable` añade un buscador que deja a la vista lo que coincide y sus carpetas.
- Teclado: flecha abajo, Enter o espacio para abrir; dentro, el teclado del árbol; Escape para cerrar.

Campo de formulario: tiene además las [props comunes](#campos-de-formulario).

**Props**

- `items: JvTreeItem[] = []` (solo propiedad)
- `value: string`
- `values: string[] = []` — Con `multiple`, los `id` marcados del último nivel. Como atributo, separados por comas.
- `multiple: boolean = false`
- `searchable: boolean = false`
- `leafOnly: boolean = false` (atributo `leaf-only`) — Sin `multiple`: solo se pueden elegir elementos sin hijos.
- `showPath: boolean = false` (atributo `show-path`) — Muestra el camino completo del elegido («Ventas / Madrid») en vez de solo su nombre.
- `clearable: boolean = false` — Botón para vaciar la selección.
- `placeholder: string` — Por defecto, el del idioma configurado.
- `size: 'sm' | 'md' | 'lg' = 'md'`
- `maxChips: number = 3` (atributo `max-chips`) — Con `multiple`, etiquetas visibles antes de resumir el resto en «+N» (0 = todas).
- `loadChildren?: (item: JvTreeItem) => Promise<JvTreeItem[]>` (solo propiedad) — Pide los hijos de un elemento `lazy`, como en `jv-tree`.

**Eventos**

- `jv-change` — detail: `JvTreeSelectChangeDetail`.

## Funciones

Se importan de `'jv-ui-kit'`.

- `jvToast(options: JvToastOptions): void`
- `jvConfirm(options: JvConfirmOptions): Promise<boolean>` — Abre un diálogo de confirmación y resuelve `true` al confirmar o `false` al cancelar o cerrar.
- `registerIcons(set: JvIconSet): void`
- `addIconResolver(resolver: JvIconResolver): (() => void)`
- `hasIcon(name: string): boolean`
- `setTheme(mode: JvThemeMode, target: HTMLElement | null = getDefaultTarget()): void` — Aplica un tema ('light' | 'dark' | 'system') sobre un elemento destino (por defecto document.documentElement).
- `getTheme(target: HTMLElement | null = getDefaultTarget()): JvThemeMode` — Obtiene el tema actual configurado en el elemento destino.
- `toggleTheme(target: HTMLElement | null = getDefaultTarget()): JvThemeMode` — Alterna entre 'light' y 'dark' (si estaba en 'system', resuelve según prefers-color-scheme).
- `configureJvUi(options: JvUiConfigOptions): void`
- `registerJvLocale(lang: string, strings: DeepPartial<JvStrings>): void` — Añade (o amplía) el catálogo de un idioma: registerJvLocale('pt', { … }).
- `toCsv(columns: readonly JvTableColumn[], rows: readonly JvTableRow[], options: JvCsvOptions = {}): string` — Convierte filas en CSV (RFC 4180). Omite las columnas de acciones. Función pura.

## Iconos ya registrados

`arrow-down`, `arrow-left`, `arrow-up`, `arrow-up-down`, `calendar`, `check`, `chevron-down`, `chevron-left`, `chevron-right`, `chevron-up`, `chevrons-left`, `chevrons-right`, `chevrons-up-down`, `circle-check`, `circle-x`, `clock`, `columns-3`, `eye`, `eye-off`, `file`, `image`, `inbox`, `info`, `map-pin`, `maximize-2`, `menu`, `minus`, `pause`, `pipette`, `play`, `plus`, `search`, `search-x`, `star`, `triangle-alert`, `upload`, `x`. El resto hay que registrarlo con `registerIcons`.

## Variables CSS

Valores del modo claro; el oscuro tiene los suyos.

- `--jv-font-sans`: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif
- `--jv-font-mono`: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace
- `--jv-bg`: #f8fafc
- `--jv-surface`: #ffffff
- `--jv-surface-alt`: #f1f5f9
- `--jv-surface-hover`: #f8fafc
- `--jv-ink`: #0f172a
- `--jv-ink-muted`: #475569
- `--jv-ink-subtle`: #64748b
- `--jv-primary`: #4338ca
- `--jv-primary-hover`: color-mix(in srgb, var(--jv-primary) 82%, black)
- `--jv-primary-active`: color-mix(in srgb, var(--jv-primary) 70%, black)
- `--jv-primary-soft`: color-mix(in srgb, var(--jv-primary) 8%, var(--jv-surface))
- `--jv-primary-text`: var(--jv-primary)
- `--jv-on-primary`: #ffffff
- `--jv-secondary`: #0f766e
- `--jv-secondary-hover`: color-mix(in srgb, var(--jv-secondary) 82%, black)
- `--jv-secondary-active`: color-mix(in srgb, var(--jv-secondary) 70%, black)
- `--jv-secondary-soft`: color-mix(in srgb, var(--jv-secondary) 8%, var(--jv-surface))
- `--jv-secondary-text`: var(--jv-secondary)
- `--jv-on-secondary`: #ffffff
- `--jv-accent`: #2563eb
- `--jv-accent-soft`: color-mix(in srgb, var(--jv-accent) 8%, var(--jv-surface))
- `--jv-on-accent`: #ffffff
- `--jv-success`: #15803d
- `--jv-success-soft`: #f0fdf4
- `--jv-success-border`: #bbf7d0
- `--jv-on-success`: #ffffff
- `--jv-warning`: #b45309
- `--jv-warning-soft`: #fffbeb
- `--jv-warning-border`: #fde68a
- `--jv-on-warning`: #ffffff
- `--jv-danger`: #dc2626
- `--jv-danger-soft`: #fef2f2
- `--jv-danger-border`: #fecaca
- `--jv-on-danger`: #ffffff
- `--jv-info`: #0369a1
- `--jv-info-soft`: #f0f9ff
- `--jv-info-border`: #bae6fd
- `--jv-on-info`: #ffffff
- `--jv-border-color`: #e2e8f0
- `--jv-border-strong`: #cbd5e1
- `--jv-border-muted`: #e2e8f0
- `--jv-border-width`: 1px
- `--jv-radius-none`: 0px
- `--jv-radius-sm`: 6px
- `--jv-radius-md`: 8px
- `--jv-radius-lg`: 12px
- `--jv-radius-pill`: 9999px
- `--jv-shadow-sm`: 0 1px 2px 0 rgba(15, 23, 42, 0.05)
- `--jv-shadow-md`: 0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 4px 12px -2px rgba(15, 23, 42, 0.06)
- `--jv-shadow-lg`: 0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 14px 28px -4px rgba(15, 23, 42, 0.12)
- `--jv-shadow-focus`: 0 0 0 3px color-mix(in srgb, var(--jv-primary) 22%, transparent)
- `--jv-backdrop`: rgba(15, 23, 42, 0.45)
- `--jv-transition-fast`: 140ms cubic-bezier(0.2, 0.8, 0.2, 1)
- `--jv-transition-base`: 200ms cubic-bezier(0.2, 0.8, 0.2, 1)
- `--jv-z-dropdown`: 1000
- `--jv-z-drawer`: 1100
- `--jv-z-modal`: 1200
- `--jv-z-toast`: 1300
- `--jv-z-tooltip`: 1400
- `--jv-chart-1`: #4338ca
- `--jv-chart-2`: #0d9488
- `--jv-chart-3`: #d97706
- `--jv-chart-4`: #2563eb
- `--jv-chart-5`: #db2777
- `--jv-chart-6`: #7c3aed
- `--jv-chart-7`: #059669
- `--jv-chart-8`: #64748b

## Tipos

Se importan como tipo de `'jv-ui-kit'` (los de gráficos, de `'jv-ui-kit/charts'`).

### DeepPartial

```ts
type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};
```

### IsoDate

```ts
type IsoDate = string;
```

### JvAlertVariant

```ts
type JvAlertVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral';
```

### JvBadgeVariant

```ts
type JvBadgeVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';
```

### JvBreadcrumbItem

```ts
interface JvBreadcrumbItem {
  label: string;
  /** Sin `href` es un botón que solo emite `jv-navigate`. */
  href?: string;
  value?: string;
  icon?: string;
}
```

### JvChartClickDetail

```ts
interface JvChartClickDetail {
  datasetIndex: number;
  index: number;
  label: unknown;
  value: unknown;
}
```

### JvCommandItem

```ts
interface JvCommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  /** Título bajo el que se agrupa. */
  group?: string;
  /** Atajo que se muestra a la derecha, como «Ctrl+N». Solo informa: no lo activa. */
  shortcut?: string;
  /** Otras palabras con las que encontrarlo. */
  keywords?: string[];
  disabled?: boolean;
  /** Lo que necesite tu aplicación, como la ruta a la que ir. */
  data?: unknown;
}
```

### JvConfirmOptions

```ts
interface JvConfirmOptions {
  title: string;
  /** Texto del cuerpo (se inserta como texto, nunca como HTML). */
  message?: string;
  /** Contenido propio en lugar de `message`. */
  content?: Node;
  confirmText?: string;
  cancelText?: string;
  /** 'danger' pinta el botón en rojo, usa icono de aviso y pone el foco en Cancelar. */
  variant?: 'primary' | 'danger';
  icon?: string;
  tone?: JvModalTone;
  size?: 'sm' | 'md' | 'lg';
  /** Acción asíncrona al confirmar; el botón muestra carga. Si devuelve false o falla, no se cierra. */
  onConfirm?: () => boolean | void | Promise<boolean | void>;
  /** Diálogo de solo aceptar (sin Cancelar). */
  hideCancel?: boolean;
}
```

### JvContextChangeDetail

```ts
interface JvContextChangeDetail {
  value: string;
  item: JvContextItem;
}
```

### JvContextItem

```ts
interface JvContextItem {
  id: string;
  label: string;
  /** Segunda línea: país, tipo, número de cuenta… */
  description?: string;
  /** Imagen del logotipo. Sin ella, sus iniciales. */
  logo?: string;
}
```

### JvContextMenuOpenDetail

```ts
interface JvContextMenuOpenDetail {
  /** Elemento exacto sobre el que se pulsó, aunque esté dentro de otro componente. */
  target: Element | null;
}
```

### JvContextMenuSelectDetail

```ts
interface JvContextMenuSelectDetail extends JvContextMenuOpenDetail {
  value: string;
  item: JvDropdownItem;
}
```

### JvCsvOptions

```ts
interface JvCsvOptions {
  locale?: string;
  /** Por defecto, `;` en los idiomas con coma decimal (lo que espera Excel) y `,` en los demás. */
  separator?: string;
  yes?: string;
  no?: string;
}
```

### JvDateChangeDetail

```ts
interface JvDateChangeDetail {
  /** `AAAA-MM-DD`, o `AAAA-MM-DD/AAAA-MM-DD` con `range`. Vacío si no hay fecha. */
  value: string;
  start: string;
  end: string;
}
```

### JvDatePreset

```ts
interface JvDatePreset {
  label: string;
  /** Igual que `value`: un día o, con `range`, `inicio/fin`. */
  value: string;
}
```

### JvDropdownItem

```ts
interface JvDropdownItem {
  label: string;
  /** Lo que llega en `jv-select`. En las que tienen `children` no se usa. */
  value: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
  /** Icono antes del texto. */
  icon?: string;
  /** Atajo de teclado que se muestra a la derecha, como «Ctrl+S». Solo se muestra: no lo escucha. */
  shortcut?: string;
  /** Submenú. Se abre al pasar el ratón, con flecha derecha o con Enter. */
  children?: JvDropdownItem[];
}
```

### JvFileRejection

```ts
interface JvFileRejection {
  file: File;
  reason: JvFileRejectReason;
}
```

### JvFileRejectReason

```ts
type JvFileRejectReason = 'type' | 'size' | 'count';
```

### JvFilesChangeDetail

```ts
interface JvFilesChangeDetail {
  files: File[];
  /** Archivos descartados en esta acción. */
  rejected: JvFileRejection[];
}
```

### JvIconAttrs

```ts
type JvIconAttrs = Readonly<Record<string, string | number | undefined>>;
```

### JvIconNode

```ts
type JvIconNode = ReadonlyArray<readonly [tag: string, attrs: JvIconAttrs]>;
```

### JvIconResolver

```ts
type JvIconResolver = (name: string) => JvIconNode | undefined;
```

### JvIconSet

```ts
type JvIconSet = Readonly<Record<string, JvIconNode>>;
```

### JvKanbanCard

```ts
interface JvKanbanCard {
  /** Único y obligatorio. */
  id: string;
  /** `id` de su columna. */
  column: string;
  title: string;
  description?: string;
  /** Dirección de una imagen, que se ve en la parte de arriba. */
  image?: string;
  tags?: string[];
  /** Nombre de la persona asignada: se muestra como avatar. */
  assignee?: string;
  /** Texto pequeño al pie, como la fecha de entrega. */
  meta?: string;
  /** No se puede mover. */
  locked?: boolean;
  /** Lo que necesite tu aplicación. El tablero lo conserva sin tocarlo. */
  data?: unknown;
}
```

### JvKanbanColor

```ts
type JvKanbanColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
```

### JvKanbanColumn

```ts
interface JvKanbanColumn {
  id: string;
  title: string;
  color?: JvKanbanColor;
  /** Tarjetas recomendadas como máximo. Al pasarse se avisa, pero no se impide. */
  limit?: number;
}
```

### JvKanbanMoveDetail

```ts
interface JvKanbanMoveDetail {
  /** La tarjeta, ya en su columna nueva. */
  card: JvKanbanCard;
  from: string;
  to: string;
  /** Posición en la columna de destino. */
  index: number;
  /** La lista completa, con el cambio aplicado. */
  cards: JvKanbanCard[];
}
```

### JvModalCloseReason

```ts
type JvModalCloseReason = 'button' | 'backdrop' | 'escape' | 'confirm' | 'cancel';
```

### JvModalTone

```ts
type JvModalTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
```

### JvNavigateDetail

```ts
interface JvNavigateDetail {
  value: string;
  href: string;
  label: string;
}
```

### JvNodeCard

```ts
interface JvNodeCard {
  /** Texto principal de la tarjeta. */
  name: string;
  /** Subtítulo, bajo el nombre. */
  title?: string;
  /** Texto más largo, al pie de la tarjeta (no se muestra con `compact`). */
  description?: string;
  /** Foto. Con `avatars`, los que no tienen foto muestran sus iniciales. */
  avatar?: string;
  /** Icono en lugar de foto, para departamentos, sedes o servicios. */
  icon?: string;
  /** Texto pequeño a la derecha, como una cantidad o un estado. */
  badge?: string | number;
  /** Franja de color en la parte superior de la tarjeta. */
  color?: JvNodeColor;
  /** Lo que necesite tu aplicación. */
  data?: unknown;
}
```

### JvNodeColor

```ts
type JvNodeColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
```

### JvOrgNode

```ts
interface JvOrgNode extends JvNodeCard {
  /** Único en todo el organigrama. */
  id: string;
  children?: JvOrgNode[];
}
```

### JvPageChangeDetail

```ts
interface JvPageChangeDetail {
  page: number;
  pageSize: number;
}
```

### JvRelationColumn

```ts
interface JvRelationColumn {
  id: string;
  /** Encabezado de la columna, como «Sedes» o «Servicios». */
  title: string;
}
```

### JvRelationLink

```ts
interface JvRelationLink {
  /** `id` del elemento de origen. */
  from: string;
  /** `id` del elemento de destino. */
  to: string;
  /** Texto corto sobre la línea. */
  label?: string;
  /** Color de la línea. */
  color?: JvNodeColor;
  /** Línea discontinua, por ejemplo para una relación de respaldo o prevista. */
  dashed?: boolean;
  /** Lo que necesite tu aplicación. */
  data?: unknown;
}
```

### JvRelationNode

```ts
interface JvRelationNode extends JvNodeCard {
  /** Único en todo el mapa. */
  id: string;
  /** `id` de su columna. */
  column: string;
}
```

### JvRowActionDetail

```ts
interface JvRowActionDetail<T extends JvTableRow = JvTableRow> {
  action: string;
  row: T;
  index: number;
}
```

### JvRowExpandDetail

```ts
interface JvRowExpandDetail<T extends JvTableRow = JvTableRow> {
  row: T;
  key: unknown;
  expanded: boolean;
}
```

### JvSchedulerBuiltInField

```ts
type JvSchedulerBuiltInField = 'repeat' | 'location' | 'description' | 'color';
```

### JvSchedulerChangeDetail

```ts
interface JvSchedulerChangeDetail extends JvSchedulerEventDetail {
  /** El evento antes del cambio. */
  previous: JvSchedulerEvent;
}
```

### JvSchedulerColor

```ts
type JvSchedulerColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
```

### JvSchedulerEvent

```ts
interface JvSchedulerEvent {
  /** Único y obligatorio. A los que crea el usuario se lo pone el calendario. */
  id: string;
  /** Puede ir vacío si tiene `type`: se muestra el nombre del tipo. */
  title: string;
  /** `id` de uno de `types`. */
  type?: string;
  /** `id` de uno de `resources`. Sin él, el evento es de todos. */
  resource?: string;
  /** Con qué frecuencia se repite. `start` y `end` son los de la primera vez. */
  repeat?: JvSchedulerRepeat;
  /**
   * `2026-12-24T09:30` (hora local) o `2026-12-24` si dura todo el día. Si lleva zona horaria
   * (`…Z`, `…+02:00`), se muestra en la hora del usuario.
   */
  start: string;
  /** Igual que `start`. En los de todo el día es el último día, incluido. Por defecto, 30 minutos o un día. */
  end?: string;
  allDay?: boolean;
  /** Por defecto, el de su tipo o el de su recurso. */
  color?: JvSchedulerColor;
  location?: string;
  description?: string;
  /** No se puede mover, cambiar ni eliminar, aunque el calendario sea `editable`. */
  readonly?: boolean;
  /** Lo que necesite tu aplicación (asistentes, enlace…). El calendario lo conserva sin tocarlo. */
  data?: unknown;
}
```

### JvSchedulerEventDetail

```ts
interface JvSchedulerEventDetail {
  event: JvSchedulerEvent;
  /** La lista completa, con el cambio aplicado. */
  events: JvSchedulerEvent[];
}
```

### JvSchedulerField

```ts
interface JvSchedulerField {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'select' | 'switch' | 'date' | 'time';
  /** Para `select`. */
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
}
```

### JvSchedulerRangeDetail

```ts
interface JvSchedulerRangeDetail {
  view: JvSchedulerView;
  /** Primer y último día visibles (`AAAA-MM-DD`). */
  start: string;
  end: string;
}
```

### JvSchedulerRepeat

```ts
interface JvSchedulerRepeat {
  every: 'day' | 'week' | 'month' | 'year';
  /** Cada cuántos días, semanas… Por defecto, 1. */
  interval?: number;
  /** Con `week`, días de la semana: de 0 (domingo) a 6 (sábado). Por defecto, el del comienzo. */
  days?: number[];
  /** Último día, incluido (`AAAA-MM-DD`). */
  until?: string;
  /** Días en los que no se repite. */
  except?: string[];
}
```

### JvSchedulerResource

```ts
interface JvSchedulerResource {
  id: string;
  title: string;
  subtitle?: string;
  /** Los que comparten grupo se muestran juntos, bajo su nombre. */
  group?: string;
  /** Icono o imagen. Sin ninguno, las iniciales. */
  icon?: string;
  image?: string;
  /** Color de sus eventos, si ni el evento ni su tipo tienen uno. */
  color?: JvSchedulerColor;
  description?: string;
  /** Su configuración: se ve al pulsar su nombre. */
  details?: { label: string; value: string }[];
  /** Lo que necesite tu aplicación. */
  data?: unknown;
}
```

### JvSchedulerSlotDetail

```ts
interface JvSchedulerSlotDetail {
  start: string;
  end: string;
  allDay: boolean;
  /** En las vistas `timeline-*`, la fila pulsada. Sin él, la de los eventos generales. */
  resource?: string;
}
```

### JvSchedulerType

```ts
interface JvSchedulerType {
  id: string;
  label: string;
  color?: JvSchedulerColor;
  icon?: string;
}
```

### JvSchedulerView

```ts
type JvSchedulerView =
  | 'month'
  | 'week'
  | 'workweek'
  | 'day'
  | 'agenda'
  | 'timeline-day'
  | 'timeline-week'
  | 'timeline-month';
```

### JvSectionChangeDetail

```ts
interface JvSectionChangeDetail {
  name: string;
  href: string;
}
```

### JvSegmentedChangeDetail

```ts
interface JvSegmentedChangeDetail {
  /** Valor elegido (con `multiple`, cadena vacía). */
  value: string;
  /** Valores elegidos (sin `multiple`, uno o ninguno). */
  values: string[];
}
```

### JvSegmentedOption

```ts
interface JvSegmentedOption {
  label: string;
  value: string;
  icon?: string;
  disabled?: boolean;
}
```

### JvSelectChangeDetail

```ts
interface JvSelectChangeDetail {
  /** Valor elegido (con `multiple`, cadena vacía). */
  value: string;
  /** Valores elegidos (sin `multiple`, uno o ninguno). */
  values: string[];
  /** Opción que ha cambiado; falta al vaciar la selección. */
  option?: JvSelectOption;
}
```

### JvSelectionChangeDetail

```ts
interface JvSelectionChangeDetail<T extends JvTableRow = JvTableRow> {
  keys: unknown[];
  rows: T[];
}
```

### JvSelectOption

```ts
interface JvSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
  /** Encabezado bajo el que se agrupa. */
  group?: string;
  /** Icono antes del texto. */
  icon?: string;
  /** Segunda línea, más pequeña. También se usa al buscar. */
  description?: string;
}
```

### JvSidebarToggleDetail

```ts
interface JvSidebarToggleDetail {
  collapsed: boolean;
  /** Abierta como panel en pantallas pequeñas. */
  open: boolean;
  mobile: boolean;
}
```

### JvSliderDetail

```ts
interface JvSliderDetail {
  /** Con `range`, el valor menor. */
  value: number;
  /** Uno o, con `range`, dos valores: menor y mayor. */
  values: number[];
}
```

### JvSortDirection

```ts
type JvSortDirection = 'asc' | 'desc';
```

### JvStepChangeDetail

```ts
interface JvStepChangeDetail {
  value: string;
  index: number;
  previousValue: string;
  previousIndex: number;
}
```

### JvStrings

```ts
interface JvStrings {
  common: {
    close: string;
    cancel: string;
    confirm: string;
    delete: string;
    clear: string;
    loading: string;
    menu: string;
    yes: string;
    no: string;
    avatar: string;
  };
  form: {
    required: string;
    requiredCheck: string;
    requiredOption: string;
    requiredFile: string;
    invalidNumber: string;
    /** `pattern`: plantilla del idioma, como «dd/mm/aaaa». */
    invalidDate: (pattern: string) => string;
    invalidRange: (pattern: string) => string;
    unavailableDate: string;
    /** `example`: una hora en el formato del idioma. */
    invalidTime: (example: string) => string;
    min: (value: string) => string;
    max: (value: string) => string;
    minSelected: (count: number) => string;
    maxSelected: (count: number) => string;
  };
  number: { increase: string; decrease: string };
  date: {
    open: string;
    calendar: string;
    today: string;
    clear: string;
    previous: string;
    next: string;
    /** Cambiar a la vista de meses o años. */
    chooseMonth: string;
    chooseYear: string;
    /** Letras de la plantilla: «dd/mm/aaaa». */
    letters: { day: string; month: string; year: string };
  };
  file: {
    choose: string;
    drop: string;
    /** Cuando solo se admite un archivo. */
    chooseOne: string;
    dropOne: string;
    /** Familias de `accept`: `image/*` → «imágenes». */
    families: Record<string, string>;
    remove: (name: string) => string;
    wrongType: (name: string) => string;
    tooLarge: (name: string, max: string) => string;
    tooMany: (max: number) => string;
    limits: (max: string) => string;
  };
  progress: { label: string };
  switcher: {
    /** Nombre del panel si no hay `label`. */
    label: string;
    /** `kind`: lo que se elige («Marca»); puede venir vacío. */
    search: (kind: string) => string;
    change: (kind: string, current: string) => string;
    none: string;
    recent: string;
    favorites: string;
    all: string;
    favorite: (label: string) => string;
    unfavorite: (label: string) => string;
    /** Tras el atajo de teclado: «para abrir». */
    hotkey: string;
  };
  select: {
    placeholder: string;
    search: string;
    noResults: string;
    clear: string;
    remove: (label: string) => string;
    /** Opciones elegidas que no caben como etiquetas. */
    more: (count: number) => string;
  };
  stat: { up: (amount: string) => string; down: (amount: string) => string; same: string };
  badge: { remove: string };
  password: {
    show: string;
    hide: string;
    /** «Seguridad», delante del nivel. */
    strength: string;
    /** Niveles 1 a 4, de débil a fuerte. */
    levels: [string, string, string, string];
  };
  otp: {
    /** Nombre del grupo de casillas cuando no hay etiqueta. */
    label: string;
    char: (index: number, total: number) => string;
    incomplete: (length: number) => string;
  };
  splitButton: { more: string };
  color: {
    /** Botón de la muestra, que abre el panel. */
    open: string;
    clear: string;
    area: string;
    /** Valor de la zona de color para lectores de pantalla, en porcentajes. */
    areaValue: (saturation: number, brightness: number) => string;
    hue: string;
    eyedropper: string;
    swatches: string;
    invalid: string;
  };
  alert: { close: string };
  drawer: { label: string; close: string };
  modal: { close: string; dialog: string };
  table: {
    search: string;
    empty: string;
    noResults: (query: string) => string;
    noMatches: string;
    selected: (count: number) => string;
    clearSelection: string;
    selectAll: string;
    selectRow: string;
    selectColumn: string;
    columns: string;
    resize: (column: string) => string;
    expandRow: string;
    collapseRow: string;
    total: string;
  };
  nav: {
    label: string;
    menu: string;
    collapse: string;
    expand: string;
    skip: string;
    breadcrumb: string;
    more: string;
    back: string;
    sections: (title: string) => string;
  };
  scheduler: {
    today: string;
    previous: string;
    next: string;
    /** Nombre del selector de vistas. */
    view: string;
    views: {
      month: string;
      week: string;
      workweek: string;
      day: string;
      agenda: string;
      'timeline-day': string;
      'timeline-week': string;
      'timeline-month': string;
    };
    /** Nombre del filtro por tipos. */
    types: string;
    type: string;
    /** Nombre de los recursos si no se indica otro (`resource-label`). */
    resource: string;
    /** Fila de los eventos sin recurso. */
    general: string;
    noResources: string;
    /** Eventos de un recurso en las fechas visibles. */
    schedule: string;
    repeat: string;
    repeatOptions: { none: string; day: string; week: string; month: string; year: string };
    repeatDays: string;
    repeatUntil: string;
    /** Resumen: «Cada 2 semanas: lun, mié, hasta el 24 dic». `days` y `until` pueden ir vacíos. */
    repeats: (every: 'day' | 'week' | 'month' | 'year', interval: number, days: string, until: string) => string;
    /** Aviso al editar un evento que se repite. */
    series: string;
    skipDate: (date: string) => string;
    yes: string;
    no: string;
    /** Eventos que no caben en un día del mes. */
    more: (count: number) => string;
    count: (count: number) => string;
    empty: string;
    newEvent: string;
    editEvent: string;
    eventTitle: string;
    allDay: string;
    when: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    endBeforeStart: string;
    location: string;
    description: string;
    color: string;
    colors: {
      primary: string;
      secondary: string;
      success: string;
      warning: string;
      danger: string;
      info: string;
      neutral: string;
    };
    save: string;
  };
  time: { open: string; clear: string };
  slider: { from: string; to: string };
  rating: { label: string; none: string; value: (value: string, max: number) => string };
  avatarGroup: { more: (count: number) => string };
  carousel: {
    label: string;
    previous: string;
    next: string;
    play: string;
    pause: string;
    goTo: (index: number) => string;
    position: (index: number, total: number) => string;
  };
  kanban: {
    add: string;
    empty: string;
    count: (count: number) => string;
    /** La columna pasa de su límite. */
    over: string;
    help: string;
    lifted: (card: string) => string;
    moved: (column: string, position: number, total: number) => string;
    dropped: (card: string) => string;
    cancelled: string;
  };
  tree: { label: string; empty: string };
  relationMap: {
    label: string;
    empty: string;
    emptyColumn: string;
    links: (incoming: number, outgoing: number) => string;
  };
  orgChart: {
    label: string;
    empty: string;
    expand: (name: string) => string;
    collapse: (name: string) => string;
    reports: (count: number) => string;
    zoom: string;
    zoomIn: string;
    zoomOut: string;
    reset: string;
    fit: string;
  };
  command: { label: string; placeholder: string };
  splitter: { label: string };
  paginator: {
    label: string;
    /** Conector del resumen «1–10 de 230». */
    of: string;
    rows: string;
    first: string;
    previous: string;
    next: string;
    last: string;
    page: (n: number) => string;
  };
  tabs: { close: string; scrollBack: string; scrollForward: string };
  stepper: {
    label: string;
    step: (n: number) => string;
    position: (index: number, total: number) => string;
    completed: string;
    error: string;
    optional: string;
  };
  chart: { label: string; series: (n: number) => string };
  sparkline: { trend: (from: string, to: string) => string };
}
```

### JvTableAction

```ts
interface JvTableAction<T extends JvTableRow = JvTableRow> {
  /** Identificador que llega en el evento `jv-row-action`. */
  id: string;
  /** Texto del botón; si es solo icono, se usa como tooltip y aria-label. */
  label: string;
  icon?: string;
  /** Solo icono (por defecto, true si hay icono). */
  iconOnly?: boolean;
  /** Pinta la acción en rojo. */
  danger?: boolean;
  disabled?: (row: T) => boolean;
  hidden?: (row: T) => boolean;
}
```

### JvTableAggregate

```ts
type JvTableAggregate = 'sum' | 'avg' | 'min' | 'max' | 'count';
```

### JvTableCellContent

```ts
type JvTableCellContent = unknown;
```

### JvTableColumn

```ts
interface JvTableColumn<T extends JvTableRow = JvTableRow> {
  /** Campo de la fila. Admite rutas con puntos: `cliente.nombre`. */
  key: string;
  label: string;
  type?: JvTableColumnType;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  /** Ancho CSS de la columna (p. ej. '120px' o '20%'). */
  width?: string;
  /** Si la búsqueda global mira esta columna (por defecto sí, salvo acciones). */
  searchable?: boolean;
  /** Icono antes del valor: nombre fijo o calculado por fila. */
  icon?: string | ((row: T) => string | undefined);
  /** Color CSS del icono: fijo o por fila (p. ej. 'var(--jv-success)'). */
  iconColor?: string | ((row: T) => string | undefined);
  /** Texto a mostrar a partir del valor (moneda, fechas…). También se usa al buscar. */
  format?: (value: unknown, row: T) => string;
  /** type 'badge': variante por valor o calculada. */
  badge?: Partial<Record<string, JvBadgeVariant>> | ((row: T) => JvBadgeVariant);
  /** type 'avatar': campo con la URL de la imagen (opcional). */
  avatarSrc?: string;
  /** type 'actions': botones de la fila. */
  actions?: JvTableAction<T>[];
  /** Valor usado para ordenar, si no es el propio campo. */
  sortValue?: (row: T) => unknown;
  /** Se queda a la vista al desplazar la tabla en horizontal. */
  pinned?: 'left' | 'right';
  /** `false`: no se puede ocultar desde el menú de columnas. */
  hideable?: boolean;
  /** Pie de la columna: un cálculo (usa `format`, con la fila vacía) o una función con las filas. */
  footer?: JvTableAggregate | ((rows: T[]) => JvTableCellContent);
  /** Valor para exportar a CSV, si no es el propio campo. */
  exportValue?: (row: T) => unknown;
  /** Control total de la celda. */
  render?: (row: T, index: number) => JvTableCellContent;
}
```

### JvTableColumnType

```ts
type JvTableColumnType = 'text' | 'number' | 'badge' | 'boolean' | 'avatar' | 'actions';
```

### JvTableFilters

```ts
type JvTableFilters = Record<string, JvTableFilterValue>;
```

### JvTableFilterValue

```ts
type JvTableFilterValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ReadonlyArray<string | number | boolean>
  | ((value: unknown, row: JvTableRow) => boolean);
```

### JvTableQueryDetail

```ts
interface JvTableQueryDetail {
  query: string;
  filters: JvTableFilters;
  sortKey: string;
  sortDir: JvSortDirection;
  page: number;
  pageSize: number;
}
```

### JvTableRow

```ts
type JvTableRow = Record<string, unknown>;
```

### JvThemeMode

```ts
type JvThemeMode = 'light' | 'dark' | 'system';
```

### JvToastOptions

```ts
interface JvToastOptions {
  title?: string;
  message: string;
  variant?: JvAlertVariant;
  duration?: number;
  position?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';
}
```

### JvTreeItem

```ts
interface JvTreeItem {
  /** Único en todo el árbol. */
  id: string;
  label: string;
  icon?: string;
  children?: JvTreeItem[];
  disabled?: boolean;
  /** Texto a la derecha, como una cantidad. */
  badge?: string | number;
  /** Tiene hijos que aún no se han cargado: se piden a `loadChildren` al desplegarlo. */
  lazy?: boolean;
  /** Lo que necesite tu aplicación. */
  data?: unknown;
}
```

### JvTreeSelectChangeDetail

```ts
interface JvTreeSelectChangeDetail {
  /** Elegido (con `multiple`, cadena vacía). */
  value: string;
  /** Elegidos: con `multiple`, los del último nivel marcados. */
  values: string[];
  /** Elemento elegido, sin `multiple`. */
  item?: JvTreeItem;
}
```

### JvUiConfigOptions

```ts
interface JvUiConfigOptions {
  /** Etiqueta BCP 47 ('es-ES', 'en', 'pt-BR'…) o 'auto'. Controla textos y formato de números. */
  locale?: string;
  /** Textos a sobrescribir sobre el catálogo del idioma. */
  strings?: DeepPartial<JvStrings>;
}
```
