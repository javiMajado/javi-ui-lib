# Changelog

Todos los cambios relevantes de `jv-ui-kit`. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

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

[0.5.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.5.0
[0.4.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.4.0
[0.3.1]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.3.1
[0.3.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.3.0
[0.2.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.2.0
[0.1.0]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v0.1.0
