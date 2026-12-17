/**
 * Documentación para agentes de IA (carpeta `agents/`, se publica con el paquete).
 *
 *   node scripts/agents.mjs           genera agents/API.md desde el código
 *   node scripts/agents.mjs --check   falla si API.md no está al día o si un ejemplo de
 *                                     agents/GUIA.md o README.md usa algo que no existe
 */
import ts from '@typescript/typescript6';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n');

/** Eventos con los que los componentes hablan entre sí; no son para la aplicación. */
const INTERNAL_EVENTS = new Set(['jv-step-update', 'jv-tab-click', 'jv-tab-close-request', 'jv-radio-select']);
const FUNCTIONS = [
  'jvToast',
  'jvConfirm',
  'registerIcons',
  'addIconResolver',
  'hasIcon',
  'setTheme',
  'getTheme',
  'toggleTheme',
  'configureJvUi',
  'registerJvLocale',
  'toCsv',
];
const FORM_BASE = 'JvFormControl';

const options = {
  target: ts.ScriptTarget.ES2021,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2021.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  experimentalDecorators: true,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
};
// En Windows, git puede dejar el código con saltos CRLF: se unifican para generar siempre lo mismo.
const host = ts.createCompilerHost(options);
const readSource = host.readFile;
host.readFile = (fileName) => readSource(fileName)?.replace(/\r\n/g, '\n');
const program = ts.createProgram([resolve(root, 'src/index.ts'), resolve(root, 'src/charts/index.ts')], options, host);
const checker = program.getTypeChecker();

// ---------- Lectura del código ----------

const isOurs = (node) => {
  const { fileName } = node.getSourceFile();
  return fileName.includes('/src/') && !fileName.includes('node_modules');
};
const flat = (text) => text.replace(/\s+/g, ' ').trim();
/** Código en una línea, sin los comentarios. */
const oneLine = (text) => flat(text.replace(/\/\*\*?|\*\//g, ''));

function docOf(node) {
  const block = node.jsDoc?.at(-1);
  if (!block) return '';
  return block
    .getText()
    .replace(/^\/\*\*[ \t]?|\s*\*\/$/g, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, ''))
    .join('\n')
    .trim();
}

function decorator(node, name) {
  return ts.canHaveDecorators(node)
    ? ts.getDecorators(node)?.map((d) => d.expression).find((e) => ts.isCallExpression(e) && e.expression.getText() === name)
    : undefined;
}

const hasModifier = (node, ...kinds) => node.modifiers?.some((m) => kinds.includes(m.kind)) ?? false;
const isHidden = (node) => hasModifier(node, ts.SyntaxKind.PrivateKeyword, ts.SyntaxKind.ProtectedKeyword, ts.SyntaxKind.StaticKeyword);

/** Declaraciones de tipos propios que hay que explicar al final del documento. */
const usedTypes = new Map();

const ownTypes = new Map(
  program
    .getSourceFiles()
    .filter((f) => f.fileName.includes('/src/') && !f.fileName.includes('node_modules'))
    .flatMap((f) => f.statements.filter((n) => ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)))
    .map((n) => [n.name.text, n])
);

function declarationOf(reference) {
  let symbol = checker.getSymbolAtLocation(reference);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  const declaration = symbol?.declarations?.find((d) => ts.isInterfaceDeclaration(d) || ts.isTypeAliasDeclaration(d));
  return declaration && isOurs(declaration) ? declaration : undefined;
}

function collectTypes(node) {
  const visit = (child) => {
    if (ts.isTypeReferenceNode(child) || ts.isExpressionWithTypeArguments(child)) {
      const declaration = declarationOf(child.typeName ?? child.expression);
      if (declaration && !usedTypes.has(declaration.name.text)) {
        usedTypes.set(declaration.name.text, declaration);
        collectTypes(declaration);
      }
    }
    ts.forEachChild(child, visit);
  };
  visit(node);
}

const isLiteralUnion = (node) =>
  ts.isUnionTypeNode(node) && node.types.every((t) => ts.isLiteralTypeNode(t) || t.kind === ts.SyntaxKind.UndefinedKeyword);

