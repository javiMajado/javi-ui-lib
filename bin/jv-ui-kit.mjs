#!/usr/bin/env node
/**
 * npx jv-ui-kit init
 *
 * Indica a los agentes de IA del proyecto dónde está la guía de la librería: añade un bloque a
 * AGENTS.md y CLAUDE.md (los crea si faltan). Se puede repetir: solo actualiza su propio bloque.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const START = '<!-- jv-ui-kit:inicio -->';
const END = '<!-- jv-ui-kit:fin -->';
const GUIDE = 'node_modules/jv-ui-kit/agents';

const BLOCK = `${START}
## Interfaz

Las pantallas se montan con la librería \`jv-ui-kit\`.

- Antes de crear o cambiar interfaz, lee \`${GUIDE}/GUIA.md\` y síguela.
- Para un dashboard o una pantalla nueva, sigue su receta «Dashboard»: todas las páginas tienen el mismo formato.
- Antes de usar un componente, busca su sección (\`## jv-…\`) en \`${GUIDE}/API.md\`. No inventes props ni eventos.
- Al terminar, haz la «Inspección» de la guía y di qué has comprobado.
${END}`;

/** Devuelve el texto con el bloque puesto al día, sin tocar el resto. */
function withBlock(text) {
  const start = text.indexOf(START);
  const end = text.indexOf(END, start);
  if (start >= 0 && end >= 0) return text.slice(0, start) + BLOCK + text.slice(end + END.length);
  return text.trim() ? `${text.trimEnd()}\n\n${BLOCK}\n` : `${BLOCK}\n`;
}

function init(folder) {
  if (!existsSync(join(folder, GUIDE, 'GUIA.md'))) {
    console.error('No encuentro jv-ui-kit en esta carpeta.');
    console.error('Ejecuta «npm install jv-ui-kit» y repite el comando desde la carpeta del proyecto.');
    return 1;
  }
  for (const name of ['AGENTS.md', 'CLAUDE.md']) {
    const path = join(folder, name);
    const before = existsSync(path) ? readFileSync(path, 'utf8') : null;
    if (name === 'CLAUDE.md' && before?.includes('@AGENTS.md')) {
      console.log(`${name}: ya incluye AGENTS.md`);
      continue;
    }
    const after = withBlock(before ?? '');
    if (after === before) {
      console.log(`${name}: sin cambios`);
      continue;
    }
    writeFileSync(path, after);
    console.log(`${name}: ${before === null ? 'creado' : 'actualizado'}`);
  }
  console.log('\nListo. Pide a tu agente una pantalla: ya sabe dónde está la guía de jv-ui-kit.');
  return 0;
}

if (process.argv[2] === 'init') process.exitCode = init(process.cwd());
else {
  console.log('Uso: npx jv-ui-kit init\n\nPrepara el proyecto para que los agentes de IA monten pantallas con jv-ui-kit.');
  process.exitCode = process.argv[2] ? 1 : 0;
}
