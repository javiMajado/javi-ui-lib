/** Imprime la sección del CHANGELOG de una versión (para las notas de la release). */
import { readFileSync } from 'node:fs';

const version = process.argv[2];
const text = readFileSync('CHANGELOG.md', 'utf8');
const start = text.indexOf(`## [${version}]`);
if (start === -1) {
  console.log(`Versión ${version}. Consulta el CHANGELOG para más detalles.`);
  process.exit(0);
}
const rest = text.slice(start);
const next = rest.slice(3).search(/\n## \[/);
const section = next === -1 ? rest : rest.slice(0, next + 3);
console.log(section.split('\n').slice(1).join('\n').trim());