/** Texto del tipo. Las listas cerradas de valores se escriben en el sitio, sin enviar a otra sección. */
function typeText(node) {
  if (!node) return '';
  if (ts.isTypeReferenceNode(node)) {
    const alias = declarationOf(node.typeName);
    if (alias && ts.isTypeAliasDeclaration(alias) && isLiteralUnion(alias.type)) return typeText(alias.type);
  }
  if (ts.isUnionTypeNode(node)) return node.types.map(typeText).join(' | ');
  collectTypes(node);
  return oneLine(node.getText());
}

function readProperty(node) {
  const options = decorator(node, 'property')?.arguments[0];
  const option = (name) =>
    options?.properties.find((p) => p.name?.getText() === name)?.initializer?.getText();
  const name = node.name.getText();
  const attribute = option('attribute');
  const initializer = node.initializer;
  const type = node.type
    ? typeText(node.type)
    : ts.isGetAccessor(node) || ts.isSetAccessor(node)
      ? typeText(node.type ?? node.parameters[0]?.type)
      : checker.typeToString(checker.getWidenedType(checker.getTypeAtLocation(node)));
  return {
    name,
    attribute: attribute === 'false' ? null : (attribute?.replace(/['"`]/g, '') ?? name.toLowerCase()),
    type,
    optional: Boolean(node.questionToken),
    initial: initializer ? oneLine(initializer.getText()) : '',
    // Con este conversor, `atributo="false"` significa falso; en el resto, basta con que exista.
    acceptsFalse: option('converter') === 'booleanAttribute',
    json: ['Array', 'Object'].includes(option('type')) && !option('converter'),
    doc: flat(docOf(node)),
  };
}

function detailText(call) {
  const [typeArgument] = call.typeArguments ?? [];
  if (typeArgument) return typeText(typeArgument);
  const detail = call.arguments[2];
  if (!detail || detail.getText() === 'undefined') return '';
  let type = checker.getTypeAtLocation(detail);
  type = checker.getWidenedType(type);
  const text = checker.typeToString(type, detail, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType);
  for (const [name] of text.matchAll(/\bJv\w+/g)) {
    const declaration = ownTypes.get(name);
    if (!declaration || usedTypes.has(name)) continue;
    usedTypes.set(name, declaration);
    collectTypes(declaration);
  }
  return text.replace(/\bthis\b/g, 'HTMLElement').replace(/: (true|false);/g, ': boolean;');
}

function readEvents(node) {
  const events = new Map();
  const add = (name, detail, cancelable) => {
    if (INTERNAL_EVENTS.has(name)) return;
    const previous = events.get(name);
    // El mismo evento puede emitirse desde varios sitios: gana el detalle más completo.
    if (!previous || detail.length > previous.detail.length) events.set(name, { detail, cancelable: cancelable || previous?.cancelable });
  };
  const visit = (child) => {
    if (ts.isCallExpression(child)) {
      const callee = child.expression.getText();
      if (callee === 'emitEvent' && ts.isStringLiteral(child.arguments[1])) {
        add(child.arguments[1].text, detailText(child), /cancelable: true/.test(child.arguments[3]?.getText() ?? ''));
      } else if (callee === 'navigate') {
        // Función compartida por los enlaces de navegación: emite el evento en su nombre.
        let symbol = checker.getSymbolAtLocation(child.expression);
        if (symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
        visit(symbol.declarations[0]);
      }
    } else if (ts.isNewExpression(child) && child.expression.getText() === 'CustomEvent') {
      const name = child.arguments[0];
      if (ts.isStringLiteral(name)) add(name.text, '', false);
    }
    ts.forEachChild(child, visit);
  };
  visit(node);
  return events;
}

function readSlots(node) {
  const names = [...node.getText().matchAll(/<slot\b([^>]*)/g)].flatMap(([, attrs]) => {
    // El nombre puede salir de una condición: `name=${x ? 'a' : 'b'}`.
    const dynamic = /name=\$\{([^}]*)\}/.exec(attrs)?.[1];
    if (dynamic) return [...dynamic.matchAll(/'([\w-]+)'/g)].map(([, name]) => name);
    if (/name="[^"]*\$/.test(attrs)) return [];
    return /name="([^"]+)"/.exec(attrs)?.[1] ?? '';
  });
  return [...new Set(names)].sort();
}

