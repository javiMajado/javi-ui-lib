/**
 * Entrada `jv-ui-kit/icons`: acceso a la colección completa de Lucide.
 *
 *   // Solo los que uses (el bundler descarta el resto):
 *   import { registerIcons, Coffee, Bell } from 'jv-ui-kit/icons';
 *   registerIcons({ Coffee, Bell });
 *
 *   // Todos de golpe (cómodo en prototipos o desde CDN, ~2.500 iconos):
 *   import { registerAllIcons } from 'jv-ui-kit/icons';
 *   registerAllIcons();
 */
import { icons } from 'lucide';
import { registerIcons } from './icon-registry.js';

// Los iconos de Lucide, para no tener que instalar `lucide` en cada proyecto.
export * from 'lucide';
export * from './icon-registry.js';
export { CORE_ICONS } from './core-icons.js';

export function registerAllIcons(): void {
  registerIcons(icons);
}
