import '../../styles/tokens.css';
import '../../styles/fonts.css';
import '../../index.js';
import { registerAllIcons } from '../../icons/index.js';
import { DEMOS } from './demos.js';
import { Player } from './player.js';
import './frame.css';

registerAllIcons();

// Esto es un vídeo: nada de aquí dentro puede llevarse el foco de la página.
HTMLElement.prototype.focus = function () {};
SVGElement.prototype.focus = function () {};

/** Mismo modo claro/oscuro y mismo tema que la página que lo contiene. */
function syncTheme() {
  const host = window.parent?.document;
  if (!host || host === document) return;
  document.documentElement.setAttribute('data-theme', host.documentElement.getAttribute('data-theme') ?? 'light');
  const css = host.getElementById('docs-theme')?.textContent ?? '';
  let style = document.getElementById('docs-theme');
  if (!style) {
    style = document.createElement('style');
    style.id = 'docs-theme';
    document.head.append(style);
  }
  style.textContent = css;
}

try {
  syncTheme();
  new MutationObserver(syncTheme).observe(window.parent.document.documentElement, { attributes: true });
  window.parent.addEventListener('docs-theme', syncTheme);
} catch {
  // Abierto suelto: se queda con el tema por defecto.
}

const id = new URLSearchParams(location.search).get('demo') ?? '';
const demo = DEMOS[id];
const stage = document.getElementById('stage')!;
if (demo) {
  (window as Window & { jvPlayer?: Player }).jvPlayer = new Player(stage, demo);
} else {
  stage.textContent = `No hay demo "${id}".`;
}
