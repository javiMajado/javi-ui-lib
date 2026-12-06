/**
 * Entrada `@javimajado1/jv-ui/icons`: acceso a la colección completa de Lucide.
 *
 *   // Solo los que uses (el bundler descarta el resto):
 *   import { registerIcons } from '@javimajado1/jv-ui';
 *   import { Coffee, Bell } from 'lucide';
 *   registerIcons({ Coffee, Bell });
 *
 *   // Todos de golpe (cómodo en prototipos o desde CDN, ~2.500 iconos):
 *   import { registerAllIcons } from '@javimajado1/jv-ui/icons';
 *   registerAllIcons();
 */
import { icons } from 'lucide';
import { registerIcons } from './icon-registry.js';

export * from './icon-registry.js';
export { CORE_ICONS } from './core-icons.js';

export function registerAllIcons(): void {
  registerIcons(icons);
}
