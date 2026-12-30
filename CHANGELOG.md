# Changelog

Todos los cambios relevantes de `jv-ui-kit`. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [1.6.0] — 2026-12-30

### Añadido
- **`jv-context-switcher`**: selector del contexto de trabajo (marca, cliente, sede) para la cabecera de `jv-sidebar`. Muestra el actual con su logotipo y abre un panel con buscador (sin distinguir acentos), recientes, favoritos con estrella y el resto en orden alfabético. Se maneja con el teclado, se abre desde cualquier sitio con un atajo (`hotkey`), recuerda recientes y favoritos con `storage-key` y tiene modo `compact` para la barra contraída, con un tooltip que dice qué marca es (nombre y descripción) para no confundir logotipos o iniciales parecidos. `jv-change` es cancelable, para preguntar si hay cambios sin guardar.

## [1.5.0] — 2026-12-30

### Cambiado
- **`jv-sidebar`** contraída: un apartado con submenú abre sus páginas en un menú flotante junto al icono, en lugar de expandir la barra entera. Se cierra al elegir una página, con Escape, al pulsar fuera o al salir con Tab, y se recorre con las flechas.
- **`jv-sidebar`**: `value` puede ser la URL completa. Si ninguna entrada coincide exacta, se marca la que es el comienzo de la ruta por tramos enteros: `/admin/usuarios/listado` marca `/admin/usuarios` (y no `/admin/usuarios-baja`). Así funciona con las secciones de `jv-page` como rutas.

## [1.4.1] — 2026-12-30

### Cambiado
- **Guía para agentes de IA** (`agents/GUIA.md`): nueva receta «Dashboard» que explica cómo se monta cualquier panel de administración (estructura de app una vez, una `jv-page` por ruta y las tres plantillas), y la tabla de qué componente usar la recoge. Las migas de pan van en cada `jv-page`, no en la barra superior.
- **`npx jv-ui-kit init`**: el bloque que añade a `AGENTS.md` y `CLAUDE.md` remite a la receta «Dashboard» para las pantallas nuevas.
- **README**: nueva sección «Dashboards» con la estructura de página y cómo pedírsela a un agente.

## [1.4.0] — 2026-12-23

### Añadido
- **Estructura de página**, para que todas las pantallas tengan el mismo formato:
  - **`jv-page`**: cabecera común con migas de pan (`breadcrumb`) o «Volver» (`back-href`), título y descripción. Con varios **`jv-page-section`** dentro, cada uno sale como pestaña bajo la cabecera (con icono y contador), y la barra se queda arriba al desplazar. Pensado para que cada sección sea una ruta: `jv-section-change` es cancelable y `value` dice cuál se ve.
  - **`jv-form-section`**: bloque de ajustes con título y explicación a la izquierda y los campos a la derecha; en pantallas estrechas se apilan.
  - **`jv-grid`**: rejilla de columnas que se ajustan al ancho (`min`), con `data-span` para que un hijo ocupe más.
  - **`jv-stack`**: bloques uno debajo de otro con la separación estándar de página.
  - **`jv-action-bar`**: pie de formulario con Guardar y Cancelar que queda pegado abajo mientras se desplaza.
- **Documentación**: nueva página «Plantillas de página» con las tres plantillas (panel de resumen, listado con filtros, formulario de ajustes) funcionando y su código de Angular, rutas incluidas.
- **`jv-card`**: slot `actions` para los botones de acción de abajo, que se colocan solos en fila; `actions-align` los pone a la derecha (por defecto), a la izquierda, repartidos o a todo el ancho. En la cabecera, `header-image` pone una imagen pequeña (un logo, una foto) junto al título, en lugar del icono, e `icon-position="end"` pasa el icono o la imagen a la derecha del título.

