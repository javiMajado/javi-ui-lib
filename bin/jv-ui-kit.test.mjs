// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const CLI = resolve('bin/jv-ui-kit.mjs');
let folder;
const run = () => execFileSync(process.execPath, [CLI, 'init'], { cwd: folder, encoding: 'utf8', stdio: 'pipe' });
const read = (name) => readFileSync(join(folder, name), 'utf8');

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'jv-ui-kit-'));
  mkdirSync(join(folder, 'node_modules/jv-ui-kit/agents'), { recursive: true });
  writeFileSync(join(folder, 'node_modules/jv-ui-kit/agents/GUIA.md'), '');
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

describe('npx jv-ui-kit init', () => {
  it('crea los dos archivos con la ruta de la guía', () => {
    run();
    for (const name of ['AGENTS.md', 'CLAUDE.md']) expect(read(name)).toContain('node_modules/jv-ui-kit/agents/GUIA.md');
  });

  it('conserva lo que ya había y no se duplica al repetirlo', () => {
    writeFileSync(join(folder, 'CLAUDE.md'), '# Mi proyecto\n\nUsa pnpm.\n');
    run();
    const first = read('CLAUDE.md');
    expect(first.startsWith('# Mi proyecto\n\nUsa pnpm.\n')).toBe(true);
    run();
    expect(read('CLAUDE.md')).toBe(first);
  });

  it('actualiza solo su bloque', () => {
    writeFileSync(join(folder, 'AGENTS.md'), 'antes\n<!-- jv-ui-kit:inicio -->\nviejo\n<!-- jv-ui-kit:fin -->\ndespués\n');
    run();
    expect(read('AGENTS.md')).toMatch(/^antes\n[\s\S]*GUIA\.md[\s\S]*\ndespués\n$/);
    expect(read('AGENTS.md')).not.toContain('viejo');
  });

  it('no toca un CLAUDE.md que ya incluye AGENTS.md', () => {
    writeFileSync(join(folder, 'CLAUDE.md'), '@AGENTS.md\n');
    run();
    expect(read('CLAUDE.md')).toBe('@AGENTS.md\n');
  });

  it('sin la librería instalada avisa y no escribe nada', () => {
    rmSync(join(folder, 'node_modules'), { recursive: true });
    expect(run).toThrow(/No encuentro jv-ui-kit/);
    expect(existsSync(join(folder, 'AGENTS.md'))).toBe(false);
  });
});
