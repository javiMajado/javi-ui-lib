/**
 * Menú lateral de la web de ejemplos. Es la única fuente del orden y de la
 * agrupación: una ficha nueva aparece en el menú cuando se añade su `id` aquí
 * (menu.test.ts avisa si alguna se queda fuera o está repetida).
 */

export interface DocsLink {
  id: string;
  title: string;
}

/** Dashboards completos: abren la página de plantillas con esa sección delante. */
export interface DocsExample extends DocsLink {
  section: 'resumen' | 'listado' | 'ajustes';
}

export interface DocsGroup {
  title: string;
  ids: string[];
}

export const DOC_LINKS: DocsLink[] = [
  { id: 'install', title: 'Guía de instalación' },
  { id: 'theme', title: 'Tema' },
  { id: 'tokens', title: 'Design Tokens' },
];

export const EXAMPLES: DocsExample[] = [
  { id: 'example-resumen', title: 'Panel de resumen', section: 'resumen' },
  { id: 'example-listado', title: 'Listado con filtros', section: 'listado' },
  { id: 'example-ajustes', title: 'Formulario de ajustes', section: 'ajustes' },
];

export const COMPONENT_GROUPS: DocsGroup[] = [
  {
    title: 'Componentes base',
    ids: ['button', 'split-button', 'icon', 'badge', 'avatar', 'avatar-group', 'spinner', 'divider'],
  },
  {
    title: 'Formularios',
    ids: [
      'input',
      'textarea',
      'select',
      'autocomplete',
      'checkbox',
      'checkbox-group',
      'radio',
      'switch',
      'segmented',
      'listbox',
      'number-input',
      'slider',
      'rating',
      'date-picker',
      'time-picker',
      'tree-select',
      'color-picker',
      'otp-input',
      'file-upload',
    ],
  },
  {
    title: 'Estructura de página',
    ids: ['app-shell', 'context-switcher', 'page', 'form-section', 'grid', 'action-bar', 'toolbar', 'breadcrumb', 'stepper', 'splitter'],
  },
  {
    title: 'Paneles y superficies',
    ids: ['card', 'panel', 'stat', 'descriptions', 'tabs', 'accordion', 'carousel', 'modal', 'drawer'],
  },
  {
    title: 'Datos y gráficos',
    ids: ['table', 'paginator', 'chart', 'sparkline', 'tree', 'org-chart', 'relation-map', 'kanban', 'scheduler', 'timeline'],
  },
  {
    title: 'Avisos y estados',
    ids: ['alert', 'progress', 'empty', 'skeleton'],
  },
  {
    title: 'Miscelánea',
    ids: ['dropdown', 'context-menu', 'popover', 'tooltip', 'command', 'i18n'],
  },
];

/** Nombre del grupo de una página, para la miga de pan y el buscador. */
export function groupOf(id: string): string {
  if (DOC_LINKS.some((l) => l.id === id)) return 'Documentación';
  if (EXAMPLES.some((e) => e.id === id)) return 'Dashboards';
  return COMPONENT_GROUPS.find((g) => g.ids.includes(id))?.title ?? '';
}