function readMethods(node) {
  const own = (m) =>
    ts.isMethodDeclaration(m) && !isHidden(m) && !/Callback$|^(render|updated|firstUpdated|willUpdate)$/.test(m.name.getText()) && !m.name.getText().startsWith('#');
  return node.members.filter(own).map((m) => {
    m.parameters.forEach((p) => p.type && collectTypes(p.type));
    const params = m.parameters.map((p) => oneLine(p.getText())).join(', ');
    const result = m.type ? typeText(m.type) : checker.typeToString(checker.getReturnTypeOfSignature(checker.getSignatureFromDeclaration(m)));
    return { signature: `${m.name.getText()}(${params}): ${result}`, doc: flat(docOf(m)) };
  });
}

function readComponents() {
  const components = [];
  let formBase;
  for (const file of program.getSourceFiles()) {
    if (!file.fileName.includes('/src/') || file.fileName.includes('node_modules')) continue;
    ts.forEachChild(file, (node) => {
      if (!ts.isClassDeclaration(node)) return;
      const tag = decorator(node, 'customElement')?.arguments[0].text;
      if (!tag && node.name?.text !== FORM_BASE) return;
      const properties = node.members
        .filter((m) => decorator(m, 'property'))
        .map(readProperty)
        .filter((p) => !p.doc.startsWith('Lo gestiona'));
      const parent = node.heritageClauses?.[0]?.types[0].expression.getText();
      const component = {
        tag,
        className: node.name.text,
        isField: parent === FORM_BASE,
        charts: file.fileName.includes('/src/charts/'),
        path: file.fileName.split('/src/')[1],
        doc: docOf(node),
        properties,
        events: readEvents(node),
        slots: readSlots(node),
        methods: readMethods(node),
      };
      if (!tag) formBase = component;
      // Piezas que monta otro componente: no se usan sueltas.
      else if (!component.doc.startsWith('Interno:')) components.push(component);
    });
  }
  components.sort((a, b) => a.tag.localeCompare(b.tag));
  return { components, formBase };
}

function readFunctions() {
  const module = checker.getSymbolAtLocation(program.getSourceFile(resolve(root, 'src/index.ts')));
  const exported = new Map(checker.getExportsOfModule(module).map((s) => [s.name, s]));
  return FUNCTIONS.map((name) => {
    let symbol = exported.get(name);
    if (!symbol) throw new Error(`agents: src/index.ts ya no exporta «${name}»`);
    if (symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    const declaration = symbol.valueDeclaration;
    const fn = ts.isVariableDeclaration(declaration) ? declaration.initializer : declaration;
    if (fn.type) collectTypes(fn.type);
    fn.parameters.forEach((p) => p.type && collectTypes(p.type));
    const params = fn.parameters.map((p) => oneLine(p.getText())).join(', ');
    const doc = docOf(declaration) || docOf(declaration.parent?.parent ?? declaration);
    return { signature: `${name}(${params}): ${fn.type ? oneLine(fn.type.getText()) : 'void'}`, doc: flat(doc.split('\n\n')[0]) };
  });
}

// ---------- Markdown ----------

/** Los ejemplos con sangría de los comentarios pasan a bloques de código. */
function docToMarkdown(doc) {
  const out = [];
  let code = null;
  const close = () => {
    if (!code) return;
    while (code.at(-1) === '') code.pop();
    const language = code[0].trimStart().startsWith('<') ? 'html' : 'ts';
    out.push('```' + language, ...code.map((l) => l.replace(/^ {2}/, '')), '```', '');
    code = null;
  };
  const lines = doc.split('\n');
  // Un ejemplo que empieza en la primera línea se trata como los demás.
  if (/^<jv-/.test(lines[0]) && lines[1]) for (let i = 0; lines[i]; i++) lines[i] = `  ${lines[i]}`;
  for (const line of lines) {
    const previousBlank = out.length === 0 || out.at(-1) === '';
    if (code ? line === '' || line.startsWith('  ') : /^ {2}\S/.test(line) && previousBlank) (code ??= []).push(line);
    else {
      close();
      out.push(line);
    }
  }
  close();
  // Una etiqueta de ejemplo suelta en la primera línea también es código.
  if (/^<jv-.*>$/.test(out[0] ?? '')) out[0] = '`' + out[0] + '`';
  return out.join('\n').trim();
}

const bullet = (text, doc) => `- ${text}${doc ? ` — ${doc}` : ''}`;

function propertyLine(p) {
  const where =
    p.attribute === null ? ' (solo propiedad)' : p.attribute !== p.name ? ` (atributo \`${p.attribute}\`)` : '';
  const initial = p.initial && p.initial !== "''" ? ` = ${p.initial}` : '';
  const off = p.acceptsFalse ? `Se desactiva con \`${p.attribute}="false"\`.` : '';
  const json = p.json ? 'Como atributo, en JSON.' : '';
  return bullet(`\`${p.name}${p.optional ? '?' : ''}: ${p.type}${initial}\`${where}`, [p.doc, off, json].filter(Boolean).join(' '));
}

function componentSection(c) {
  const lines = [`## ${c.tag}`, ''];
  if (c.charts) lines.push("Se importa aparte: `import 'jv-ui-kit/charts'` (necesita `chart.js` instalado).", '');
  if (c.doc) lines.push(docToMarkdown(c.doc), '');
  if (c.isField) lines.push('Campo de formulario: tiene además las [props comunes](#campos-de-formulario).', '');
  const group = (title, items) => items.length && lines.push(`**${title}**`, '', ...items, '');
  group('Props', c.properties.map(propertyLine));
  group(
    'Eventos',
    [...c.events].map(([name, e]) =>
      bullet(`\`${name}\``, [e.detail && `detail: \`${e.detail}\`.`, e.cancelable && 'Cancelable con `preventDefault()`.'].filter(Boolean).join(' '))
    )
  );
  if (c.slots.length) lines.push(`**Slots:** ${c.slots.map((s) => (s ? `\`${s}\`` : 'contenido por defecto')).join(', ')}`, '');
  group('Métodos', c.methods.map((m) => bullet(`\`${m.signature}\``, m.doc)));
  return lines.join('\n');
}

