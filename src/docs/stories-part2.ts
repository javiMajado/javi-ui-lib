import { html } from 'lit';
import { jvToast } from '../components/alert/jv-alert.js';
import type { ComponentStory } from './types.js';

export const LAYOUT_AND_FEEDBACK_STORIES: ComponentStory[] = [
  {
    id: 'card',
    tag: 'jv-card',
    title: 'Card',
    category: 'Layout y Superficies',
    description: 'Contenedor de superficie con cabecera, pie opcional, variantes de tono y modo interactivo.',
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'variant', label: 'Variant', type: 'select', options: ['surface', 'alt', 'accent', 'primary'] },
      { key: 'padding', label: 'Padding', type: 'select', options: ['none', 'sm', 'md', 'lg'] },
      { key: 'interactive', label: 'Interactive', type: 'boolean' },
    ],
    defaultArgs: {
      title: 'Informe Trimestral Q4',
      subtitle: 'Actualizado hace 5 minutos',
      variant: 'surface',
      padding: 'md',
      interactive: true,
    },
    renderPreview: (args) => html`
      <div style="width:100%;max-width:420px;">
        <jv-card
          title=${args.title as string}
          subtitle=${args.subtitle as string}
          variant=${args.variant as string}
          padding=${args.padding as string}
          ?interactive=${Boolean(args.interactive)}
        >
          <p style="margin:0;line-height:1.55;">
            Métricas consolidadas de rendimiento, conversión y SLA operativo listas para exportar.
          </p>
          <div slot="footer" style="display:flex;justify-content:flex-end;gap:0.5rem;">
            <jv-button size="sm" variant="neutral">Ver detalle</jv-button>
          </div>
        </jv-card>
      </div>
    `,
    getCode: (args) =>
      `<jv-card title="${args.title}" subtitle="${args.subtitle}" variant="${args.variant}" padding="${args.padding}"${args.interactive ? ' interactive' : ''}>\n  Contenido de la tarjeta.\n  <div slot="footer"><jv-button size="sm">Acción</jv-button></div>\n</jv-card>`,
    props: [
      { name: 'variant', type: 'surface | alt | accent | primary', defaultVal: 'surface', description: 'Fondo de la tarjeta.' },
      { name: 'padding', type: 'none | sm | md | lg', defaultVal: 'md', description: 'Relleno interior del cuerpo.' },
      { name: 'interactive', type: 'boolean', defaultVal: 'false', description: 'Elevación sutil al hacer hover.' },
    ],
    events: [],
    slots: [
      { name: '(default)', description: 'Cuerpo principal.' },
      { name: 'header / header-actions', description: 'Cabecera personalizada y acciones a la derecha.' },
      { name: 'footer', description: 'Pie con separación superior.' },
    ],
  },
  {
    id: 'modal',
    tag: 'jv-modal',
    title: 'Modal',
    category: 'Layout y Superficies',
    description: 'Diálogo modal centrado con backdrop difuminado, cierre por Escape y tamaños configurables.',
    controls: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'closeOnBackdrop', label: 'Close on backdrop', type: 'boolean' },
    ],
    defaultArgs: {
      title: 'Confirmar publicación',
      size: 'md',
      closeOnBackdrop: true,
      open: false,
    },
    renderPreview: (args, updateArg, log) => html`
      <div>
        <jv-button variant="primary" @jv-click=${() => updateArg('open', true)}>
          Abrir Modal
        </jv-button>
        <jv-modal
          title=${args.title as string}
          size=${args.size as string}
          ?open=${Boolean(args.open)}
          ?close-on-backdrop=${Boolean(args.closeOnBackdrop)}
          @jv-close=${(e: CustomEvent<{ reason: string }>) => {
            updateArg('open', false);
            log('jv-close', e.detail);
          }}
        >
          <p style="margin:0;">¿Deseas desplegar la versión <strong>v1.2.0</strong> en producción?</p>
          <div slot="footer" style="display:flex;gap:0.5rem;">
            <jv-button variant="neutral" @jv-click=${() => updateArg('open', false)}>Cancelar</jv-button>
            <jv-button
              variant="primary"
              @jv-click=${() => {
                updateArg('open', false);
                log('confirm', { action: 'deploy' });
              }}
            >
              Confirmar
            </jv-button>
          </div>
        </jv-modal>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-modal title="${args.title}" size="${args.size}" ${lang === 'angular' ? '[open]="isOpen" (jv-close)="isOpen = false"' : 'open'}>\n  Contenido del modal.\n  <div slot="footer">\n    <jv-button variant="primary">Aceptar</jv-button>\n  </div>\n</jv-modal>`,
    props: [
      { name: 'open', type: 'boolean', defaultVal: 'false', description: 'Controla si el modal está visible.' },
      { name: 'size', type: 'sm | md | lg', defaultVal: 'md', description: 'Anchura máxima del diálogo.' },
      { name: 'close-on-backdrop / close-on-escape', type: 'boolean', defaultVal: 'true', description: 'Permite cerrar con clic fuera o Esc.' },
    ],
    events: [{ name: 'jv-close', detail: "{ reason: 'button' | 'backdrop' | 'escape' }", description: 'Al cerrarse el modal.' }],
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
    description: 'Pestañas estilo segmented-control con paneles sincronizados automáticamente.',
    controls: [{ key: 'value', label: 'Active Tab', type: 'select', options: ['general', 'seguridad', 'facturacion'] }],
    defaultArgs: { value: 'general' },
    renderPreview: (args, updateArg, log) => html`
      <div style="width:100%;max-width:520px;">
        <jv-tabs
          value=${args.value as string}
          @jv-change=${(e: CustomEvent<{ value: string }>) => {
            updateArg('value', e.detail.value);
            log('jv-change', e.detail);
          }}
        >
          <jv-tab slot="tab" name="general">General</jv-tab>
          <jv-tab slot="tab" name="seguridad">Seguridad</jv-tab>
          <jv-tab slot="tab" name="facturacion">Facturación</jv-tab>

          <jv-tab-panel name="general">Configuración general de la organización y dominio corporativo.</jv-tab-panel>
          <jv-tab-panel name="seguridad">Políticas SSO, SAML 2.0 y rotación de claves API.</jv-tab-panel>
          <jv-tab-panel name="facturacion">Historial de facturas, método de pago y centro de costes.</jv-tab-panel>
        </jv-tabs>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-tabs value="${args.value}"${lang === 'angular' ? ' (jv-change)="tab = $any($event).detail.value"' : ''}>\n  <jv-tab slot="tab" name="general">General</jv-tab>\n  <jv-tab slot="tab" name="seguridad">Seguridad</jv-tab>\n  <jv-tab-panel name="general">Contenido General</jv-tab-panel>\n  <jv-tab-panel name="seguridad">Contenido Seguridad</jv-tab-panel>\n</jv-tabs>`,
    props: [{ name: 'value', type: 'string', defaultVal: "''", description: 'Nombre (`name`) de la pestaña activa.' }],
    events: [{ name: 'jv-change', detail: '{ value: string }', description: 'Al cambiar de pestaña.' }],
    slots: [
      { name: 'tab', description: 'Elementos `<jv-tab>`.' },
      { name: '(default)', description: 'Paneles `<jv-tab-panel>`.' },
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
    description: 'Menú contextual desplegable con divisores, ítems destructivos y trigger personalizable.',
    controls: [
      { key: 'label', label: 'Default Trigger Label', type: 'text' },
      { key: 'placement', label: 'Placement', type: 'select', options: ['bottom-start', 'bottom-end'] },
    ],
    defaultArgs: { label: 'Opciones', placement: 'bottom-start' },
    renderPreview: (args, _u, log) => html`
      <div style="min-height:175px;">
        <jv-dropdown
          label=${args.label as string}
          placement=${args.placement as string}
          .items=${[
            { label: 'Editar', value: 'edit' },
            { label: 'Duplicar', value: 'duplicate' },
            { label: '', value: 'div', divider: true },
            { label: 'Eliminar', value: 'delete', danger: true },
          ]}
          @jv-select=${(e: CustomEvent<{ value: string }>) => log('jv-select', e.detail)}
        ></jv-dropdown>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-dropdown label="${args.label}" placement="${args.placement}" ${lang === 'angular' ? '[items]="menuItems" (jv-select)="onAction($event)"' : ''}></jv-dropdown>`,
    props: [
      { name: 'items', type: 'JvDropdownItem[]', defaultVal: '[]', description: 'Lista de acciones { label, value, danger?, disabled?, divider? }.' },
      { name: 'placement', type: 'bottom-start | bottom-end', defaultVal: 'bottom-start', description: 'Alineación del menú.' },
    ],
    events: [{ name: 'jv-select', detail: '{ value: string, item: JvDropdownItem }', description: 'Al pulsar una opción.' }],
    slots: [{ name: 'trigger', description: 'Botón personalizado que abre el menú.' }],
  },
  {
    id: 'table',
    tag: 'jv-table',
    title: 'Table',
    category: 'Feedback y Navegación',
    description: 'Tabla de datos corporativa con ordenación por columnas, rayado alterno y eventos de fila.',
    controls: [
      { key: 'striped', label: 'Striped', type: 'boolean' },
      { key: 'hoverable', label: 'Hoverable', type: 'boolean' },
      { key: 'compact', label: 'Compact', type: 'boolean' },
    ],
    defaultArgs: { striped: true, hoverable: true, compact: false },
    renderPreview: (args, _u, log) => html`
      <div style="width:100%;">
        <jv-table
          ?striped=${Boolean(args.striped)}
          ?hoverable=${Boolean(args.hoverable)}
          ?compact=${Boolean(args.compact)}
          .columns=${[
            { key: 'cliente', label: 'Cliente', sortable: true },
            { key: 'plan', label: 'Plan', sortable: true },
            { key: 'estado', label: 'Estado', sortable: true, align: 'center' },
            { key: 'mrr', label: 'MRR (€)', sortable: true, align: 'right' },
          ]}
          .data=${[
            { cliente: 'Iberia Tech S.L.', plan: 'Enterprise', estado: 'Activo', mrr: 2400 },
            { cliente: 'Norte Finanzas', plan: 'Business Pro', estado: 'Activo', mrr: 890 },
            { cliente: 'Grupo Levante', plan: 'Starter', estado: 'Revisión', mrr: 190 },
          ]}
          @jv-sort=${(e: CustomEvent) => log('jv-sort', e.detail)}
          @jv-row-click=${(e: CustomEvent) => log('jv-row-click', e.detail)}
        ></jv-table>
      </div>
    `,
    getCode: (args, lang) =>
      `<jv-table${args.striped ? ' striped' : ''}${args.hoverable ? ' hoverable' : ''}${args.compact ? ' compact' : ''} ${lang === 'angular' ? '[columns]="cols" [data]="rows" (jv-row-click)="onRow($event)"' : ''}></jv-table>`,
    props: [
      { name: 'columns', type: 'JvTableColumn[]', defaultVal: '[]', description: 'Definición de columnas { key, label, sortable?, align? }.' },
      { name: 'data', type: 'Record<string, unknown>[]', defaultVal: '[]', description: 'Filas de datos.' },
      { name: 'striped / hoverable / compact', type: 'boolean', defaultVal: 'true / true / false', description: 'Opciones visuales.' },
    ],
    events: [
      { name: 'jv-sort', detail: "{ key: string, direction: 'asc' | 'desc' }", description: 'Al ordenar por una columna.' },
      { name: 'jv-row-click', detail: '{ row, index }', description: 'Al hacer clic en una fila.' },
    ],
    slots: [],
  },
];
