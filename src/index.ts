/**
 * jv-ui-kit: componentes web `jv-*`.
 *
 * Agentes de IA: antes de montar interfaz, leed `node_modules/jv-ui-kit/agents/GUIA.md` (reglas y
 * recetas) y buscad cada componente en `node_modules/jv-ui-kit/agents/API.md`.
 */

// Estilos / Tema
export * from './utils/theme.js';
export * from './utils/events.js';
export * from './i18n/index.js';
export * from './icons/icon-registry.js';
export { CORE_ICONS } from './icons/core-icons.js';

// Fundamentos
export * from './components/icon/jv-icon.js';
export * from './components/button/jv-button.js';
export * from './components/split-button/jv-split-button.js';
export * from './components/badge/jv-badge.js';
export * from './components/avatar/jv-avatar.js';
export * from './components/avatar/jv-avatar-group.js';
export * from './components/spinner/jv-spinner.js';
export * from './components/divider/jv-divider.js';
export * from './components/sparkline/jv-sparkline.js';
export * from './components/skeleton/jv-skeleton.js';

// Formularios
export * from './components/input/jv-input.js';
export * from './components/textarea/jv-textarea.js';
export * from './components/select/jv-select.js';
export * from './components/context-switcher/jv-context-switcher.js';
export * from './components/checkbox/jv-checkbox.js';
export * from './components/switch/jv-switch.js';
export * from './components/radio/jv-radio.js';
export * from './components/checkbox-group/jv-checkbox-group.js';
export * from './components/number-input/jv-number-input.js';
export * from './components/autocomplete/jv-autocomplete.js';
export * from './components/calendar/jv-calendar.js';
export * from './components/date-picker/jv-date-picker.js';
export * from './components/time-picker/jv-time-picker.js';
export * from './components/slider/jv-slider.js';
export * from './components/rating/jv-rating.js';
export * from './components/file-upload/jv-file-upload.js';
export * from './components/segmented/jv-segmented.js';
export * from './components/listbox/jv-listbox.js';
export * from './components/otp-input/jv-otp-input.js';
export * from './components/tree-select/jv-tree-select.js';
export * from './components/color-picker/jv-color-picker.js';

// Layout y Superficies
export * from './components/card/jv-card.js';
export * from './components/carousel/jv-carousel.js';
export * from './components/panel/jv-panel.js';
export * from './components/stat/jv-stat.js';
export * from './components/descriptions/jv-descriptions.js';
export * from './components/modal/jv-modal.js';
export * from './components/modal/confirm.js';
export * from './components/drawer/jv-drawer.js';
export * from './components/tabs/jv-tabs.js';
export * from './components/accordion/jv-accordion.js';
export * from './components/stepper/jv-step.js';
export * from './components/stepper/jv-stepper.js';

export * from './components/splitter/jv-splitter.js';
export * from './components/toolbar/jv-toolbar.js';

// Feedback y Navegación
export * from './components/nav/jv-nav-item.js';
export * from './components/nav/jv-sidebar.js';
export * from './components/nav/jv-topbar.js';
export * from './components/nav/jv-app-shell.js';
export * from './components/page/jv-page.js';
export * from './components/page/jv-form-section.js';
export * from './components/page/jv-grid.js';
export * from './components/page/jv-stack.js';
export * from './components/page/jv-action-bar.js';
export * from './components/breadcrumb/jv-breadcrumb.js';
export * from './components/alert/jv-alert.js';
export * from './components/empty/jv-empty.js';
export * from './components/progress/jv-progress.js';
export * from './components/timeline/jv-timeline.js';
export * from './components/tooltip/jv-tooltip.js';
export * from './components/popover/jv-popover.js';
export * from './components/dropdown/jv-dropdown.js';
export * from './components/dropdown/jv-context-menu.js';
export * from './components/table/jv-table.js';
export * from './components/table/table-pipeline.js';
export { toCsv, type JvCsvOptions } from './components/table/table-export.js';
export * from './components/paginator/jv-paginator.js';
export * from './components/scheduler/jv-scheduler.js';
export * from './components/kanban/jv-kanban.js';
export * from './components/tree/jv-tree.js';
export * from './components/org-chart/jv-org-chart.js';
export * from './components/relation-map/jv-relation-map.js';
export * from './components/command/jv-command.js';