function tokens() {
  const light = read('src/styles/tokens.css').split("[data-theme='dark']")[0];
  return [...light.matchAll(/^\s*(--jv-[\w-]+):\s*([^;]+);/gm)].map(([, name, value]) => `- \`${name}\`: ${value}`);
}

function coreIcons() {
  const body = read('src/icons/core-icons.ts').split('CORE_ICONS')[1];
  return [...body.matchAll(/^\s+'?([\w-]+)'?: \w+,$/gm)].map(([, name]) => name).sort();
}

function buildApi({ components, formBase }) {
  const functions = readFunctions();
  const sections = components.map(componentSection);
  const types = [...usedTypes].sort(([a], [b]) => a.localeCompare(b));
  return [
    '# Referencia de la API de jv-ui-kit',
    '',
    '<!-- Generado desde el código con `npm run agents`. No lo edites a mano. -->',
    '',
    'Es una referencia para consultar, no para leer entera: busca `## jv-…` o el nombre del tipo. Cómo se montan las pantallas está en [GUIA.md](GUIA.md).',
    '',
    'Cada prop aparece como `nombre: tipo = valor por defecto`. El atributo HTML se llama igual salvo que se indique otro. «Solo propiedad» significa que no se puede escribir en el HTML: se asigna desde código o con el enlace del framework. Todos los eventos son `CustomEvent`, burbujean y atraviesan el Shadow DOM.',
    '',
    `**Componentes:** ${components.map((c) => `\`${c.tag}\``).join(', ')}`,
    '',
    '## Campos de formulario',
    '',
    `Props y métodos comunes a ${components.filter((c) => c.isField).map((c) => `\`${c.tag}\``).join(', ')}:`,
    '',
    ...formBase.properties.map(propertyLine),
    '',
    ...formBase.methods.map((m) => bullet(`\`${m.signature}\``, m.doc)),
    '- `form`, `validity`, `validationMessage`, `willValidate` (solo lectura) — Como en un `<input>`.',
    '',
    ...sections,
    '## Funciones',
    '',
    "Se importan de `'jv-ui-kit'`.",
    '',
    ...functions.map((f) => bullet(`\`${f.signature}\``, f.doc)),
    '',
    '## Iconos ya registrados',
    '',
    `${coreIcons().map((i) => `\`${i}\``).join(', ')}. El resto hay que registrarlo con \`registerIcons\`.`,
    '',
    '## Variables CSS',
    '',
    'Valores del modo claro; cada una cambia sola en el oscuro.',
    '',
    ...tokens(),
    '',
    '## Tipos',
    '',
    "Se importan como tipo de `'jv-ui-kit'` (los de gráficos, de `'jv-ui-kit/charts'`).",
    '',
    ...types.flatMap(([name, declaration]) => [
      `### ${name}`,
      '',
      '```ts',
      declaration.getText().replace(/\r\n/g, '\n').replace(/^export /, ''),
      '```',
      '',
    ]),
  ].join('\n');
}