### Cambiado
- **`jv-tree`** y **`jv-tree-select`**: pulsar una carpeta también la despliega o la pliega, no solo su flecha. En `jv-tree-select` sin `multiple`, la carpeta queda elegida y el menú sigue abierto para poder bajar más; al elegir algo sin hijos se cierra. Con casillas, pulsar el nombre de un elemento sin hijos lo marca.

## [1.3.0] — 2026-12-19

### Añadido
- **`jv-org-chart`**: organigrama genérico con líneas entre niveles, de arriba abajo o de izquierda a derecha (`orientation="horizontal"`), para cualquier jerarquía: personas, departamentos, sedes, plataformas, servicios… Cada nodo es una tarjeta con nombre, subtítulo, descripción, badge, franja de color y, opcionalmente, foto, iniciales (`avatars`) o icono. `renderNode` permite poner contenido propio en cada tarjeta. Plegado por ramas (`collapsible`, `depth`), último nivel en columna (`stack-leaves`), zoom con ajuste al ancho, selección y navegación con teclado.
- **`jv-relation-map`**: mapa de relaciones n-n entre columnas (por ejemplo sedes → plataformas → servicios), para cuando un elemento depende de varios y no solo de uno. Las columnas se definen con su título, cada elemento dice en cuál va y las relaciones pueden saltarse columnas, llevar texto, color o ir discontinuas. Ordena cada columna para que se crucen menos líneas (`ordering`), resalta los caminos de un elemento al pasar por encima o elegirlo, `isolate` oculta lo que no tiene que ver y avisa con `jv-select` (con lo relacionado por delante y por detrás) y `jv-link-click`. Usa las mismas tarjetas que `jv-org-chart`.

## [1.2.0] — 2026-12-19

### Añadido
- **`jv-tree-select`**: selector cuyas opciones forman un árbol (departamentos, categorías, ubicaciones). Un elemento o varios con casillas (`multiple`), buscador, `leaf-only` para elegir solo hojas y `show-path` para mostrar el camino. Usa los mismos elementos que `jv-tree`, carga perezosa incluida.
- **`jv-color-picker`**: selector de color con zona de saturación y brillo, barra de tono, colores predefinidos (`swatches`) y cuentagotas donde el navegador lo admite. El valor es siempre `#rrggbb`.

## [1.1.0] — 2026-12-19

### Añadido
- **`jv-segmented`**: botones segmentados para cambiar de vista o filtrar con pocas opciones. Una opción o varias (`multiple`), con iconos o solo iconos.
- **`jv-listbox`**: lista de opciones siempre visible, con buscador, grupos y casillas. Para asignar permisos o roles.
- **`jv-otp-input`**: código de verificación con una casilla por carácter. Reparte el código pegado, admite el autorrelleno del SMS y avisa con `jv-complete`.
- **`jv-split-button`**: botón con una acción principal y una flecha con las alternativas.
- **`jv-context-menu`**: menú con el botón derecho sobre cualquier contenido. `jv-table` emite `jv-row-contextmenu` con la fila pulsada.
- **`jv-toolbar`**: barra de buscador, filtros y acciones encima de un listado.
- `jv-dropdown`: submenús (`children`), iconos y atajos en las opciones, y `disabled`.
- `jv-input type="password"`: `revealable` para ver lo escrito y `strength` para mostrar lo segura que es. La función `passwordStrength()` da el mismo nivel.
- `jv-button` expone su botón interno como `::part(button)`.
- Los nuevos controles de formulario funcionan con la directiva de Angular para `formControlName` y `ngModel`.

### Corregido
- En la guía de instalación, la directiva de Angular no incluía `jv-time-picker`, `jv-slider` ni `jv-rating`.

## [1.0.0] — 2026-12-17

Primera versión estable. Desde aquí, las props, los eventos, los slots, los métodos y las variables `--jv-*` documentados solo cambian de forma incompatible en una versión mayor. Para pasar de la 0.10 no hay que tocar nada.

### Añadido
- La web tiene una página **Tema** para elegir colores y bordes, verlos aplicados y copiar el CSS.

