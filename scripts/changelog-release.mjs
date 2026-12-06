/**
 * Se ejecuta en el hook "version" de npm (npm version patch|minor|major):
 * convierte la sección "## [Sin publicar]" del CHANGELOG en "## [x.y.z] — AAAA-MM-DD"
 * y añade el enlace a la release. El cambio entra en el mismo commit de la versión.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const version = process.env.npm_package_version ?? JSON.parse(readFileSync('package.json', 'utf8')).version;
const file = 'CHANGELOG.md';
let text = readFileSync(file, 'utf8');
const today = new Date().toISOString().slice(0, 10);

if (!text.includes('## [Sin publicar]')) {
  console.warn(`CHANGELOG: no hay sección "[Sin publicar]"; se publica ${version} sin notas nuevas.`);
  process.exit(0);
}

text = text.replace('## [Sin publicar]', `## [${version}] — ${today}`);
const link = `[${version}]: https://github.com/javiMajado/javi-ui-lib/releases/tag/v${version}`;
text = text.replace(/^\[\d+\.\d+\.\d+[^\]]*\]: /m, (first) => `${link}\n${first}`);
writeFileSync(file, text);
console.log(`CHANGELOG: sección "[Sin publicar]" → [${version}] — ${today}`);
