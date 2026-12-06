/**
 * Copia las fuentes de @fontsource-variable a src/styles/fonts y genera src/styles/fonts.css.
 * Solo juegos latin y latin-ext (español, portugués, catalán, francés, alemán, polaco…),
 * eje variable de peso (100–900), normal y cursiva.
 *
 *   node scripts/sync-fonts.mjs
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '..');
const outDir = join(root, 'src/styles/fonts');
mkdirSync(outDir, { recursive: true });

const FAMILIES = [
  { pkg: '@fontsource-variable/inter', family: 'Inter', css: ['wght.css', 'wght-italic.css'], license: 'Inter-OFL.txt' },
  { pkg: '@fontsource-variable/jetbrains-mono', family: 'JetBrains Mono', css: ['wght.css', 'wght-italic.css'], license: 'JetBrainsMono-OFL.txt' },
];
const SUBSETS = ['latin', 'latin-ext'];

let out = `/* jv-ui — fuentes autoalojadas (generado por scripts/sync-fonts.mjs, no editar a mano).
   Inter y JetBrains Mono, SIL Open Font License 1.1 (ver fonts/*-OFL.txt).
   Uso: @import '@javimajado1/jv-ui/fonts.css';  */\n`;

for (const f of FAMILIES) {
  const pkgDir = dirname(require.resolve(`${f.pkg}/package.json`));
  copyFileSync(join(pkgDir, 'LICENSE'), join(outDir, f.license));
  for (const cssFile of f.css) {
    const css = readFileSync(join(pkgDir, cssFile), 'utf8');
    for (const block of css.match(/@font-face\s*{[^}]*}/g) ?? []) {
      const file = block.match(/files\/([^)]+\.woff2)/)?.[1];
      if (!file || !SUBSETS.some((s) => file.includes(`-${s}-wght-`))) continue;
      copyFileSync(join(pkgDir, 'files', file), join(outDir, file));
      const style = block.match(/font-style:\s*(\w+)/)?.[1] ?? 'normal';
      const range = block.match(/unicode-range:\s*([^;]+);/)?.[1];
      const subset = file.includes('latin-ext') ? 'latin-ext' : 'latin';
      out += `
/* ${f.family} ${style} · ${subset} */
@font-face {
  font-family: '${f.family}';
  font-style: ${style};
  font-display: swap;
  font-weight: 100 900;
  src: url('./fonts/${file}') format('woff2-variations'), url('./fonts/${file}') format('woff2');
  unicode-range: ${range};
}
`;
    }
  }
}

writeFileSync(join(root, 'src/styles/fonts.css'), out);
console.log('Fuentes sincronizadas en src/styles/fonts');