### Cambiado
- Basta con cambiar `--jv-primary`: los tonos `-hover`, `-active`, `-soft` y el borde de enfoque se calculan a partir de él. Igual con `--jv-secondary`; en `--jv-accent`, el tono `-soft`. Con los colores por defecto apenas cambian.
- En la web, los ejemplos de `jv-scheduler` (reuniones, horarios de servicios y vacaciones) están en una sola página.

### Corregido
- `jv-scheduler`: en el cronograma de la semana, el nombre quedaba desplazado respecto a su hora.
- Las etiquetas y cifras del color secundario se leen mejor en modo oscuro. Usan `--jv-secondary-text`, que sale de `--jv-secondary`.
- La guía decía que los colores cambiados en `:root` se adaptaban solos al modo oscuro. Ahora explica cómo dar su valor oscuro.

## [0.10.0] — 2026-12-17

### Añadido
- **`jv-scheduler` sirve para cualquier calendario**, no solo reuniones:
  - Vistas `timeline-day`, `timeline-week` y `timeline-month`, con una fila por servicio, persona o sala (`resources`). Al pulsar una fila se ve su configuración.
  - `types`: clases de evento con color e icono, y una leyenda que las filtra.
  - `repeat`: eventos que se repiten cada día, semana, mes o año.
  - `fields`: campos propios en el formulario.
  - Los eventos de todo el día se alargan arrastrando su borde.
- **`jv-carousel`**: imágenes, tarjetas u otro contenido en fila, para dedo, ratón y teclado.
- **`jv-card`**: `image`, `image-alt`, `image-ratio` e `image-position`. El slot `media` sigue igual.
- **`jv-kanban`**: `image` en las tarjetas.

### Corregido
- `jv-scheduler`: en la semana, un evento de todo el día con un nombre largo descuadraba la cabecera respecto a las horas.

## [0.9.0] — 2026-12-17

### Añadido
- **`jv-time-picker`**: campo de hora, escrita a mano o elegida en una lista. El formulario de `jv-scheduler` ya lo usa.
- **`jv-slider`**: un número o un intervalo (`range`), con formato de importe y porcentaje.
- **`jv-rating`**: valoración con estrellas, también de solo lectura con decimales.
- **`jv-popover`**: panel flotante con cualquier contenido.
- **`jv-descriptions`**: ficha de datos con etiqueta y valor.
- **`jv-timeline`**: historial de actividad, con fechas relativas que se actualizan solas.
- **`jv-kanban`**: tablero de columnas con tarjetas que se mueven con ratón, dedo o teclado.
- **`jv-tree`**: árbol con selección, casillas, filtro y carga bajo demanda.
- **`jv-command`**: buscador de pantallas y acciones con Ctrl+K.
- **`jv-avatar-group`**: avatares superpuestos con «+N».
- `jv-ui-kit/angular` admite los campos nuevos. Si ya copiaste la directiva de formularios, añade sus etiquetas al `selector`.

## [0.8.0] — 2026-12-17

