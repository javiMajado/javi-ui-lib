import { CARD_IMAGE } from './stories-carousel.js';
import { html, nothing } from 'lit';
import { jvToast } from '../components/alert/jv-alert.js';
import { jvConfirm } from '../components/modal/confirm.js';
import type { JvTableColumn } from '../components/table/table-types.js';
import type { ComponentStory } from './types.js';

/** Logo de ejemplo para la cabecera de la tarjeta: una marca inventada, en SVG. */
const CARD_LOGO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#0f766e"/><path d="M9 28l7-9 5 6 4-4 6 7z" fill="#fff"/><circle cx="27" cy="13" r="3" fill="#fde68a"/></svg>'
)}`;

export const LAYOUT_AND_FEEDBACK_STORIES: ComponentStory[] = [
  {
    id: 'card',
    tag: 'jv-card',
    title: 'Card',
    category: 'Layout y Superficies',
    description: 'Superficie con imagen, cabecera y pie. Puede ser un enlace, un botón o una opción seleccionable.',
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'variant', label: 'Variant', type: 'select', options: ['surface', 'outline', 'plain', 'alt', 'accent', 'primary'] },
      { key: 'icon', label: 'Icon', type: 'text' },
      { key: 'headerImage', label: 'Header image (logo)', type: 'boolean' },
      { key: 'iconPosition', label: 'Icon position', type: 'select', options: ['start', 'end'] },
      { key: 'actionsAlign', label: 'Actions align', type: 'select', options: ['end', 'start', 'between', 'stretch', 'ninguno'] },
      { key: 'image', label: 'Image', type: 'boolean' },
      { key: 'imagePosition', label: 'Image position', type: 'select', options: ['top', 'start', 'end'] },
      { key: 'padding', label: 'Padding', type: 'select', options: ['none', 'sm', 'md', 'lg'] },
      { key: 'interactive', label: 'Interactive', type: 'boolean' },
      { key: 'selectable', label: 'Selectable', type: 'boolean' },
      { key: 'loading', label: 'Loading', type: 'boolean' },
    ],
    defaultArgs: {
      title: 'Informe Trimestral Q4',
      subtitle: 'Actualizado hace 5 minutos',
      variant: 'surface',
      padding: 'md',
      icon: 'chart-column',
      headerImage: false,
      iconPosition: 'start',
      actionsAlign: 'end',
      image: true,
      imagePosition: 'top',
      interactive: true,
      selectable: false,
      loading: false,
    },
    renderPreview: (args, _u, log) => html`
      <div style="width:100%;max-width:420px;">
        <jv-card
          title=${args.title as string}
          subtitle=${args.subtitle as string}
          variant=${args.variant as string}
          padding=${args.padding as string}
          icon=${args.icon as string}
          header-image=${args.headerImage ? CARD_LOGO : ''}
          header-image-alt=${args.headerImage ? 'Logo de Norte Analítica' : ''}
          icon-position=${args.iconPosition as string}
          actions-align=${args.actionsAlign === 'ninguno' ? 'end' : (args.actionsAlign as string)}
          image=${CARD_IMAGE(args.image)}
          image-alt="Montañas al atardecer"
          image-position=${args.imagePosition as string}
          ?interactive=${Boolean(args.interactive)}
          ?selectable=${Boolean(args.selectable)}
          ?loading=${Boolean(args.loading)}
          @jv-card-click=${() => log('jv-card-click')}
          @jv-card-select=${(e: CustomEvent<{ selected: boolean }>) => log('jv-card-select', e.detail)}
        >
          <p style="margin:0;line-height:1.55;">
            Métricas consolidadas de rendimiento, conversión y SLA operativo listas para exportar.
          </p>
          ${args.actionsAlign === 'ninguno'
            ? nothing
            : html`<jv-button slot="actions" size="sm" variant="neutral" @jv-click=${() => log('Compartir')}>
                  <jv-icon slot="prefix" name="share-2" size="sm"></jv-icon>Compartir
                </jv-button>
                <jv-button slot="actions" size="sm" variant="primary" @jv-click=${() => log('Ver detalle')}>Ver detalle</jv-button>`}
        </jv-card>
      </div>
    `,
    getCode: (args) => {
      const head = `${args.icon ? ` icon="${args.icon}"` : ''}${args.headerImage ? ' header-image="logo.png" header-image-alt="Logo de la empresa"' : ''}${args.iconPosition === 'end' ? ' icon-position="end"' : ''}`;
      const align = args.actionsAlign && args.actionsAlign !== 'end' && args.actionsAlign !== 'ninguno' ? ` actions-align="${args.actionsAlign}"` : '';
      const actions = args.actionsAlign === 'ninguno' ? '' : `\n  <jv-button slot="actions" size="sm" variant="neutral">Compartir</jv-button>\n  <jv-button slot="actions" size="sm" variant="primary">Ver detalle</jv-button>`;
      return `<jv-card title="${args.title}" subtitle="${args.subtitle}" variant="${args.variant}" padding="${args.padding}"${head}${align}${args.image ? ` image="foto.jpg" image-alt="Montañas"${args.imagePosition === 'top' ? '' : ` image-position="${args.imagePosition}"`}` : ''}${args.interactive ? ' interactive' : ''}${args.selectable ? ' selectable' : ''}${args.loading ? ' loading' : ''}>\n  Contenido de la tarjeta.${actions}\n</jv-card>`;
    },
    props: [
      { name: 'variant', type: 'surface | outline | plain | alt | accent | primary', defaultVal: 'surface', description: 'Estilo. outline no lleva sombra; plain, ni sombra ni borde.' },
      { name: 'image / image-alt', type: 'string', defaultVal: "''", description: 'Dirección de la imagen y qué se ve en ella.' },
      { name: 'image-position', type: 'top | start | end', defaultVal: 'top', description: 'Arriba o a un lado.' },
      { name: 'image-ratio', type: 'string', defaultVal: '16/9', description: 'Proporción de la imagen de arriba.' },
      { name: 'padding', type: 'none | sm | md | lg', defaultVal: 'md', description: 'Relleno interior del cuerpo.' },
      { name: 'interactive', type: 'boolean', defaultVal: 'false', description: 'Toda la tarjeta es un botón, también con teclado.' },
      { name: 'href / target', type: 'string', defaultVal: "''", description: 'Toda la tarjeta es un enlace.' },
      { name: 'selectable / selected', type: 'boolean', defaultVal: 'false', description: 'Se puede marcar como una opción.' },
      { name: 'icon', type: 'string', defaultVal: "''", description: 'Icono junto al título.' },
      { name: 'header-image / header-image-alt', type: 'string', defaultVal: "''", description: 'Imagen pequeña junto al título (logo, foto) en lugar del icono. Si no carga, se ve el icono.' },
      { name: 'icon-position', type: 'start | end', defaultVal: 'start', description: 'Lado del título en el que va el icono o la imagen.' },
      { name: 'actions-align', type: 'end | start | between | stretch', defaultVal: 'end', description: 'Cómo se colocan los botones del slot actions.' },
      { name: 'loading', type: 'boolean', defaultVal: 'false', description: 'Muestra huecos animados.' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', description: 'No se puede pulsar ni marcar.' },
    ],
    events: [
      { name: 'jv-card-click', detail: '{ originalEvent }', description: 'Al pulsarla. Cancelable: preventDefault() evita navegar o marcar.' },
      { name: 'jv-card-select', detail: '{ selected: boolean }', description: 'Al marcarla o desmarcarla.' },
    ],
    slots: [
      { name: '(default)', description: 'Cuerpo principal.' },
      { name: 'media', description: 'Para otra cosa que no sea una imagen: un jv-carousel, un vídeo…' },
      { name: 'header / header-actions', description: 'Cabecera personalizada y acciones a la derecha.' },
      { name: 'actions', description: 'Botones de acción abajo, en fila. Pon slot="actions" en cada botón.' },
      { name: 'footer', description: 'Pie libre con fondo, encima de las acciones.' },
    ],
  },
  {
    id: 'modal',
    tag: 'jv-modal',
    title: 'Modal',
    category: 'Layout y Superficies',
    description:
      'Diálogo modal con botones integrados de confirmar y cancelar, cierre con X / Escape / fondo, confirmación asíncrona con carga, foco atrapado y devuelto al cerrar. jvConfirm() lo abre desde código y devuelve una promesa.',
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'confirmText', label: 'Confirm text', type: 'text' },
      { key: 'variant', label: 'Confirm variant', type: 'select', options: ['primary', 'danger'] },
      { key: 'icon', label: 'Icono', type: 'select', options: ['', 'rocket', 'triangle-alert', 'circle-check', 'info'] },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'async', label: 'Confirmación asíncrona (1,5 s)', type: 'boolean' },
      { key: 'hideClose', label: 'Ocultar X', type: 'boolean' },
      { key: 'closeOnBackdrop', label: 'Cerrar con el fondo', type: 'boolean' },
    ],
    defaultArgs: {
      title: '¿Desplegar en producción?',
      confirmText: 'Desplegar',
      variant: 'primary',
      icon: 'rocket',
      size: 'sm',
      async: true,
      hideClose: false,
      closeOnBackdrop: true,
      open: false,
    },
    renderPreview: (args, updateArg, log) => html`
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center;">
        <jv-button variant="primary" @jv-click=${() => updateArg('open', true)}>
          <jv-icon slot="prefix" name="square-mouse-pointer" size="sm"></jv-icon>Abrir modal
        </jv-button>
        <jv-button
          variant="danger"
          @jv-click=${async () => {
            const ok = await jvConfirm({
              title: '¿Eliminar el cliente Iberia Tech?',
              message: 'Se borrarán también sus 12 facturas. Esta acción no se puede deshacer.',
              variant: 'danger',
            });
            log('jvConfirm()', ok);
          }}
        >
          <jv-icon slot="prefix" name="trash-2" size="sm"></jv-icon>jvConfirm() peligroso
        </jv-button>
        <jv-modal
          title=${args.title as string}
          size=${args.size as string}
          confirm-text=${args.confirmText as string}
          confirm-variant=${args.variant as string}
          icon=${args.icon as string}
          tone=${args.variant === 'danger' ? 'danger' : 'neutral'}
          ?hide-close=${Boolean(args.hideClose)}
          ?open=${Boolean(args.open)}
          .closeOnBackdrop=${Boolean(args.closeOnBackdrop)}
          .beforeConfirm=${args.async ? () => new Promise<boolean>((r) => setTimeout(() => r(true), 1500)) : undefined}
          @jv-confirm=${() => log('jv-confirm')}
          @jv-cancel=${(e: CustomEvent) => log('jv-cancel', e.detail)}
          @jv-close=${(e: CustomEvent<{ reason: string }>) => {
            updateArg('open', false);
            log('jv-close', e.detail);
          }}
        >
          <p style="margin:0;">Vas a publicar la versión <strong>v1.2.0</strong>. Los usuarios la verán en unos minutos.</p>
        </jv-modal>
      </div>
    `,
    getCode: (args, lang) =>
      lang === 'angular'
        ? `<jv-modal\n  title="${args.title}"\n  confirm-text="${args.confirmText}"${args.variant === 'danger' ? '\n  confirm-variant="danger" tone="danger"' : ''}${args.icon ? `\n  icon="${args.icon}"` : ''}\n  [open]="abierto"\n  [beforeConfirm]="desplegar"\n  (jv-close)="abierto = false"\n>\n  Vas a publicar la versión v1.2.0.\n</jv-modal>\n\n// componente\ndesplegar = async () => { await this.api.deploy(); }   // false = no cerrar\n\n// o sin plantilla:\nimport { jvConfirm } from 'jv-ui-kit';\nif (await jvConfirm({ title: '¿Eliminar?', message: 'No se puede deshacer.', variant: 'danger' })) { … }`
        : `<jv-modal title="${args.title}" confirm-text="${args.confirmText}"${args.variant === 'danger' ? ' confirm-variant="danger" tone="danger"' : ''}${args.icon ? ` icon="${args.icon}"` : ''} open>\n  Vas a publicar la versión v1.2.0.\n</jv-modal>\n\n<script type="module">\n  import { jvConfirm } from 'jv-ui-kit';\n  const ok = await jvConfirm({\n    title: '¿Eliminar cliente?',\n    message: 'No se puede deshacer.',\n    variant: 'danger',\n    onConfirm: () => api.borrar(id), // muestra carga mientras tanto\n  });\n</script>`,
    props: [
      { name: 'open', type: 'boolean', defaultVal: 'false', description: 'Controla si el modal está visible.' },
      { name: 'confirm-text / cancel-text', type: 'string', defaultVal: "'' / 'Cancelar'", description: 'Con confirm-text se pintan los botones integrados.' },
      { name: 'confirm-variant', type: 'primary | secondary | danger', defaultVal: 'primary', description: 'En danger el foco inicial va a Cancelar y el rol es alertdialog.' },
      { name: 'beforeConfirm', type: '() => boolean | Promise<boolean | void>', defaultVal: '—', description: 'Acción al confirmar con estado de carga; false o error = no cerrar.' },
      { name: 'icon / tone', type: 'string / neutral | info | success | warning | danger', defaultVal: "'' / neutral", description: 'Icono destacado junto al contenido.' },
      { name: 'hide-close / hide-cancel / confirm-disabled', type: 'boolean', defaultVal: 'false', description: 'Ocultar la X, ocultar Cancelar, deshabilitar Confirmar.' },
      { name: 'close-on-backdrop / close-on-escape', type: 'boolean', defaultVal: 'true', description: 'Permite cerrar con clic fuera o Esc.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Anchura máxima del diálogo.' },
      { name: 'jvConfirm(options)', type: 'Promise<boolean>', defaultVal: '—', description: 'Abre un diálogo de confirmación desde código.' },
    ],
    events: [
      { name: 'jv-confirm', detail: '—', description: 'Al confirmar. Cancelable con preventDefault() para no cerrar.' },
      { name: 'jv-cancel', detail: "{ reason: 'cancel' | 'button' | 'backdrop' | 'escape' }", description: 'Al cancelar o cerrar sin confirmar.' },
      { name: 'jv-close', detail: "{ reason: 'confirm' | 'cancel' | 'button' | 'backdrop' | 'escape' }", description: 'Siempre al cerrarse.' },
    ],
    slots: [
      { name: '(default)', description: 'Cuerpo del diálogo.' },
      { name: 'header / footer', description: 'Cabecera y botones de acción.' },
    ],
  },
  {
    id: 'drawer',
    tag: 'jv-drawer',
    title: 'Drawer',
    category: 'Layout y Superficies',
    description: 'Panel lateral o inferior deslizable para filtros, formularios secundarios o detalles.',
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'placement', label: 'Placement', type: 'select', options: ['right', 'left', 'bottom'] },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
    ],
    defaultArgs: { title: 'Filtros avanzados', placement: 'right', size: 'md', open: false },
    renderPreview: (args, updateArg, log) => html`
      <div>
        <jv-button variant="secondary" @jv-click=${() => updateArg('open', true)}>
          Abrir Drawer (${args.placement})
        </jv-button>
        <jv-drawer
          title=${args.title as string}
          placement=${args.placement as string}
          size=${args.size as string}
          ?open=${Boolean(args.open)}
          @jv-close=${(e: CustomEvent<{ reason: string }>) => {
            updateArg('open', false);
            log('jv-close', e.detail);
          }}
        >
          <div style="display:flex;flex-direction:column;gap:1rem;">
            <jv-input label="Buscar por cliente" placeholder="Acme Corp..."></jv-input>
            <jv-switch checked label="Solo cuentas activas"></jv-switch>
          </div>
          <div slot="footer">
            <jv-button variant="primary" @jv-click=${() => updateArg('open', false)}>Aplicar filtros</jv-button>
          </div>
        </jv-drawer>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-drawer title="${args.title}" placement="${args.placement}" size="${args.size}" ${lang === 'angular' ? '[open]="drawerOpen" (jv-close)="drawerOpen = false"' : 'open'}>\n  Contenido del panel lateral.\n</jv-drawer>`,
    props: [
      { name: 'open', type: 'boolean', defaultVal: 'false', description: 'Muestra u oculta el panel.' },
      { name: 'placement', type: 'right | left | bottom', defaultVal: 'right', description: 'Borde desde el que aparece.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Ancho (o alto) del drawer.' },
      { name: 'close-on-backdrop', type: 'boolean', defaultVal: 'true', description: 'Cierra al pulsar el fondo; ponlo a "false" para evitarlo.' },
    ],
    events: [{ name: 'jv-close', detail: "{ reason: 'button' | 'backdrop' | 'escape' }", description: 'Al cerrarse.' }],
    slots: [
      { name: '(default)', description: 'Contenido principal.' },
      { name: 'footer', description: 'Acciones inferiores.' },
    ],
  },
  {
    id: 'tabs',
    tag: 'jv-tabs',
    title: 'Tabs',
    category: 'Layout y Superficies',
    description:
      'Pestañas accesibles (patrón WAI-ARIA): flechas, Inicio y Fin, foco itinerante, variantes segmented / underline / pills, vertical, ancho completo, pestañas cerrables, scroll con muchas pestañas y carga diferida de paneles.',
    controls: [
      { key: 'variant', label: 'Variant', type: 'select', options: ['segmented', 'underline', 'pills'] },
      { key: 'orientation', label: 'Orientation', type: 'select', options: ['horizontal', 'vertical'] },
      { key: 'activation', label: 'Activation', type: 'select', options: ['auto', 'manual'] },
      { key: 'fullWidth', label: 'Full width', type: 'boolean' },
    ],
    defaultArgs: { variant: 'underline', orientation: 'horizontal', activation: 'auto', fullWidth: false, value: 'general' },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:620px;">
        <jv-tabs
          value=${args.value as string}
          variant=${args.variant as string}
          orientation=${args.orientation as string}
          activation=${args.activation as string}
          ?full-width=${Boolean(args.fullWidth)}
          label="Ajustes de la organización"
          @jv-change=${(e: CustomEvent<{ value: string }>) => {
            updateArg('value', e.detail.value);
            log('jv-change', e.detail);
          }}
        >
          <jv-tab name="general"><jv-icon name="settings" size="sm"></jv-icon>General</jv-tab>
          <jv-tab name="seguridad"><jv-icon name="shield-check" size="sm"></jv-icon>Seguridad</jv-tab>
          <jv-tab name="equipo"><jv-icon name="users" size="sm"></jv-icon>Equipo <jv-badge size="sm" pill variant="primary">12</jv-badge></jv-tab>
          <jv-tab name="facturacion" disabled><jv-icon name="credit-card" size="sm"></jv-icon>Facturación</jv-tab>

          <jv-tab-panel name="general">Nombre de la organización, dominio corporativo e idioma por defecto.</jv-tab-panel>
          <jv-tab-panel name="seguridad">Políticas SSO, SAML 2.0, verificación en dos pasos y rotación de claves API.</jv-tab-panel>
          <jv-tab-panel name="equipo">12 personas en 4 equipos. Invita a más desde aquí.</jv-tab-panel>
          <jv-tab-panel name="facturacion">Historial de facturas y método de pago.</jv-tab-panel>
        </jv-tabs>
        <p style="margin:0.75rem 0 0;font-size:0.8rem;color:var(--jv-ink-muted);">Prueba el teclado: Tab hasta las pestañas y luego ← → Inicio Fin.</p>
      </div>
    `,
    renderVariants: (log) => html`
      <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:1.5rem;width:100%;max-width:620px;">
        <div>
          <div style="font-size:0.8rem;color:var(--jv-ink-muted);margin-bottom:0.5rem;">Muchas pestañas cerrables (scroll con flechas, Supr para cerrar)</div>
          <jv-tabs
            variant="underline"
            value="f3"
            @jv-tab-close=${(e: CustomEvent<{ name: string }>) => {
              const host = e.currentTarget as HTMLElement;
              log('jv-tab-close', e.detail);
              host.querySelectorAll(`[name="${e.detail.name}"]`).forEach((n) => n.remove());
            }}
          >
            ${Array.from({ length: 9 }, (_, i) => html`<jv-tab name=${`f${i + 1}`} closable><jv-icon name="file-text" size="sm"></jv-icon>informe-${2026 - i}.pdf</jv-tab>`)}
            ${Array.from({ length: 9 }, (_, i) => html`<jv-tab-panel name=${`f${i + 1}`}>Vista previa del informe de ${2026 - i}.</jv-tab-panel>`)}
          </jv-tabs>
        </div>
        <div>
          <div style="font-size:0.8rem;color:var(--jv-ink-muted);margin-bottom:0.5rem;">Pills a ancho completo</div>
          <jv-tabs variant="pills" full-width>
            <jv-tab name="dia">Día</jv-tab><jv-tab name="semana">Semana</jv-tab><jv-tab name="mes">Mes</jv-tab>
            <jv-tab-panel name="dia">Agenda de hoy.</jv-tab-panel><jv-tab-panel name="semana">Vista semanal.</jv-tab-panel><jv-tab-panel name="mes">Vista mensual.</jv-tab-panel>
          </jv-tabs>
        </div>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = [`value="general"`];
      if (args.variant !== 'segmented') attrs.push(`variant="${args.variant}"`);
      if (args.orientation !== 'horizontal') attrs.push(`orientation="${args.orientation}"`);
      if (args.activation !== 'auto') attrs.push(`activation="${args.activation}"`);
      if (args.fullWidth) attrs.push('full-width');
      if (lang === 'angular') attrs.push('(jv-change)="tab = $any($event).detail.value"');
      return `<jv-tabs ${attrs.join(' ')}>
  <jv-tab name="general"><jv-icon name="settings" size="sm"></jv-icon>General</jv-tab>
  <jv-tab name="seguridad">Seguridad</jv-tab>
  <jv-tab name="facturacion" disabled>Facturación</jv-tab>

  <jv-tab-panel name="general">…</jv-tab-panel>
  <jv-tab-panel name="seguridad">…</jv-tab-panel>
  <jv-tab-panel name="facturacion">…</jv-tab-panel>
</jv-tabs>

<!-- Carga diferida: con lazy, el <template> se pinta al abrir la pestaña -->
<jv-tabs lazy>
  <jv-tab name="informes">Informes</jv-tab>
  <jv-tab-panel name="informes">
    <template><jv-chart type="bar"></jv-chart></template>
  </jv-tab-panel>
</jv-tabs>`;
    },
    props: [
      { name: 'value', type: 'string', defaultVal: 'primera habilitada', description: 'Nombre (name) de la pestaña activa.' },
      { name: 'variant', type: 'segmented | underline | pills', defaultVal: 'segmented', description: 'Estilo visual.' },
      { name: 'orientation', type: 'horizontal | vertical', defaultVal: 'horizontal', description: 'En vertical, las pestañas van a la izquierda y se navega con ↑ ↓.' },
      { name: 'activation', type: 'auto | manual', defaultVal: 'auto', description: 'auto: las flechas activan; manual: mueven el foco y se activa con Intro o Espacio.' },
      { name: 'full-width', type: 'boolean', defaultVal: 'false', description: 'Pestañas a partes iguales en todo el ancho.' },
      { name: 'lazy', type: 'boolean', defaultVal: 'false', description: 'Los paneles con <template> se pintan la primera vez que se abren.' },
      { name: 'label', type: 'string', defaultVal: "''", description: 'Etiqueta accesible de la lista de pestañas.' },
      { name: 'Nota de maquetación', type: '—', defaultVal: '—', description: 'Dentro de un grid o flex, dale al contenedor minmax(0, 1fr) o min-width: 0 para que la barra pueda desplazarse en lugar de ensanchar la página.' },
      { name: 'jv-tab: name / disabled / closable', type: 'string / boolean', defaultVal: "'' / false", description: 'closable muestra una X (y Supr cierra la pestaña).' },
      { name: 'select(name)', type: 'método', defaultVal: '—', description: 'Activa una pestaña desde código.' },
    ],
    events: [
      { name: 'jv-change', detail: '{ value, previousValue }', description: 'Al cambiar de pestaña.' },
      { name: 'jv-tab-close', detail: '{ name }', description: 'Al cerrar una pestaña. Cancelable; quitar los elementos es cosa tuya.' },
      { name: 'jv-tab-show', detail: '{ name, first }', description: 'Desde jv-tab-panel al mostrarse (first = primera vez), para cargar datos bajo demanda.' },
    ],
    slots: [
      { name: '(default)', description: 'Elementos <jv-tab> y <jv-tab-panel> (las pestañas se colocan solas en la barra).' },
    ],
  },
  {
    id: 'accordion',
    tag: 'jv-accordion',
    title: 'Accordion',
    category: 'Layout y Superficies',
    description: 'Bloques colapsables con modo exclusivo o apertura múltiple.',
    controls: [{ key: 'multiple', label: 'Multiple open', type: 'boolean' }],
    defaultArgs: { multiple: false },
    renderPreview: (args, _u, log) => html`
      <div style="width:100%;max-width:520px;">
        <jv-accordion
          ?multiple=${Boolean(args.multiple)}
          @jv-toggle=${(e: CustomEvent<{ open: boolean }>) => log('jv-toggle', { open: e.detail.open })}
        >
          <jv-accordion-item title="Requisitos de instalación" open>
            Compatible con Angular 16–19+, React, Vue 3 y proyectos sin framework.
          </jv-accordion-item>
          <jv-accordion-item title="Personalización de marca">
            Modifica cualquier token CSS (<code>--jv-primary</code>, <code>--jv-radius-md</code>) en tu CSS global.
          </jv-accordion-item>
        </jv-accordion>
      </div>
    `,
    getCode: (args) =>
      `<jv-accordion${args.multiple ? ' multiple' : ''}>\n  <jv-accordion-item title="Pregunta 1" open>Respuesta 1</jv-accordion-item>\n  <jv-accordion-item title="Pregunta 2">Respuesta 2</jv-accordion-item>\n</jv-accordion>`,
    props: [
      { name: 'multiple', type: 'boolean', defaultVal: 'false', description: 'Permite mantener varios ítems abiertos a la vez.' },
    ],
    events: [{ name: 'jv-toggle', detail: '{ open: boolean, item: JvAccordionItem }', description: 'Al abrir/cerrar un ítem.' }],
    slots: [{ name: '(default)', description: 'Elementos `<jv-accordion-item>`.' }],
  },
  {
    id: 'alert',
    tag: 'jv-alert',
    title: 'Alert & Toast',
    category: 'Feedback y Navegación',
    description: 'Avisos contextuales en página (`<jv-alert>`) y notificaciones flotantes globales (`jvToast()`).',
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'message', label: 'Message', type: 'text' },
      { key: 'variant', label: 'Variant', type: 'select', options: ['info', 'success', 'warning', 'danger', 'neutral'] },
      { key: 'dismissible', label: 'Dismissible', type: 'boolean' },
    ],
    defaultArgs: {
      title: 'Sincronización completada',
      message: 'Todos los registros del ejercicio se han validado sin incidencias.',
      variant: 'info',
      dismissible: true,
    },
    renderPreview: (args, _u, log) => html`
      <div style="width:100%;max-width:520px;display:flex;flex-direction:column;gap:0.875rem;">
        <jv-alert
          title=${args.title as string}
          variant=${args.variant as string}
          ?dismissible=${Boolean(args.dismissible)}
          @jv-close=${() => log('jv-close')}
        >
          ${args.message}
        </jv-alert>
        <div>
          <jv-button
            size="sm"
            variant="secondary"
            @jv-click=${() =>
              jvToast({
                title: args.title as string,
                message: args.message as string,
                variant: args.variant as 'info',
              })}
          >
            Probar jvToast() flotante
          </jv-button>
        </div>
      </div>
    `,
    getCode: (args) =>
      `<jv-alert variant="${args.variant}" title="${args.title}"${args.dismissible ? ' dismissible' : ''}>\n  ${args.message}\n</jv-alert>`,
    props: [
      { name: 'variant', type: 'info | success | warning | danger | neutral', defaultVal: 'info', description: 'Severidad del aviso.' },
      { name: 'dismissible', type: 'boolean', defaultVal: 'false', description: 'Permite cerrar el aviso.' },
    ],
    events: [{ name: 'jv-close', detail: 'void', description: 'Al cerrar la alerta.' }],
    slots: [{ name: '(default)', description: 'Cuerpo descriptivo del aviso.' }],
  },
  {
    id: 'tooltip',
    tag: 'jv-tooltip',
    title: 'Tooltip',
    category: 'Feedback y Navegación',
    description:
      'Etiqueta flotante al pasar el ratón o enfocar con teclado. Se pinta en la capa superior (no la recortan contenedores), cambia de lado si no cabe, se cierra con Escape y admite contenido rico.',
    controls: [
      { key: 'text', label: 'Text', type: 'text' },
      { key: 'placement', label: 'Placement', type: 'select', options: ['top', 'bottom', 'left', 'right'] },
      { key: 'delay', label: 'Delay (ms)', type: 'select', options: ['0', '150', '400', '800'] },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
    ],
    defaultArgs: { text: 'Exportar informe en PDF', placement: 'top', delay: '150', disabled: false },
    renderPreview: (args, _u, log) => html`
      <div style="padding:2rem;display:flex;gap:1rem;flex-wrap:wrap;align-items:center;justify-content:center;">
        <jv-tooltip
          text=${args.text as string}
          placement=${args.placement as string}
          delay=${args.delay as string}
          ?disabled=${Boolean(args.disabled)}
          @jv-show=${() => log('jv-show')}
          @jv-hide=${() => log('jv-hide')}
        >
          <jv-button variant="neutral"><jv-icon slot="prefix" name="download" size="sm"></jv-icon>Exportar</jv-button>
        </jv-tooltip>
        <jv-tooltip placement=${args.placement as string}>
          <jv-button variant="ghost"><jv-icon slot="prefix" name="info" size="sm"></jv-icon>Contenido rico</jv-button>
          <div slot="content" style="display:grid;gap:4px;">
            <strong>Plan Enterprise</strong>
            <span style="opacity:.8">SSO, auditoría y soporte 24/7.</span>
          </div>
        </jv-tooltip>
      </div>
    `,
    getCode: (args) =>
      `<jv-tooltip text="${args.text}" placement="${args.placement}"${args.delay !== '150' ? ` delay="${args.delay}"` : ''}${args.disabled ? ' disabled' : ''}>\n  <jv-button variant="neutral">Exportar</jv-button>\n</jv-tooltip>\n\n<!-- Contenido rico -->\n<jv-tooltip>\n  <jv-button>Info</jv-button>\n  <div slot="content"><strong>Plan Enterprise</strong> SSO y auditoría.</div>\n</jv-tooltip>`,
    props: [
      { name: 'text', type: 'string', defaultVal: "''", description: 'Texto del tooltip. También se anuncia a lectores de pantalla (aria-description del disparador).' },
      { name: 'placement', type: 'top | bottom | left | right', defaultVal: 'top', description: 'Lado preferido; cambia al opuesto si no cabe.' },
      { name: 'delay', type: 'number', defaultVal: '150', description: 'Retardo en ms antes de mostrarse.' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', description: 'Desactiva el tooltip.' },
      { name: 'open', type: 'boolean', defaultVal: 'false', description: 'Estado abierto; también con los métodos show() / hide().' },
    ],
    events: [
      { name: 'jv-show', detail: '—', description: 'Al mostrarse.' },
      { name: 'jv-hide', detail: '—', description: 'Al ocultarse.' },
    ],
    slots: [
      { name: '(default)', description: 'Elemento disparador.' },
      { name: 'content', description: 'Contenido rico del tooltip (sustituye a text).' },
    ],
  },
  {
    id: 'stepper',
    tag: 'jv-stepper',
    title: 'Stepper',
    category: 'Feedback y Navegación',
    description:
      'Asistente por pasos con modo lineal, estados (completado, error, deshabilitado), iconos, orientación horizontal o vertical y un evento cancelable para validar antes de avanzar.',
    controls: [
      { key: 'orientation', label: 'Orientation', type: 'select', options: ['horizontal', 'vertical'] },
      { key: 'linear', label: 'Linear', type: 'boolean' },
      { key: 'icons', label: 'Iconos en los pasos', type: 'boolean' },
      { key: 'error', label: 'Error en «Plan»', type: 'boolean' },
    ],
    defaultArgs: { orientation: 'horizontal', linear: true, icons: true, error: false },
    renderPreview: (args, _u, log) => {
      type StepperApi = HTMLElement & { next(): boolean; prev(): boolean; reset(): void };
      // El explorador vive en Shadow DOM: se localiza el stepper relativo al botón pulsado.
      const st = (e: Event) =>
        (e.currentTarget as HTMLElement).parentElement!.previousElementSibling as StepperApi;
      return html`
        <div style="width:100%;max-width:760px;">
          <jv-stepper
            class="doc-stepper"
            orientation=${args.orientation as string}
            ?linear=${Boolean(args.linear)}
            @jv-step-change=${(e: CustomEvent) => log('jv-step-change', e.detail)}
          >
            <jv-step value="cuenta" label="Cuenta" description="Datos de acceso" icon=${args.icons ? 'user' : ''}>
              <p style="margin:0 0 1rem;">Crea el usuario administrador de la organización.</p>
            </jv-step>
            <jv-step value="plan" label="Plan" description="Elige tu tarifa" icon=${args.icons ? 'layers' : ''} ?error=${Boolean(args.error)}>
              <p style="margin:0 0 1rem;">Starter, Business o Enterprise.</p>
            </jv-step>
            <jv-step value="equipo" label="Equipo" optional icon=${args.icons ? 'users' : ''}>
              <p style="margin:0 0 1rem;">Invita a tus compañeros (puedes hacerlo más tarde).</p>
            </jv-step>
            <jv-step value="pago" label="Pago" description="Facturación" icon=${args.icons ? 'credit-card' : ''}>
              <p style="margin:0 0 1rem;">Método de pago y datos fiscales.</p>
            </jv-step>
          </jv-stepper>
          <div style="display:flex;gap:0.5rem;justify-content:flex-end;margin-top:0.5rem;">
            <jv-button variant="ghost" @jv-click=${(e: Event) => st(e).reset()}>Reiniciar</jv-button>
            <jv-button variant="neutral" @jv-click=${(e: Event) => st(e).prev()}><jv-icon slot="prefix" name="chevron-left" size="sm"></jv-icon>Anterior</jv-button>
            <jv-button variant="primary" @jv-click=${(e: Event) => st(e).next()}>Siguiente<jv-icon slot="suffix" name="chevron-right" size="sm"></jv-icon></jv-button>
          </div>
        </div>
      `;
    },
    getCode: (args, lang) => {
      const attrs = [`${lang === 'angular' ? '#stepper ' : ''}value="cuenta"`];
      if (args.orientation === 'vertical') attrs.push('orientation="vertical"');
      if (args.linear) attrs.push('linear');
      if (lang === 'angular') attrs.push('(jv-step-change)="onStep($event)"');
      const ic = (n: string) => (args.icons ? ` icon="${n}"` : '');
      return `<jv-stepper ${attrs.join(' ')}>
  <jv-step value="cuenta" label="Cuenta" description="Datos de acceso"${ic('user')}>…</jv-step>
  <jv-step value="plan" label="Plan"${ic('layers')}>…</jv-step>
  <jv-step value="equipo" label="Equipo" optional${ic('users')}>…</jv-step>
  <jv-step value="pago" label="Pago"${ic('credit-card')}>…</jv-step>
</jv-stepper>
${lang === 'angular'
  ? `<jv-button (jv-click)="stepper.next()">Siguiente</jv-button>

// Validar antes de avanzar:
onStep(e: CustomEvent) {
  if (e.detail.previousValue === 'cuenta' && this.form.invalid) e.preventDefault();
}`
  : `<script>
  stepper.addEventListener('jv-step-change', (e) => {
    if (!formularioValido()) e.preventDefault(); // bloquea el cambio
  });
</script>`}`;
    },
    props: [
      { name: 'value', type: 'string', defaultVal: 'primer paso', description: 'Valor del paso activo (value del jv-step o su posición 1, 2, 3…).' },
      { name: 'orientation', type: 'horizontal | vertical', defaultVal: 'horizontal', description: 'En vertical, el contenido aparece bajo su cabecera.' },
      { name: 'linear', type: 'boolean', defaultVal: 'false', description: 'Solo permite avanzar al siguiente o a pasos ya visitados.' },
      { name: 'jv-step: label / description', type: 'string', defaultVal: "''", description: 'Texto de la cabecera del paso.' },
      { name: 'jv-step: icon', type: 'string', defaultVal: "''", description: 'Icono del marcador (jv-icon); si no, número.' },
      { name: 'jv-step: error / disabled / optional', type: 'boolean', defaultVal: 'false', description: 'Estados del paso.' },
      { name: 'next() / prev() / goTo(v) / reset()', type: 'método', defaultVal: '—', description: 'Navegación programática; devuelven false si no se pudo.' },
    ],
    events: [
      { name: 'jv-step-change', detail: '{ value, index, previousValue, previousIndex }', description: 'Antes de cambiar de paso. Cancelable con preventDefault().' },
    ],
    slots: [{ name: '(default)', description: 'Elementos <jv-step>; el contenido de cada uno se muestra cuando está activo.' }],
  },
  {
    id: 'dropdown',
    tag: 'jv-dropdown',
    title: 'Dropdown',
    category: 'Feedback y Navegación',
    description: 'Menú de acciones con iconos, atajos, submenús, divisores e ítems destructivos. El disparador se puede cambiar.',
    controls: [
      { key: 'label', label: 'Default Trigger Label', type: 'text' },
      { key: 'placement', label: 'Placement', type: 'select', options: ['bottom-start', 'bottom-end'] },
    ],
    defaultArgs: { label: 'Opciones', placement: 'bottom-start' },
    renderPreview: (args, _u, log) => html`
      <div style="min-height:230px;">
        <jv-dropdown
          label=${args.label as string}
          placement=${args.placement as string}
          .items=${[
            { label: 'Editar', value: 'edit', icon: 'pencil', shortcut: 'Ctrl+E' },
            { label: 'Duplicar', value: 'duplicate', icon: 'copy', shortcut: 'Ctrl+D' },
            {
              label: 'Mover a',
              value: 'move',
              icon: 'folder-input',
              children: [
                { label: 'Clientes', value: 'move:clientes' },
                { label: 'Proveedores', value: 'move:proveedores' },
                { label: 'Archivo', value: 'move:archivo', children: [{ label: '2025', value: 'move:2025' }, { label: '2026', value: 'move:2026' }] },
              ],
            },
            { label: '', value: 'div', divider: true },
            { label: 'Eliminar', value: 'delete', icon: 'trash-2', danger: true },
          ]}
          @jv-select=${(e: CustomEvent<{ value: string }>) => log('jv-select', e.detail)}
        ></jv-dropdown>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-dropdown label="${args.label}" placement="${args.placement}" ${lang === 'angular' ? '[items]="menuItems" (jv-select)="onAction($event)"' : ''}></jv-dropdown>`,
    props: [
      { name: 'items', type: 'JvDropdownItem[]', defaultVal: '[]', description: 'Acciones { label, value, icon?, shortcut?, children?, danger?, disabled?, divider? }. children abre un submenú.' },
      { name: 'placement', type: 'bottom-start | bottom-end', defaultVal: 'bottom-start', description: 'Alineación del menú.' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', description: 'No se abre.' },
    ],
    events: [{ name: 'jv-select', detail: '{ value: string, item: JvDropdownItem }', description: 'Al pulsar una opción.' }],
    slots: [{ name: 'trigger', description: 'Botón personalizado que abre el menú.' }],
  },
  {
    id: 'table',
    tag: 'jv-table',
    title: 'Table',
    category: 'Feedback y Navegación',
    description:
      'Tabla de datos con buscador (sin acentos), filtros por columna, orden, paginación, selección y celdas con iconos, badges, avatares y botones de acción. Modo lazy para paginar en servidor.',
    controls: [
      { key: 'searchable', label: 'Buscador', type: 'boolean' },
      { key: 'selectable', label: 'Selección', type: 'select', options: ['none', 'single', 'multiple'] },
      { key: 'columnsMenu', label: 'Menú de columnas', type: 'boolean' },
      { key: 'resizable', label: 'Ancho ajustable', type: 'boolean' },
      { key: 'detail', label: 'Filas desplegables', type: 'boolean' },
      { key: 'pageSize', label: 'Filas por página', type: 'select', options: ['0', '5', '10'] },
      { key: 'loading', label: 'Loading', type: 'boolean' },
      { key: 'compact', label: 'Compact', type: 'boolean' },
      { key: 'striped', label: 'Striped', type: 'boolean' },
    ],
    defaultArgs: { searchable: true, selectable: 'multiple', columnsMenu: true, resizable: true, detail: true, pageSize: '5', loading: false, compact: false, striped: true },
    renderPreview: (args, _u, log) => {
      const columns: JvTableColumn[] = [
        { key: 'cliente', label: 'Cliente', sortable: true, type: 'avatar', pinned: 'left', hideable: false },
        { key: 'plan', label: 'Plan', sortable: true, icon: (r) => (r.plan === 'Enterprise' ? 'gem' : 'package'), iconColor: (r) => (r.plan === 'Enterprise' ? 'var(--jv-primary)' : undefined) },
        { key: 'estado', label: 'Estado', sortable: true, type: 'badge', badge: { Activo: 'success', Revisión: 'warning', Baja: 'danger' } },
        { key: 'sso', label: 'SSO', type: 'boolean', align: 'center' },
        { key: 'mrr', label: 'MRR', type: 'number', sortable: true, footer: 'sum', format: (v) => (typeof v === 'number' ? v.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }) : '') },
        {
          key: 'acciones',
          label: 'Acciones',
          type: 'actions',
          actions: [
            { id: 'ver', label: 'Ver ficha', icon: 'eye' },
            { id: 'editar', label: 'Editar', icon: 'pencil' },
            { id: 'eliminar', label: 'Eliminar', icon: 'trash-2', danger: true, disabled: (r) => r.estado === 'Activo' },
          ],
        },
      ];
      const data = [
        ['Iberia Tech S.L.', 'Enterprise', 'Activo', true, 2400],
        ['Norte Finanzas', 'Business', 'Activo', true, 890],
        ['Grupo Levante', 'Starter', 'Revisión', false, 190],
        ['Logística Ébano', 'Business', 'Activo', false, 640],
        ['Clínica Árbol', 'Starter', 'Baja', false, 0],
        ['Atlántica Energía', 'Enterprise', 'Activo', true, 3100],
        ['Bodegas Sierra', 'Starter', 'Activo', false, 120],
        ['Metalúrgica Duero', 'Business', 'Revisión', true, 720],
      ].map(([cliente, plan, estado, sso, mrr], i) => ({ id: i + 1, cliente, plan, estado, sso, mrr }));
      return html`
        <div style="width:100%;">
          <jv-table
            ?searchable=${Boolean(args.searchable)}
            selectable=${args.selectable as string}
            page-size=${args.pageSize as string}
            .pageSizeOptions=${[5, 10, 25]}
            ?loading=${Boolean(args.loading)}
            ?compact=${Boolean(args.compact)}
            ?striped=${Boolean(args.striped)}
            ?columns-menu=${Boolean(args.columnsMenu)}
            ?resizable=${Boolean(args.resizable)}
            .rowDetail=${args.detail ? (r: Record<string, unknown>) => html`Contrato ${r.plan} de <strong>${r.cliente}</strong>.` : undefined}
            search-placeholder="Buscar cliente, plan…"
            caption="Clientes"
            .columns=${columns}
            .data=${data}
            @jv-row-action=${(e: CustomEvent) => log('jv-row-action', { action: e.detail.action, cliente: e.detail.row.cliente })}
            @jv-selection-change=${(e: CustomEvent) => log('jv-selection-change', e.detail.keys)}
            @jv-sort=${(e: CustomEvent) => log('jv-sort', e.detail)}
            @jv-page=${(e: CustomEvent) => log('jv-page', e.detail)}
          >
            <jv-select
              slot="toolbar"
              placeholder="Todos los estados"
              .options=${[{ label: 'Todos los estados', value: '' }, { label: 'Activo', value: 'Activo' }, { label: 'Revisión', value: 'Revisión' }, { label: 'Baja', value: 'Baja' }]}
              @jv-change=${(e: CustomEvent) => {
                const table = (e.target as HTMLElement).closest('jv-table') as HTMLElement & { filters: Record<string, unknown> };
                table.filters = { ...table.filters, estado: e.detail.value };
              }}
            ></jv-select>
            <jv-button slot="toolbar-end" variant="primary" size="sm"><jv-icon slot="prefix" name="plus" size="sm"></jv-icon>Nuevo cliente</jv-button>
            <jv-button slot="bulk-actions" variant="ghost" size="sm"><jv-icon slot="prefix" name="download" size="sm"></jv-icon>Exportar</jv-button>
          </jv-table>
        </div>
      `;
    },
    getCode: (_args, lang) =>
      lang === 'angular'
        ? `<jv-table searchable selectable="multiple" page-size="10"
  [columns]="columnas" [data]="clientes"
  (jv-row-action)="onAccion($event.detail)">
  <jv-select slot="toolbar" [options]="estados" (jv-change)="filtrar($event)"></jv-select>
  <jv-button slot="toolbar-end">Nuevo</jv-button>
</jv-table>

columnas: JvTableColumn[] = [
  { key: 'cliente', label: 'Cliente', type: 'avatar', sortable: true },
  { key: 'estado', label: 'Estado', type: 'badge', badge: { Activo: 'success', Baja: 'danger' } },
  { key: 'mrr', label: 'MRR', type: 'number', format: (v) => euros(v) },
  { key: 'acciones', label: 'Acciones', type: 'actions', actions: [
    { id: 'editar', label: 'Editar', icon: 'pencil' },
    { id: 'eliminar', label: 'Eliminar', icon: 'trash-2', danger: true },
  ]},
];`
        : `<jv-table searchable selectable="multiple" page-size="10"></jv-table>
<script type="module">
  const t = document.querySelector('jv-table');
  t.columns = [/* … */];
  t.data = clientes;
  t.addEventListener('jv-row-action', (e) => console.log(e.detail.action, e.detail.row));
</script>`,
    props: [
      { name: 'columns', type: 'JvTableColumn[]', defaultVal: '[]', description: 'key, label, type (text | number | badge | boolean | avatar | actions), sortable, align, width, icon, iconColor, format, badge, actions, render.' },
      { name: 'data', type: 'Record<string, unknown>[]', defaultVal: '[]', description: 'Filas. Las claves admiten rutas con puntos.' },
      { name: 'searchable / query', type: 'boolean / string', defaultVal: 'false / \'\'', description: 'Buscador global (ignora mayúsculas y acentos).' },
      { name: 'filters', type: 'Record<string, valor | valor[] | predicado>', defaultVal: '{}', description: 'Filtros por columna combinados con AND.' },
      { name: 'page-size / page', type: 'number', defaultVal: '0 / 1', description: 'Paginación (0 = sin paginar).' },
      { name: 'selectable / selectedKeys', type: "'none' | 'single' | 'multiple' / unknown[]", defaultVal: "'none' / []", description: 'Selección por la clave row-key (por defecto id).' },
      { name: 'columns-menu / hiddenColumns', type: 'boolean / string[]', defaultVal: 'false / []', description: 'Botón para elegir columnas y claves ocultas. hideable: false impide ocultar una.' },
      { name: 'resizable / columnWidths', type: 'boolean / Record<string, number>', defaultVal: 'false / {}', description: 'Ancho ajustable con el ratón o las flechas. Doble clic vuelve al automático.' },
      { name: 'columna: pinned', type: "'left' | 'right'", defaultVal: '—', description: 'Columna fija al desplazar en horizontal.' },
      { name: 'columna: footer', type: "'sum' | 'avg' | 'min' | 'max' | 'count' | (filas) => contenido", defaultVal: '—', description: 'Pie con totales de todas las páginas.' },
      { name: 'rowDetail / rowExpandable / expandedKeys', type: 'función / función / unknown[]', defaultVal: '—', description: 'Contenido desplegable bajo cada fila, qué filas lo tienen y cuáles están abiertas.' },
      { name: 'clickable-rows', type: 'boolean', defaultVal: 'false', description: 'Filas accesibles con Tab; Enter emite jv-row-click.' },
      { name: 'exportCsv(nombre, { selected })', type: 'método', defaultVal: "'datos.csv'", description: 'Descarga el resultado actual o la selección, listo para Excel.' },
      { name: 'loading', type: 'boolean', defaultVal: 'false', description: 'Esqueletos de carga.' },
      { name: 'lazy / total-records', type: 'boolean / number', defaultVal: 'false / 0', description: 'Datos en servidor: emite jv-query y no procesa en cliente.' },
      { name: 'max-height', type: 'string', defaultVal: "''", description: 'Altura máxima con scroll y cabecera fija.' },
      { name: 'striped / hoverable / compact', type: 'boolean', defaultVal: 'true / true / false', description: 'Opciones visuales.' },
    ],
    events: [
      { name: 'jv-row-action', detail: '{ action, row, index }', description: 'Botón de acción de una fila.' },
      { name: 'jv-row-click', detail: '{ row, index }', description: 'Clic en una fila.' },
      { name: 'jv-selection-change', detail: '{ keys, rows }', description: 'Cambio de selección.' },
      { name: 'jv-sort', detail: "{ key, direction }", description: 'Cambio de orden.' },
      { name: 'jv-filter', detail: '{ query, filters }', description: 'Cambio de búsqueda.' },
      { name: 'jv-page', detail: '{ page, pageSize }', description: 'Cambio de página o tamaño.' },
      { name: 'jv-query', detail: '{ query, filters, sortKey, sortDir, page, pageSize }', description: 'Modo lazy: estado completo para pedir datos al servidor.' },
    ],
    slots: [
      { name: 'toolbar', description: 'Filtros junto al buscador.' },
      { name: 'toolbar-end', description: 'Acciones a la derecha (p. ej. «Nuevo»).' },
      { name: 'bulk-actions', description: 'Acciones sobre la selección.' },
      { name: 'empty', description: 'Estado vacío personalizado.' },
    ],
  },
  {
    id: 'paginator',
    tag: 'jv-paginator',
    title: 'Paginator',
    category: 'Feedback y Navegación',
    description: 'Paginador independiente (lo usa la tabla, pero sirve para cualquier listado): rango visible, elipsis estable y selector de filas.',
    controls: [
      { key: 'total', label: 'Total', type: 'select', options: ['0', '8', '57', '230', '5000'] },
      { key: 'pageSize', label: 'Page size', type: 'select', options: ['10', '25', '50'] },
    ],
    defaultArgs: { total: '230', pageSize: '10' },
    renderPreview: (args, _u, log) => html`
      <div style="width:100%;">
        <jv-paginator total=${args.total as string} page-size=${args.pageSize as string} @jv-page=${(e: CustomEvent) => log('jv-page', e.detail)}></jv-paginator>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-paginator total="${args.total}" page-size="${args.pageSize}"${lang === 'angular' ? ' [page]="pagina" (jv-page)="cargar($event.detail)"' : ''}></jv-paginator>`,
    props: [
      { name: 'total', type: 'number', defaultVal: '0', description: 'Número total de registros.' },
      { name: 'page', type: 'number', defaultVal: '1', description: 'Página actual (empieza en 1).' },
      { name: 'page-size', type: 'number', defaultVal: '10', description: 'Registros por página.' },
      { name: 'page-size-options', type: 'number[]', defaultVal: '[10, 25, 50]', description: 'Opciones del selector; vacío para ocultarlo.' },
      { name: 'hide-summary', type: 'boolean', defaultVal: 'false', description: 'Oculta «1–10 de 230».' },
    ],
    events: [{ name: 'jv-page', detail: '{ page, pageSize }', description: 'Al cambiar de página o de tamaño.' }],
    slots: [],
  },
];