// ---------- Comprobación de los ejemplos ----------

const GLOBAL_ATTRIBUTES = /^(id|class|style|slot|name|title|hidden|role|tabindex|key|ref|aria-[\w-]+|data-[\w-]+|formControlName|ngModel|v-[\w:-]+)$/;

function checkExamples(file, { components, formBase }) {
  const byTag = new Map(components.map((c) => [c.tag, c]));
  const problems = [];
  const attributesOf = (c) => [...c.properties, ...(c.isField ? formBase.properties : [])];
  const allEvents = new Set(components.flatMap((c) => [...c.events.keys()]));

  for (const [, language, code] of read(file).matchAll(/^```(html|ts|tsx|vue)\n([\s\S]*?)^```/gm)) {
    const report = (message) => problems.push(`${file}: ${message}`);

    // Nombres de eventos escuchados desde código.
    for (const [, name] of code.matchAll(/addEventListener\('(jv-[\w-]+)'/g)) if (!allEvents.has(name)) report(`no existe el evento ${name}`);
    if (language === 'ts' && !/template:/.test(code)) continue;

    const stack = [];
    const markup = code.replace(/<!--[\s\S]*?-->/g, '');
    for (const [, closing, tag, attrs, self] of markup.matchAll(/<(\/?)([a-z][\w-]*)((?:\s+[^\s=>/]+(?:=(?:"[^"]*"|'[^']*'|\{[^}]*\}+))?)*)\s*(\/?)>/g)) {
      if (closing) {
        const at = stack.lastIndexOf(tag);
        if (at >= 0) stack.length = at;
        continue;
      }
      const component = byTag.get(tag);
      const parent = byTag.get(stack.at(-1));
      if (tag.startsWith('jv-') && !component) report(`no existe <${tag}>`);
      for (const [, raw, , double, single] of attrs.matchAll(/\s+([^\s=>/]+)(=(?:"([^"]*)"|'([^']*)'|\{[^}]*\}+))?/g)) {
        const value = double ?? single;
        if (raw === 'slot' && parent && !parent.slots.includes(value)) report(`<${parent.tag}> no tiene el slot «${value}»`);
        if (!component) continue;
        const event = /^(?:\((jv-[\w-]+)\)|@(jv-[\w-]+)|on(jv-[\w-]+))$/.exec(raw);
        if (event) {
          const name = event[1] ?? event[2] ?? event[3];
          if (!allEvents.has(name)) report(`no existe el evento ${name}`);
          continue;
        }
        const bound = /^\[(?:attr\.)?(.+)\]$/.exec(raw)?.[1] ?? /^[:.](.+)$/.exec(raw)?.[1];
        const name = bound ?? raw;
        const property = attributesOf(component).find((p) => (bound || language === 'tsx' ? p.name === name || p.attribute === name : p.attribute === name));
        if (!property) {
          if (!GLOBAL_ATTRIBUTES.test(name)) report(`<${tag}> no tiene ${bound ? 'la propiedad' : 'el atributo'} «${name}»`);
          continue;
        }
        if (!bound && value !== undefined && /^'[^']*'( \| '[^']*')*$/.test(property.type) && !property.type.includes(`'${value}'`))
          report(`<${tag} ${name}="${value}">: solo admite ${property.type}`);
      }
      if (!self && !/^(input|img|br|hr|link|meta)$/.test(tag)) stack.push(tag);
    }
  }
  return problems;
}

// ---------- Ejecución ----------

const model = readComponents();
const api = buildApi(model);

if (process.argv.includes('--check')) {
  const problems = [...checkExamples('agents/GUIA.md', model), ...checkExamples('README.md', model)];
  if (read('agents/API.md') !== api) problems.push('agents/API.md no está al día: ejecuta «npm run agents» y guarda el resultado.');
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log(`agents: ${model.components.length} componentes, documentación al día.`);
} else {
  writeFileSync(resolve(root, 'agents/API.md'), api);
  console.log(`agents/API.md: ${model.components.length} componentes, ${usedTypes.size} tipos, ${Math.round(api.length / 1024)} kB.`);
}