### Añadido
- **`jv-scheduler`**: calendario de reuniones y eventos con vistas de mes, semana, semana laborable, día y agenda, en tres tamaños. Con `editable`, los eventos se crean, cambian y eliminan desde un formulario, y se mueven y alargan con el ratón.
- Los iconos `clock`, `map-pin` y `plus` ya vienen registrados.
- **[Web con todos los componentes](https://javimajado.github.io/javi-ui-lib/)**, con ejemplos que se pueden modificar.

## [0.7.0] — 2026-12-16

### Añadido
- Los iconos de Lucide se importan de `jv-ui-kit/icons`: ya no hay que instalar `lucide` en cada proyecto. Importarlos de `lucide` sigue funcionando.

## [0.6.0] — 2026-12-16

### Añadido
- **Guía para agentes de IA** en `agents/`: reglas, recetas e inspección (`GUIA.md`) y referencia de la API generada desde el código (`API.md`). `npx jv-ui-kit init` prepara tu proyecto para que el agente la encuentre.
- **`jv-app-shell`**, **`jv-sidebar`** (con `jv-nav-item` y `jv-nav-group`) y **`jv-topbar`**: estructura de la aplicación con barra lateral contraíble, apartados desplegables y menú en pantallas pequeñas. `jv-navigate` se puede cancelar para usar el router.
- **`jv-breadcrumb`**: ruta de navegación, con agrupación de los elementos del medio (`max`).
- **`jv-splitter`**: dos paneles con divisor, para ratón y teclado.
- **`jv-table`**: menú para ocultar columnas (`columns-menu`), columnas fijas (`pinned`) y de ancho ajustable (`resizable`), filas desplegables (`rowDetail`), totales al pie (`footer`), exportación a CSV (`exportCsv()`) y filas accesibles con teclado (`clickable-rows`).
- **`jv-date-picker`** y **`jv-calendar`**: fecha o rango (`range`), escritos en el formato del idioma o elegidos en el calendario, con `min`, `max`, `isDateDisabled`, accesos rápidos (`presets`) y teclado completo.
- **`jv-number-input`**: números, importes y porcentajes con formato, botones, límites y paso.
- **`jv-autocomplete`**: texto libre con sugerencias, locales o del servidor (`remote` y `jv-search`).
- **`jv-checkbox-group`**: varias casillas como un solo campo, con `min` y `max`.
- **`jv-file-upload`**: elegir o arrastrar archivos, con límites de tipo, tamaño y cantidad, vista previa, progreso y errores por archivo.
- **`jv-progress`**: barra de progreso, también sin valor conocido.
- **`jv-select` renovado**: selección múltiple con etiquetas (`multiple`, `values`, `max-chips`), buscador (`searchable`), opciones en servidor (`remote`, `loading` y evento `jv-search`), grupos, iconos y descripciones, `clearable`, `size` y `<optgroup>`.
- **`jv-panel`**: sección con icono, acciones en la cabecera y contenido plegable.
- **`jv-stat`**: indicador con cifra formateada, variación y mini gráfico.
- **`jv-empty`** (estado vacío) y **`jv-skeleton`** (carga).
- **`jv-card`**: enlace (`href`), selección (`selectable`), imagen (slot `media`), `icon`, `loading`, `disabled` y variantes `outline` y `plain`.
- `jv-ui-kit/angular`: `writeJvControlValue()`, para que la directiva de formularios admita `<jv-select multiple>` y los campos nuevos (ver la guía).
- **Validación real de formularios**: `required` funciona en todos los controles (también `jv-checkbox`, `jv-switch` y `jv-radio-group`), con mensajes traducibles (`form` en el catálogo de idiomas). El error aparece bajo el campo al enviar o al salir de él tras modificarlo. Todos los controles tienen `checkValidity()`, `reportValidity()`, `setCustomValidity()`, `validity` y `form`.
- `jv-input`: `minlength`, `maxlength`, `pattern`, `min`, `max`, `step` y `autocomplete`. `jv-textarea`: `minlength` y `maxlength`.
- `hint` en `jv-checkbox`, `jv-switch` y `jv-radio-group`, y `error` en `jv-switch`.
- `jv-select`: Inicio, Fin y búsqueda al teclear.
- `jv-dropdown`: manejo completo con teclado (flechas, Inicio, Fin, letras, Escape).
- `jv-button`: `aria-label`, `aria-haspopup` y `aria-expanded` llegan al botón real (botones de solo icono).

### Cambiado
- **Revisa tus formularios**: un `<form>` con campos `required` vacíos ya no se envía (antes se enviaba igual). Para mantener el comportamiento anterior, añade `novalidate` al `<form>`; Angular ya lo hace por defecto.
- `jv-select` y `jv-radio-group` ya no emiten `jv-change` al volver a elegir la opción que ya estaba elegida.
- `jv-card interactive` se puede enfocar y pulsar con teclado, y emite `jv-card-click`. El clic nativo sigue funcionando.
- Con varias capas abiertas (un modal sobre un panel lateral), Escape cierra solo la de arriba.

### Corregido
- `jv-icon`: ya se encuentran por el nombre de su web los iconos de ordenar de Lucide (`arrow-down-a-z`, `arrow-up-0-1`…).
- Modo oscuro: los textos e iconos en color primario (badges, avatares, pestañas, opción elegida…) tienen contraste suficiente. Usan la variable nueva `--jv-primary-text`, que se calcula a partir de `--jv-primary`.
- Los menús de `jv-select` y `jv-dropdown` ya no se cortan dentro de tarjetas, modales o contenedores con scroll, y se abren hacia arriba si no caben debajo.
- `form.reset()`, `<fieldset disabled>` y el envío con Enter funcionan con los controles `jv-*`.
- El valor se envía también cuando `name` se asigna como propiedad (Angular, React 19).
- Un componente que emite `jv-toggle` dentro de `jv-accordion` ya no cierra sus secciones.
- `jv-drawer` atrapa el foco, lo devuelve al cerrar y bloquea el scroll de la página.
- `jv-modal`: Tab ya no se salta `jv-checkbox`, `jv-switch`, `jv-radio`, `jv-textarea` ni otros componentes del contenido.
- `jv-radio-group`: las flechas cambian de opción y, al reactivar un grupo deshabilitado, sus opciones vuelven a funcionar.
- `close-on-backdrop="false"`, `close-on-escape="false"`, `striped="false"`, `hoverable="false"` y `open="false"` (alerta) se respetan desde HTML.
- La etiqueta, la ayuda y el error de cada campo quedan enlazados para lectores de pantalla.
- `title` en tarjetas, modales, paneles, alertas y acordeones ya no muestra el tooltip del navegador.

## [0.5.0] — 2026-12-06

### Añadido
- **Pestañas renovadas** (`jv-tabs`): navegación con flechas, Inicio y Fin y foco itinerante (patrón WAI-ARIA); activación `auto` o `manual`; variantes `segmented`, `underline` y `pills`; orientación vertical; `full-width`; pestañas cerrables (`closable`, tecla Supr y evento cancelable `jv-tab-close`); flechas de desplazamiento cuando no caben; carga diferida de paneles con `lazy` + `<template>` y evento `jv-tab-show`; método `select()`.

### Cambiado
- `jv-tabs`: los roles ARIA pasan de los botones internos a `<jv-tab>` y `<jv-tab-panel>`, que ahora se enlazan con `aria-controls` / `aria-labelledby`. Ya no hace falta `slot="tab"` en las pestañas (sigue funcionando). `jv-change` incluye `previousValue`.

## [0.4.0] — 2026-12-06

### Añadido
- **Idiomas**: `configureJvUi({ locale, strings })` con catálogos de español (por defecto) e inglés, `locale: 'auto'`, `registerJvLocale()` para añadir idiomas y cambio en vivo de los componentes montados. El locale también controla el formato de números, fechas y el orden alfabético de la tabla, el paginador, los gráficos y la sparkline.

- **Integración continua**: tests, tipos y build en cada push (Node 22 y 24) y publicación automática en npm al subir una etiqueta `v*`, con trusted publishing, provenance y release en GitHub con las notas del CHANGELOG.

### Cambiado
- Los valores por defecto de `cancel-text` (modal), `empty-text` y `search-placeholder` (tabla), `label` (dropdown, spinner), `placeholder` (select) y `locale` (tabla, gráfico) pasan a ser vacíos y se toman del idioma configurado. Si los indicas, siguen teniendo prioridad.

## [0.3.1] — 2026-12-06

### Añadido
- README renovado para npm (vista previa, guía rápida, ejemplos por framework) y este CHANGELOG, incluido en el paquete.

### Corregido
- `jv-paginator`: con `page-size-options` vacío ya no muestra el selector de filas.
- `jv-chart`: la leyenda y el tooltip respetan el orden de los datasets en gráficos mixtos.
- `jv-table`: los nombres de las celdas con avatar ya no se parten en dos líneas.

## [0.3.0] — 2026-12-06

Primera versión publicada como **`jv-ui-kit`** (antes `@javimajado1/jv-ui`). Para migrar, cambia los imports; las etiquetas `jv-*` y la API no cambian.

### Añadido
- **Fuentes autoalojadas** en `jv-ui-kit/fonts.css`: Inter y JetBrains Mono variables (woff2, juegos latin y latin-ext, `font-display: swap`), sin peticiones a Google Fonts.

### Cambiado
- Nombre del paquete: `@javimajado1/jv-ui` → `jv-ui-kit`.
- Ejemplos de uso sin bundler con jsDelivr `/+esm`, que resuelve `lit` y `lucide` automáticamente.

## [0.2.0] — 2026-12-06

### Añadido
- **Iconos**: `<jv-icon>` y registro global sobre Lucide (más de 2.500 iconos, ISC), con `registerIcons()`, `registerAllIcons()` (`jv-ui-kit/icons`) y `addIconResolver()` para otros sets.
- **Stepper**: `<jv-stepper>` y `<jv-step>` con modo lineal, estados (completado, error, deshabilitado, opcional), orientación vertical, teclado y evento `jv-step-change` cancelable.
- **Tabla v2**: búsqueda global sin acentos, filtros por columna, paginación, selección simple o múltiple con acciones en bloque, celdas con icono, badge, avatar, booleano y botones de acción, esqueletos de carga, estado vacío, cabecera fija y modo `lazy` para datos en servidor.
- **`<jv-paginator>`** independiente.
- **Modales de confirmación**: botones Confirmar/Cancelar integrados, variante `danger`, confirmación asíncrona con carga y la función `jvConfirm()` que devuelve una promesa.
- **Gráficos**: `<jv-chart>` sobre Chart.js en `jv-ui-kit/charts` (dependencia opcional), con paleta `--jv-chart-1…8`, modo oscuro automático y formatos de número, moneda y porcentaje; `<jv-sparkline>` en SVG sin dependencias.
- Tests con Vitest (79).

### Cambiado
- Todos los glifos de texto (✕ ✓ ▾ ⇅) son ahora iconos SVG.
- `<jv-tooltip>` reescrito: capa superior (Popover API), cambio de lado si no cabe, cierre con Escape, contenido rico y retardo configurable.
- `<jv-modal>` atrapa el foco, lo devuelve al cerrar y bloquea el scroll de la página.
- Requiere Node.js 22.12 o superior para desarrollar.

### Corregido
- `jv-card`: el slot `header-actions` ya no se encoge con títulos largos.
- `jv-button`, `jv-input` y `jv-select` reciben el foco al llamar a `.focus()` (`delegatesFocus`).
- Tipos `.d.ts` válidos con `moduleResolution: node16/nodenext`.

## [0.1.0] — 2026-12-06

- Primera versión: 20 componentes (botones, formularios, tarjetas, modal, drawer, pestañas, acordeón, alertas y toasts, tooltip, dropdown, tabla), design tokens con modo claro y oscuro y helpers para Angular.

[1.6.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v1.6.0
[1.5.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v1.5.0
[1.4.1]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v1.4.1
[1.4.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v1.4.0
[1.3.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v1.3.0
[1.2.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v1.2.0
[1.1.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v1.1.0
[1.0.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v1.0.0
[0.10.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.10.0
[0.9.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.9.0
[0.8.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.8.0
[0.7.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.7.0
[0.6.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.6.0
[0.5.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.5.0
[0.4.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.4.0
[0.3.1]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.3.1
[0.3.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.3.0
[0.2.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.2.0
[0.1.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.1.0
