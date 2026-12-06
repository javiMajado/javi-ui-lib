import '../styles/tokens.css';
import '../index.js';
import { jvToast, toggleTheme } from '../index.js';
import type { JvDropdown } from '../components/dropdown/jv-dropdown.js';
import type { JvTable } from '../components/table/jv-table.js';
import type { JvModal } from '../components/modal/jv-modal.js';
import type { JvDrawer } from '../components/drawer/jv-drawer.js';

const root = document.documentElement;

// Toggle Light / Dark theme
const btnTheme = document.getElementById('btn-theme');
btnTheme?.addEventListener('jv-click', () => {
  const next = toggleTheme();
  if (btnTheme) {
    btnTheme.textContent = next === 'dark' ? '☀️ Modo Claro' : '🌙 Modo Oscuro';
  }
});

// Live token customizers
const pickPrimary = document.getElementById('pick-primary') as HTMLInputElement | null;
const pickSecondary = document.getElementById('pick-secondary') as HTMLInputElement | null;
const pickAccent = document.getElementById('pick-accent') as HTMLInputElement | null;

pickPrimary?.addEventListener('input', (e) => {
  const val = (e.target as HTMLInputElement).value;
  root.style.setProperty('--jv-primary', val);
  root.style.setProperty('--jv-primary-hover', val);
});

pickSecondary?.addEventListener('input', (e) => {
  const val = (e.target as HTMLInputElement).value;
  root.style.setProperty('--jv-secondary', val);
  root.style.setProperty('--jv-secondary-hover', val);
});

pickAccent?.addEventListener('input', (e) => {
  const val = (e.target as HTMLInputElement).value;
  root.style.setProperty('--jv-accent', val);
});

document.getElementById('btn-radius-compact')?.addEventListener('jv-click', () => {
  root.style.setProperty('--jv-radius-sm', '4px');
  root.style.setProperty('--jv-radius-md', '4px');
  root.style.setProperty('--jv-radius-lg', '6px');
});

document.getElementById('btn-radius-standard')?.addEventListener('jv-click', () => {
  root.style.setProperty('--jv-radius-sm', '6px');
  root.style.setProperty('--jv-radius-md', '8px');
  root.style.setProperty('--jv-radius-lg', '12px');
});

document.getElementById('btn-reset-tokens')?.addEventListener('jv-click', () => {
  [
    '--jv-primary',
    '--jv-primary-hover',
    '--jv-secondary',
    '--jv-secondary-hover',
    '--jv-accent',
    '--jv-radius-sm',
    '--jv-radius-md',
    '--jv-radius-lg',
  ].forEach((prop) => root.style.removeProperty(prop));

  if (pickPrimary) pickPrimary.value = '#4338ca';
  if (pickSecondary) pickSecondary.value = '#0f766e';
  if (pickAccent) pickAccent.value = '#2563eb';
});

// Badge remove demo
document.getElementById('demo-badge')?.addEventListener('jv-remove', (e) => {
  (e.currentTarget as HTMLElement).remove();
});

// Modal & Drawer
const modal = document.getElementById('demo-modal') as JvModal | null;
const drawer = document.getElementById('demo-drawer') as JvDrawer | null;

document.getElementById('btn-open-modal')?.addEventListener('jv-click', () => {
  if (modal) modal.open = true;
});
document.getElementById('btn-close-modal')?.addEventListener('jv-click', () => {
  modal?.close('button');
});
document.getElementById('btn-confirm-modal')?.addEventListener('jv-click', () => {
  modal?.close('button');
  jvToast({ title: 'Confirmado', message: 'Operación ejecutada correctamente.', variant: 'success' });
});

document.getElementById('btn-open-drawer')?.addEventListener('jv-click', () => {
  if (drawer) drawer.open = true;
});
document.getElementById('btn-close-drawer')?.addEventListener('jv-click', () => {
  drawer?.close('button');
});

// Toast demo
document.getElementById('btn-toast')?.addEventListener('jv-click', () => {
  jvToast({
    title: 'Notificación del sistema',
    message: 'Cambios sincronizados correctamente.',
    variant: 'info',
  });
});

// Dropdown items
const dropdown = document.getElementById('demo-dropdown') as JvDropdown | null;
if (dropdown) {
  dropdown.items = [
    { label: 'Editar registro', value: 'edit' },
    { label: 'Duplicar', value: 'duplicate' },
    { label: '', value: 'div', divider: true },
    { label: 'Eliminar', value: 'delete', danger: true },
  ];
  dropdown.addEventListener('jv-select', (e) => {
    const detail = (e as CustomEvent<{ value: string }>).detail;
    jvToast({ title: 'Acción seleccionada', message: `Opción: ${detail.value}`, variant: 'info' });
  });
}

// Table demo
const table = document.getElementById('demo-table') as JvTable | null;
if (table) {
  table.columns = [
    { key: 'componente', label: 'Componente', sortable: true },
    { key: 'bloque', label: 'Bloque', sortable: true },
    { key: 'estado', label: 'Estado', sortable: true, align: 'center' },
  ];
  table.data = [
    { componente: '<jv-button>', bloque: 'Fundamentos', estado: 'Disponible' },
    { componente: '<jv-input>', bloque: 'Formularios', estado: 'Disponible' },
    { componente: '<jv-modal>', bloque: 'Layout', estado: 'Disponible' },
    { componente: '<jv-table>', bloque: 'Navegación', estado: 'Disponible' },
  ];
}
