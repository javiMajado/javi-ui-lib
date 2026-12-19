import { html } from 'lit';
import type { ComponentStory } from './types.js';
import { configureJvUi } from '../i18n/config.js';

export const FOUNDATION_AND_FORM_STORIES: ComponentStory[] = [
  {
    id: 'i18n',
    tag: 'configureJvUi()',
    title: 'Idioma (i18n)',
    category: 'Fundamentos',
    description:
      'Textos y formato de números en español (por defecto) o inglés, con cambio en vivo. El idioma elegido aquí se aplica a todo el explorador.',
    controls: [
      { key: 'locale', label: 'Locale', type: 'select', options: ['es-ES', 'en-US', 'en-GB', 'de-DE'] },
      { key: 'search', label: 'Texto del buscador (opcional)', type: 'text' },
    ],
    defaultArgs: { locale: 'es-ES', search: '' },
    renderPreview: (args) => {
      configureJvUi({ locale: args.locale as string, strings: { table: { search: (args.search as string) || undefined } } });
      return html`
        <div style="width:100%;display:grid;gap:1rem;">
          <jv-table
            searchable
            selectable="multiple"
            page-size="2"
            .pageSizeOptions=${[2, 5]}
            .selectedKeys=${[1]}
            .columns=${[
              { key: 'cliente', label: 'Cliente', type: 'avatar' },
              { key: 'mrr', label: 'MRR', type: 'number' },
              { key: 'alta', label: 'Alta' },
              { key: 'sso', label: 'SSO', type: 'boolean', align: 'center' },
            ]}
            .data=${[
              { id: 1, cliente: 'Iberia Tech', mrr: 12500.5, alta: new Date(2026, 2, 14), sso: true },
              { id: 2, cliente: 'Norte Finanzas', mrr: 890, alta: new Date(2025, 10, 3), sso: false },
              { id: 3, cliente: 'Grupo Levante', mrr: 1890.25, alta: new Date(2026, 6, 1), sso: true },
            ]}
          ></jv-table>
          <jv-stepper value="b" style="max-width:520px;">
            <jv-step value="a" label=""></jv-step><jv-step value="b" label=""></jv-step><jv-step value="c" optional></jv-step>
          </jv-stepper>
        </div>
      `;
    },
    getCode: (args) =>
      `import { configureJvUi } from 'jv-ui-kit';\n\nconfigureJvUi({ locale: '${args.locale}'${args.search ? `, strings: { table: { search: '${args.search}' } }` : ''} });\n\n// Otros idiomas:\n// registerJvLocale('pt', { common: { cancel: 'Cancelar' }, … });`,
    props: [
      { name: 'locale', type: "string | 'auto'", defaultVal: "'es-ES'", description: 'Idioma de los textos y formato de números, fechas y orden alfabético.' },
      { name: 'strings', type: 'DeepPartial<JvStrings>', defaultVal: '{}', description: 'Textos a sobrescribir; el resto sale del catálogo del idioma.' },
      { name: 'registerJvLocale(lang, strings)', type: 'función', defaultVal: '—', description: 'Añade un idioma; lo que no traduzcas sale en inglés.' },
      { name: 'getStrings() / getLocale()', type: 'función', defaultVal: '—', description: 'Textos y locale actuales (para tus propios componentes).' },
    ],
    events: [],
    slots: [],
  },
  {
    id: 'icon',
    tag: 'jv-icon',
    title: 'Icon',
    category: 'Fundamentos',
    description:
      'Iconos SVG en línea con currentColor (heredan color y tamaño). Set completo de Lucide (+2.500, licencia ISC) bajo demanda mediante registerIcons() o registerAllIcons().',
    controls: [
      {
        key: 'name',
        label: 'Name',
        type: 'select',
        options: ['check', 'x', 'search', 'bell', 'settings', 'user', 'calendar', 'download', 'upload', 'trash-2', 'pencil', 'heart', 'star', 'coffee', 'rocket', 'circle-check', 'triangle-alert', 'info'],
      },
      { key: 'size', label: 'Size', type: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl', '48'] },
      { key: 'strokeWidth', label: 'Stroke width', type: 'select', options: ['1', '1.5', '2', '2.5', '3'] },
      { key: 'label', label: 'Label (accesible)', type: 'text' },
    ],
    defaultArgs: { name: 'rocket', size: 'xl', strokeWidth: '2', label: '' },
    renderPreview: (args) => html`
      <span style="color:var(--jv-primary);display:inline-flex;gap:1rem;align-items:center;">
        <jv-icon
          name=${args.name as string}
          size=${args.size as string}
          stroke-width=${args.strokeWidth as string}
          label=${args.label as string}
        ></jv-icon>
        <jv-button variant="outline"><jv-icon slot="prefix" name=${args.name as string} size="sm"></jv-icon>Con icono</jv-button>
      </span>
    `,
    renderVariants: () => html`
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:0.5rem;">
        ${['house', 'search', 'bell', 'mail', 'user', 'users', 'settings', 'calendar', 'clock', 'chart-column', 'file-text', 'folder', 'download', 'upload', 'pencil', 'trash-2', 'copy', 'share-2', 'lock', 'eye', 'filter', 'funnel', 'star', 'heart', 'coffee', 'rocket', 'circle-check', 'triangle-alert', 'circle-x', 'info'].map(
          (n) => html`<div style="display:flex;flex-direction:column;align-items:center;gap:0.4rem;padding:0.75rem 0.25rem;border:1px solid var(--jv-border-color);border-radius:var(--jv-radius-md);font-size:0.72rem;color:var(--jv-ink-muted);text-align:center;">
            <jv-icon name=${n} size="lg" style="color:var(--jv-ink)"></jv-icon><span>${n}</span>
          </div>`
        )}
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = [`name="${args.name}"`, `size="${args.size}"`];
      if (args.strokeWidth !== '2') attrs.push(`stroke-width="${args.strokeWidth}"`);
      if (args.label) attrs.push(`label="${args.label}"`);
      const tag = `<jv-icon ${attrs.join(' ')}></jv-icon>`;
      const reg =
        lang === 'angular'
          ? `// main.ts\nimport { registerIcons, Rocket, Bell } from 'jv-ui-kit/icons';\nregisterIcons({ Rocket, Bell });\n\n// template\n`
          : `<script type="module">\n  import { registerIcons, Rocket, Bell } from 'jv-ui-kit/icons';\n  registerIcons({ Rocket, Bell });\n</script>\n\n`;
      return reg + tag;
    },
    props: [
      { name: 'name', type: 'string', defaultVal: "''", description: 'Nombre del icono en kebab-case o PascalCase (chevron-down / ChevronDown).' },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | number | string", defaultVal: "'md'", description: '12 / 16 / 20 / 24 / 32 px, un número en px o cualquier longitud CSS.' },
      { name: 'stroke-width', type: 'number', defaultVal: '2', description: 'Grosor del trazo.' },
      { name: 'label', type: 'string', defaultVal: "''", description: 'Si se indica, el icono se anuncia como imagen (role="img"); si no, es decorativo (aria-hidden).' },
    ],
    events: [],
    slots: [],
  },
  {
    id: 'button',
    tag: 'jv-button',
    title: 'Button',
    category: 'Fundamentos',
    description: 'Botón corporativo con variantes semánticas, tamaños, estado de carga y soporte de formularios.',
    controls: [
      { key: 'label', label: 'Texto', type: 'text' },
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: ['primary', 'secondary', 'accent', 'neutral', 'outline', 'ghost', 'danger'],
      },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'loading', label: 'Loading', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
      { key: 'pill', label: 'Pill', type: 'boolean' },
      { key: 'fullWidth', label: 'Full Width', type: 'boolean' },
    ],
    defaultArgs: {
      label: 'Guardar cambios',
      variant: 'primary',
      size: 'md',
      loading: false,
      disabled: false,
      pill: false,
      fullWidth: false,
    },
    renderPreview: (args, _u, log) => html`
      <jv-button
        variant=${args.variant as string}
        size=${args.size as string}
        ?loading=${Boolean(args.loading)}
        ?disabled=${Boolean(args.disabled)}
        ?pill=${Boolean(args.pill)}
        ?full-width=${Boolean(args.fullWidth)}
        @jv-click=${() => log('jv-click', { variant: args.variant })}
      >
        ${args.label}
      </jv-button>
    `,
    renderVariants: (log) => html`
      <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
        <jv-button variant="primary" @jv-click=${() => log('jv-click', 'primary')}>Primary</jv-button>
        <jv-button variant="secondary">Secondary</jv-button>
        <jv-button variant="accent">Soft Accent</jv-button>
        <jv-button variant="neutral">Neutral</jv-button>
        <jv-button variant="outline">Outline</jv-button>
        <jv-button variant="ghost">Ghost</jv-button>
        <jv-button variant="danger">Danger</jv-button>
        <jv-button variant="primary" loading>Cargando</jv-button>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = [
        `variant="${args.variant}"`,
        args.size !== 'md' ? `size="${args.size}"` : '',
        args.loading ? (lang === 'angular' ? '[loading]="true"' : 'loading') : '',
        args.disabled ? (lang === 'angular' ? '[disabled]="true"' : 'disabled') : '',
        args.pill ? 'pill' : '',
        args.fullWidth ? 'full-width' : '',
        lang === 'angular' ? '(jv-click)="onSave()"' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<jv-button ${attrs}>${args.label}</jv-button>`;
    },
    props: [
      { name: 'variant', type: 'primary | secondary | accent | neutral | outline | ghost | danger', defaultVal: 'primary', description: 'Estilo visual del botón.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Tamaño del botón.' },
      { name: 'loading', type: 'boolean', defaultVal: 'false', description: 'Muestra spinner e impide clics.' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', description: 'Deshabilita la interacción.' },
      { name: 'pill', type: 'boolean', defaultVal: 'false', description: 'Bordes completamente redondeados.' },
      { name: 'full-width', type: 'boolean', defaultVal: 'false', description: 'Ocupa el 100% del ancho.' },
    ],
    events: [{ name: 'jv-click', detail: '{ originalEvent: MouseEvent }', description: 'Se emite al pulsar cuando no está deshabilitado ni cargando.' }],
    slots: [
      { name: '(default)', description: 'Contenido o etiqueta del botón.' },
      { name: 'prefix / suffix', description: 'Icono o contenido antes/después del texto.' },
    ],
  },
  {
    id: 'badge',
    tag: 'jv-badge',
    title: 'Badge',
    category: 'Fundamentos',
    description: 'Etiqueta de estado o categoría con indicador de punto opcional y botón de cierre.',
    controls: [
      { key: 'text', label: 'Texto', type: 'text' },
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: ['primary', 'secondary', 'accent', 'neutral', 'success', 'warning', 'danger', 'info'],
      },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md'] },
      { key: 'dot', label: 'Dot', type: 'boolean' },
      { key: 'pill', label: 'Pill', type: 'boolean' },
      { key: 'removable', label: 'Removable', type: 'boolean' },
    ],
    defaultArgs: {
      text: 'Producción',
      variant: 'success',
      size: 'md',
      dot: true,
      pill: true,
      removable: false,
    },
    renderPreview: (args, _u, log) => html`
      <jv-badge
        variant=${args.variant as string}
        size=${args.size as string}
        ?dot=${Boolean(args.dot)}
        ?pill=${Boolean(args.pill)}
        ?removable=${Boolean(args.removable)}
        @jv-remove=${() => log('jv-remove', { text: args.text })}
      >
        ${args.text}
      </jv-badge>
    `,
    renderVariants: () => html`
      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
        <jv-badge variant="primary" dot>Primary</jv-badge>
        <jv-badge variant="secondary">Secondary</jv-badge>
        <jv-badge variant="success" pill>Activo</jv-badge>
        <jv-badge variant="warning">Pendiente</jv-badge>
        <jv-badge variant="danger">Error</jv-badge>
        <jv-badge variant="info">Info</jv-badge>
        <jv-badge variant="neutral">Neutral</jv-badge>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = [
        `variant="${args.variant}"`,
        args.size !== 'md' ? `size="${args.size}"` : '',
        args.dot ? 'dot' : '',
        args.pill ? 'pill' : '',
        args.removable ? (lang === 'angular' ? 'removable (jv-remove)="onRemove()"' : 'removable') : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<jv-badge ${attrs}>${args.text}</jv-badge>`;
    },
    props: [
      { name: 'variant', type: 'primary | secondary | accent | neutral | success | warning | danger | info', defaultVal: 'accent', description: 'Tono semántico de la etiqueta.' },
      { name: 'size', type: 'sm | md', defaultVal: 'md', description: 'Tamaño del badge.' },
      { name: 'dot', type: 'boolean', defaultVal: 'false', description: 'Muestra un punto indicador.' },
      { name: 'pill', type: 'boolean', defaultVal: 'false', description: 'Forma redondeada tipo cápsula.' },
      { name: 'removable', type: 'boolean', defaultVal: 'false', description: 'Incluye botón para eliminar.' },
    ],
    events: [{ name: 'jv-remove', detail: 'void', description: 'Se dispara al pulsar el botón ✕.' }],
    slots: [{ name: '(default)', description: 'Texto o icono de la etiqueta.' }],
  },
  {
    id: 'avatar',
    tag: 'jv-avatar',
    title: 'Avatar',
    category: 'Fundamentos',
    description: 'Avatar de usuario con imagen, fallback automático a iniciales e indicador de estado.',
    controls: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'src', label: 'Image URL', type: 'text' },
      { key: 'size', label: 'Size', type: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
      { key: 'shape', label: 'Shape', type: 'select', options: ['rounded', 'circle', 'square'] },
      { key: 'status', label: 'Status', type: 'select', options: ['', 'online', 'away', 'busy', 'offline'] },
    ],
    defaultArgs: {
      name: 'Javi García',
      src: '',
      size: 'lg',
      shape: 'circle',
      status: 'online',
    },
    renderPreview: (args) => html`
      <jv-avatar
        name=${args.name as string}
        src=${args.src as string}
        size=${args.size as string}
        shape=${args.shape as string}
        status=${args.status as string}
      ></jv-avatar>
    `,
    renderVariants: () => html`
      <div style="display:flex;gap:1rem;align-items:center;">
        <jv-avatar name="Ana López" size="sm" shape="circle" status="online"></jv-avatar>
        <jv-avatar name="Carlos Ruiz" size="md" shape="rounded" status="away"></jv-avatar>
        <jv-avatar name="Marta Pérez" size="lg" shape="circle" status="busy"></jv-avatar>
        <jv-avatar name="Equipo Core" size="xl" shape="square" status="offline"></jv-avatar>
      </div>
    `,
    getCode: (args) =>
      `<jv-avatar name="${args.name}" size="${args.size}" shape="${args.shape}"${args.status ? ` status="${args.status}"` : ''}${args.src ? ` src="${args.src}"` : ''}></jv-avatar>`,
    props: [
      { name: 'name', type: 'string', defaultVal: "''", description: 'Nombre completo (calcula las iniciales).' },
      { name: 'src', type: 'string', defaultVal: "''", description: 'URL de la imagen.' },
      { name: 'size', type: 'xs | sm | md | lg | xl', defaultVal: 'md', description: 'Dimensión del avatar.' },
      { name: 'shape', type: 'square | rounded | circle', defaultVal: 'rounded', description: 'Geometría del contorno.' },
      { name: 'status', type: "'' | online | offline | busy | away", defaultVal: "''", description: 'Punto de presencia.' },
    ],
    events: [],
    slots: [],
  },
  {
    id: 'spinner',
    tag: 'jv-spinner',
    title: 'Spinner',
    category: 'Fundamentos',
    description: 'Indicador de carga animado para botones, tarjetas y peticiones asíncronas.',
    controls: [
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'variant', label: 'Variant', type: 'select', options: ['primary', 'secondary', 'ink', 'accent'] },
      { key: 'label', label: 'ARIA Label', type: 'text' },
    ],
    defaultArgs: { size: 'md', variant: 'primary', label: 'Cargando datos...' },
    renderPreview: (args) => html`
      <jv-spinner size=${args.size as string} variant=${args.variant as string} label=${args.label as string}></jv-spinner>
    `,
    getCode: (args) => `<jv-spinner size="${args.size}" variant="${args.variant}" label="${args.label}"></jv-spinner>`,
    props: [
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Tamaño del indicador.' },
      { name: 'variant', type: 'primary | secondary | ink | accent', defaultVal: 'primary', description: 'Color del trazo.' },
      { name: 'label', type: 'string', defaultVal: 'Cargando...', description: 'Etiqueta accesible aria-label.' },
    ],
    events: [],
    slots: [],
  },
  {
    id: 'divider',
    tag: 'jv-divider',
    title: 'Divider',
    category: 'Fundamentos',
    description: 'Separador horizontal o vertical con estilo sólido o discontinuo y etiqueta centrada.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'orientation', label: 'Orientation', type: 'select', options: ['horizontal', 'vertical'] },
      { key: 'variant', label: 'Variant', type: 'select', options: ['solid', 'dashed'] },
    ],
    defaultArgs: { label: 'Sección', orientation: 'horizontal', variant: 'solid' },
    renderPreview: (args) => html`
      <div style="width:100%;min-height:${args.orientation === 'vertical' ? '60px' : 'auto'};display:flex;align-items:center;justify-content:center;">
        <jv-divider
          style=${args.orientation === 'horizontal' ? 'width:100%' : 'height:50px'}
          orientation=${args.orientation as string}
          variant=${args.variant as string}
          label=${args.label as string}
        ></jv-divider>
      </div>
    `,
    getCode: (args) =>
      `<jv-divider orientation="${args.orientation}" variant="${args.variant}"${args.label ? ` label="${args.label}"` : ''}></jv-divider>`,
    props: [
      { name: 'orientation', type: 'horizontal | vertical', defaultVal: 'horizontal', description: 'Dirección del separador.' },
      { name: 'variant', type: 'solid | dashed', defaultVal: 'solid', description: 'Tipo de línea.' },
      { name: 'label', type: 'string', defaultVal: "''", description: 'Texto centrado (solo horizontal).' },
    ],
    events: [],
    slots: [],
  },
  {
    id: 'input',
    tag: 'jv-input',
    title: 'Input',
    category: 'Formularios',
    description:
      'Campo de texto accesible con etiqueta, ayuda, validación de error, botón limpiar y ElementInternals. Para contraseñas, botón para ver lo escrito e indicador de seguridad.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'placeholder', label: 'Placeholder', type: 'text' },
      { key: 'value', label: 'Value', type: 'text' },
      { key: 'hint', label: 'Hint', type: 'text' },
      { key: 'error', label: 'Error', type: 'text' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'type', label: 'Type', type: 'select', options: ['text', 'email', 'password', 'number', 'search'] },
      { key: 'clearable', label: 'Clearable', type: 'boolean' },
      { key: 'revealable', label: 'Revealable (password)', type: 'boolean' },
      { key: 'strength', label: 'Strength (password)', type: 'boolean' },
      { key: 'required', label: 'Required', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: {
      revealable: true,
      strength: true,
      label: 'Correo corporativo',
      placeholder: 'nombre@empresa.com',
      value: '',
      hint: 'Usa tu email profesional.',
      error: '',
      size: 'md',
      type: 'email',
      clearable: true,
      required: true,
      disabled: false,
    },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:400px;">
        <jv-input
          label=${args.label as string}
          placeholder=${args.placeholder as string}
          .value=${(args.value as string) ?? ''}
          hint=${args.hint as string}
          error=${args.error as string}
          size=${args.size as string}
          type=${args.type as string}
          ?clearable=${Boolean(args.clearable)}
          ?revealable=${Boolean(args.revealable)}
          ?strength=${Boolean(args.strength)}
          ?required=${Boolean(args.required)}
          ?disabled=${Boolean(args.disabled)}
          @jv-input=${(e: CustomEvent<{ value: string }>) => {
            updateArg('value', e.detail.value);
            log('jv-input', e.detail);
          }}
          @jv-change=${(e: CustomEvent<{ value: string }>) => log('jv-change', e.detail)}
        ></jv-input>
      </div>
    `,
    getCode: (args, lang) => {
      const bind = lang === 'angular' ? `[value]="valor" (jv-input)="valor = $any($event).detail.value"` : `value="${args.value}"`;
      const password = args.type === 'password' ? `${args.revealable ? ' revealable' : ''}${args.strength ? ' strength' : ''}` : '';
      return `<jv-input label="${args.label}" type="${args.type}" placeholder="${args.placeholder}" ${bind}${args.error ? ` error="${args.error}"` : ''}${args.clearable ? ' clearable' : ''}${password}${args.required ? ' required' : ''}></jv-input>`;
    },
    renderVariants: () => html`
      <div style="width:100%;max-width:400px;">
        <jv-input label="Nueva contraseña" type="password" revealable strength minlength="8" hint="Mínimo 8 caracteres."></jv-input>
      </div>
    `,
    props: [
      { name: 'label', type: 'string', defaultVal: "''", description: 'Etiqueta superior.' },
      { name: 'value', type: 'string', defaultVal: "''", description: 'Valor actual del campo.' },
      { name: 'type', type: 'text | email | password | number | search | url | tel', defaultVal: 'text', description: 'Tipo de input nativo.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Altura del campo.' },
      { name: 'hint / error', type: 'string', defaultVal: "''", description: 'Texto de ayuda o mensaje de error.' },
      { name: 'clearable', type: 'boolean', defaultVal: 'false', description: 'Muestra botón para vaciar el texto.' },
      { name: 'revealable', type: 'boolean', defaultVal: 'false', description: 'Con type password: botón para mostrar y ocultar lo escrito.' },
      { name: 'strength', type: 'boolean', defaultVal: 'false', description: 'Con type password: barra de seguridad orientativa (débil, aceptable, buena, fuerte). No bloquea el envío.' },
      { name: 'required', type: 'boolean', defaultVal: 'false', description: 'Obligatorio: bloquea el envío del formulario y muestra el error.' },
      { name: 'minlength / maxlength / pattern', type: 'number / string', defaultVal: '—', description: 'Reglas nativas de longitud y formato.' },
      { name: 'min / max / step', type: 'string', defaultVal: '—', description: 'Límites para type number.' },
    ],
    events: [
      { name: 'jv-input', detail: '{ value: string }', description: 'Cada vez que cambia el texto.' },
      { name: 'jv-change', detail: '{ value: string }', description: 'Al confirmar cambio (blur/enter).' },
    ],
    slots: [
      { name: 'prefix', description: 'Elemento visual al inicio del input.' },
      { name: 'suffix', description: 'Elemento visual al final del input.' },
    ],
  },
  {
    id: 'textarea',
    tag: 'jv-textarea',
    title: 'Textarea',
    category: 'Formularios',
    description: 'Área de texto multilínea con validación, filas configurables y control de redimensión.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'placeholder', label: 'Placeholder', type: 'text' },
      { key: 'value', label: 'Value', type: 'text' },
      { key: 'error', label: 'Error', type: 'text' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: {
      label: 'Comentarios',
      placeholder: 'Escribe los detalles de la solicitud...',
      value: '',
      error: '',
      disabled: false,
    },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:420px;">
        <jv-textarea
          label=${args.label as string}
          placeholder=${args.placeholder as string}
          .value=${(args.value as string) ?? ''}
          error=${args.error as string}
          ?disabled=${Boolean(args.disabled)}
          @jv-input=${(e: CustomEvent<{ value: string }>) => {
            updateArg('value', e.detail.value);
            log('jv-input', e.detail);
          }}
        ></jv-textarea>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-textarea label="${args.label}" placeholder="${args.placeholder}"${lang === 'angular' ? ' [value]="notas" (jv-input)="notas = $any($event).detail.value"' : ''}></jv-textarea>`,
    props: [
      { name: 'label', type: 'string', defaultVal: "''", description: 'Etiqueta del campo.' },
      { name: 'rows', type: 'number', defaultVal: '4', description: 'Filas visibles por defecto.' },
      { name: 'resize', type: 'vertical | none | both', defaultVal: 'vertical', description: 'Dirección de redimensionado.' },
      { name: 'required', type: 'boolean', defaultVal: 'false', description: 'Obligatorio: bloquea el envío del formulario y muestra el error.' },
      { name: 'minlength / maxlength', type: 'number', defaultVal: '—', description: 'Longitud permitida.' },
    ],
    events: [
      { name: 'jv-input', detail: '{ value: string }', description: 'Emite el texto actualizado.' },
      { name: 'jv-change', detail: '{ value: string }', description: 'Al perder el foco tras cambiar.' },
    ],
    slots: [],
  },
  {
    id: 'select',
    tag: 'jv-select',
    title: 'Select',
    category: 'Formularios',
    description: 'Selector de una o varias opciones, con buscador, grupos, iconos y carga desde el servidor.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'placeholder', label: 'Placeholder', type: 'text' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'multiple', label: 'Multiple', type: 'boolean' },
      { key: 'searchable', label: 'Searchable', type: 'boolean' },
      { key: 'clearable', label: 'Clearable', type: 'boolean' },
      { key: 'error', label: 'Error', type: 'text' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: {
      label: 'Rol del usuario',
      placeholder: 'Selecciona un rol...',
      size: 'md',
      multiple: true,
      searchable: true,
      clearable: true,
      values: ['admin', 'editor'],
      error: '',
      disabled: false,
    },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:360px;min-height:190px;">
        <jv-select
          label=${args.label as string}
          placeholder=${args.placeholder as string}
          value=${(args.value as string) ?? 'admin'}
          .values=${args.values as string[]}
          size=${args.size as string}
          ?multiple=${Boolean(args.multiple)}
          ?searchable=${Boolean(args.searchable)}
          ?clearable=${Boolean(args.clearable)}
          error=${args.error as string}
          ?disabled=${Boolean(args.disabled)}
          .options=${[
            { label: 'Administrador', value: 'admin', icon: 'shield', description: 'Acceso completo', group: 'Equipo interno' },
            { label: 'Editor', value: 'editor', icon: 'pencil', description: 'Crea y modifica', group: 'Equipo interno' },
            { label: 'Lector', value: 'viewer', icon: 'eye', description: 'Solo consulta', group: 'Externos' },
            { label: 'Auditor', value: 'auditor', icon: 'file-search', group: 'Externos' },
            { label: 'Deshabilitado', value: 'locked', icon: 'lock', disabled: true, group: 'Externos' },
          ]}
          @jv-change=${(e: CustomEvent<{ value: string; values: string[] }>) => {
            if (args.multiple) updateArg('values', e.detail.values);
            else updateArg('value', e.detail.value);
            log('jv-change', e.detail);
          }}
        ></jv-select>
      </div>
    `,
    getCode: (args, lang) =>
{
      const flags = ['multiple', 'searchable', 'clearable'].filter((k) => args[k]).map((k) => ` ${k}`).join('');
      if (lang === 'angular') {
        const bind = args.multiple
          ? '[values]="roles" (jv-change)="roles = $any($event).detail.values"'
          : '[value]="rol" (jv-change)="rol = $any($event).detail.value"';
        return `<jv-select label="${args.label}"${flags} [options]="opciones" ${bind}></jv-select>`;
      }
      return `<jv-select label="${args.label}" placeholder="${args.placeholder}"${flags}>\n  <option value="admin">Administrador</option>\n  <optgroup label="Externos">\n    <option value="viewer">Lector</option>\n  </optgroup>\n</jv-select>`;
    },
    props: [
      { name: 'options', type: 'JvSelectOption[]', defaultVal: '[]', description: 'Lista de opciones { label, value, disabled?, group?, icon?, description? }.' },
      { name: 'value', type: 'string', defaultVal: "''", description: 'Valor seleccionado.' },
      { name: 'multiple / values', type: 'boolean / string[]', defaultVal: 'false / []', description: 'Varias opciones a la vez.' },
      { name: 'max-chips', type: 'number', defaultVal: '3', description: 'Etiquetas visibles antes de resumir en +N (0 = todas).' },
      { name: 'searchable', type: 'boolean', defaultVal: 'false', description: 'Buscador dentro del menú.' },
      { name: 'remote / loading', type: 'boolean', defaultVal: 'false', description: 'Opciones en servidor: emite jv-search en vez de filtrar.' },
      { name: 'clearable', type: 'boolean', defaultVal: 'false', description: 'Botón para vaciar la selección.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Altura del campo.' },
      { name: 'placeholder', type: 'string', defaultVal: 'Selecciona una opción...', description: 'Texto cuando no hay selección.' },
      { name: 'required', type: 'boolean', defaultVal: 'false', description: 'Obligatorio: bloquea el envío del formulario y muestra el error.' },
    ],
    events: [{ name: 'jv-change', detail: '{ value: string, values: string[], option?: JvSelectOption }', description: 'Al cambiar la selección.' },
      { name: 'jv-search', detail: '{ query: string }', description: 'Con remote, al abrir y al escribir.' },
    ],
    slots: [{ name: '(default)', description: 'Permite pasar elementos `<option>` y `<optgroup>` directamente.' }],
  },
  {
    id: 'checkbox',
    tag: 'jv-checkbox',
    title: 'Checkbox',
    category: 'Formularios',
    description: 'Casilla de verificación con estado indeterminado, error y asociación a formularios.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'checked', label: 'Checked', type: 'boolean' },
      { key: 'indeterminate', label: 'Indeterminate', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
      { key: 'error', label: 'Error', type: 'text' },
    ],
    defaultArgs: {
      label: 'Acepto las condiciones de servicio',
      checked: true,
      indeterminate: false,
      disabled: false,
      error: '',
    },
    renderPreview: (args, updateArg, log) => html`
      <jv-checkbox
        label=${args.label as string}
        ?checked=${Boolean(args.checked)}
        ?indeterminate=${Boolean(args.indeterminate)}
        ?disabled=${Boolean(args.disabled)}
        error=${args.error as string}
        @jv-change=${(e: CustomEvent<{ checked: boolean }>) => {
          updateArg('checked', e.detail.checked);
          updateArg('indeterminate', false);
          log('jv-change', e.detail);
        }}
      ></jv-checkbox>
    `,
    getCode: (args, lang) =>
      `<jv-checkbox label="${args.label}" ${lang === 'angular' ? `[checked]="aceptado" (jv-change)="aceptado = $any($event).detail.checked"` : args.checked ? 'checked' : ''}></jv-checkbox>`,
    props: [
      { name: 'checked', type: 'boolean', defaultVal: 'false', description: 'Estado marcado.' },
      { name: 'indeterminate', type: 'boolean', defaultVal: 'false', description: 'Estado visual parcial.' },
      { name: 'label', type: 'string', defaultVal: "''", description: 'Texto descriptivo.' },
      { name: 'required', type: 'boolean', defaultVal: 'false', description: 'Obligatorio: bloquea el envío del formulario y muestra el error.' },
    ],
    events: [{ name: 'jv-change', detail: '{ checked: boolean, value: string }', description: 'Al alternar el checkbox.' }],
    slots: [{ name: '(default)', description: 'Contenido HTML alternativo a `label`.' }],
  },
  {
    id: 'switch',
    tag: 'jv-switch',
    title: 'Switch',
    category: 'Formularios',
    description: 'Interruptor binario para activar o desactivar ajustes en tiempo real.',
    controls: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'checked', label: 'Checked', type: 'boolean' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md'] },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Autenticación en dos pasos', checked: true, size: 'md', disabled: false },
    renderPreview: (args, updateArg, log) => html`
      <jv-switch
        label=${args.label as string}
        size=${args.size as string}
        ?checked=${Boolean(args.checked)}
        ?disabled=${Boolean(args.disabled)}
        @jv-change=${(e: CustomEvent<{ checked: boolean }>) => {
          updateArg('checked', e.detail.checked);
          log('jv-change', e.detail);
        }}
      ></jv-switch>
    `,
    getCode: (args, lang) =>
      `<jv-switch label="${args.label}" size="${args.size}" ${lang === 'angular' ? `[checked]="activo" (jv-change)="activo = $any($event).detail.checked"` : args.checked ? 'checked' : ''}></jv-switch>`,
    props: [
      { name: 'checked', type: 'boolean', defaultVal: 'false', description: 'Estado encendido/apagado.' },
      { name: 'size', type: 'sm | md', defaultVal: 'md', description: 'Tamaño del interruptor.' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', description: 'Deshabilita el control.' },
      { name: 'required', type: 'boolean', defaultVal: 'false', description: 'Obligatorio: bloquea el envío del formulario y muestra el error.' },
    ],
    events: [{ name: 'jv-change', detail: '{ checked: boolean }', description: 'Al cambiar el estado.' }],
    slots: [{ name: '(default)', description: 'Etiqueta en línea.' }],
  },
  {
    id: 'radio',
    tag: 'jv-radio-group',
    title: 'Radio Group',
    category: 'Formularios',
    description: 'Grupo de botones de selección exclusiva vertical u horizontal.',
    controls: [
      { key: 'label', label: 'Group Label', type: 'text' },
      { key: 'orientation', label: 'Orientation', type: 'select', options: ['horizontal', 'vertical'] },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { label: 'Plan de facturación', orientation: 'horizontal', value: 'pro', disabled: false },
    renderPreview: (args, updateArg, log) => html`
      <jv-radio-group
        label=${args.label as string}
        orientation=${args.orientation as string}
        value=${(args.value as string) ?? 'pro'}
        ?disabled=${Boolean(args.disabled)}
        @jv-change=${(e: CustomEvent<{ value: string }>) => {
          updateArg('value', e.detail.value);
          log('jv-change', e.detail);
        }}
      >
        <jv-radio value="starter" label="Starter"></jv-radio>
        <jv-radio value="pro" label="Business Pro"></jv-radio>
        <jv-radio value="enterprise" label="Enterprise"></jv-radio>
      </jv-radio-group>
    `,
    getCode: (args, lang) =>
      `<jv-radio-group label="${args.label}" orientation="${args.orientation}" ${lang === 'angular' ? '[value]="plan" (jv-change)="plan = $any($event).detail.value"' : 'value="pro"'}>\n  <jv-radio value="starter" label="Starter"></jv-radio>\n  <jv-radio value="pro" label="Business Pro"></jv-radio>\n</jv-radio-group>`,
    props: [
      { name: 'value', type: 'string', defaultVal: "''", description: 'Valor del `<jv-radio>` seleccionado.' },
      { name: 'orientation', type: 'vertical | horizontal', defaultVal: 'vertical', description: 'Disposición de las opciones.' },
      { name: 'required', type: 'boolean', defaultVal: 'false', description: 'Obligatorio: bloquea el envío del formulario y muestra el error.' },
    ],
    events: [{ name: 'jv-change', detail: '{ value: string }', description: 'Al elegir otra opción.' }],
    slots: [{ name: '(default)', description: 'Hijos `<jv-radio>`.' }],
  },
];
