import { LitElement, css, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { baseStyles } from '../styles/shared.js';
import { jvToast } from '../components/alert/jv-alert.js';

@customElement('jv-docs-install')
export class JvDocsInstall extends LitElement {
  static styles = [
    baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .hero {
        padding: 1.5rem;
        background: var(--jv-surface);
        border: 1px solid var(--jv-border-color);
        border-radius: var(--jv-radius-lg);
        box-shadow: var(--jv-shadow-sm);
      }

      h2 {
        margin: 0 0 0.4rem;
        font-size: 1.35rem;
        font-weight: 700;
        letter-spacing: -0.02em;
      }

      .lead {
        margin: 0;
        color: var(--jv-ink-muted);
        font-size: 0.9375rem;
        line-height: 1.55;
      }

      .code-box {
        position: relative;
        background: #0f172a;
        color: #e2e8f0;
        border: 1px solid var(--jv-border-color);
        border-radius: var(--jv-radius-md);
        padding: 1rem 1.125rem;
        font-family: var(--jv-font-mono);
        font-size: 0.8125rem;
        line-height: 1.6;
        overflow-x: auto;
        margin: 0.5rem 0 0;
      }

      .code-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 0.75rem;
      }

      .code-label {
        font-size: 0.78rem;
        font-weight: 600;
        color: var(--jv-ink-muted);
      }

      .step-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .step-title {
        margin: 0 0 0.35rem;
        font-size: 0.95rem;
        font-weight: 600;
      }

      .step-desc {
        margin: 0;
        font-size: 0.875rem;
        color: var(--jv-ink-muted);
        line-height: 1.5;
      }
    `,
  ];

  private copy(code: string, label: string) {
    navigator.clipboard?.writeText(code);
    jvToast({ title: 'Copiado', message: `${label} copiado al portapapeles.`, variant: 'success', duration: 2200 });
  }

  private renderCodeBlock(label: string, code: string) {
    return html`
      <div class="code-header">
        <span class="code-label">${label}</span>
        <jv-button size="sm" variant="ghost" @jv-click=${() => this.copy(code, label)}>Copiar</jv-button>
      </div>
      <pre class="code-box"><code>${code}</code></pre>
    `;
  }

  render() {
    const packCmd = `npm run pack:lib\n# En tu proyecto web:\nnpm install ../ui-javi-lib/javimajado1-jv-ui-0.1.0.tgz`;
    const linkCmd = `# En ui-javi-lib:\nnpm run build && npm link\n\n# En tu web:\nnpm link @javimajado1/jv-ui`;
    const gitCmd = `npm install git+https://github.com/javiMajado/javi-ui-lib.git#v0.1.0`;

    const angularStyles = `@import '@javimajado1/jv-ui/tokens.css';\n@import '@javimajado1/jv-ui/fonts.css'; /* Inter y JetBrains Mono autoalojadas (opcional) */`;
    const angularMain = `import '@javimajado1/jv-ui';`;
    const angularComponent = `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { jvToast } from '@javimajado1/jv-ui';

@Component({
  selector: 'app-ejemplo',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <jv-card title="Panel Corporativo">
      <jv-input
        label="Nombre"
        [value]="nombre"
        (jv-input)="nombre = $any($event).detail.value"
      ></jv-input>
      <div slot="footer">
        <jv-button variant="primary" (jv-click)="guardar()">Guardar</jv-button>
      </div>
    </jv-card>
  \`,
})
export class EjemploComponent {
  nombre = '';
  guardar() {
    jvToast({ title: 'Guardado', message: this.nombre, variant: 'success' });
  }
}`;

    const reactCode = `import '@javimajado1/jv-ui/tokens.css';
import '@javimajado1/jv-ui/fonts.css';
import '@javimajado1/jv-ui';

export function App() {
  return (
    <jv-card title="React App">
      <jv-button variant="primary">Acción</jv-button>
    </jv-card>
  );
}`;

    const htmlCode = `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@javimajado1/jv-ui@0.2.0/dist/tokens.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@javimajado1/jv-ui@0.2.0/dist/fonts.css" />
<script type="module">
  // jsDelivr resuelve lit y lucide automáticamente con /+esm
  import 'https://cdn.jsdelivr.net/npm/@javimajado1/jv-ui@0.2.0/+esm';
  // Opcional: toda la colección de iconos
  import { registerAllIcons } from 'https://cdn.jsdelivr.net/npm/@javimajado1/jv-ui@0.2.0/dist/icons.js/+esm';
  registerAllIcons();
</script>

<jv-button variant="primary">Hola mundo</jv-button>`;

    const themeCode = `import { setTheme, toggleTheme } from '@javimajado1/jv-ui';

setTheme('dark'); // 'light' | 'dark' | 'system'
toggleTheme();

/* Personalización CSS en tu app (después de tokens.css):
:root {
  --jv-primary: #1e3a8a;
  --jv-secondary: #0f766e;
  --jv-radius-md: 6px;
} */`;

    return html`
      <div class="hero">
        <h2>Guía de Instalación en tus Webs</h2>
        <p class="lead">
          <code>@javimajado1/jv-ui</code> se distribuye como Web Components estándar con cero dependencias CSS externas.
          Instálala en proyectos <strong>Angular</strong>, <strong>React</strong>, <strong>Vue</strong> o <strong>HTML estático</strong> en menos de 2 minutos.
        </p>
      </div>

      <jv-card title="1. Instalar el paquete en tu proyecto" subtitle="Elige el método según tu flujo de trabajo">
        <jv-tabs value="tgz">
          <jv-tab slot="tab" name="tgz">Paquete local (.tgz)</jv-tab>
          <jv-tab slot="tab" name="link">Desarrollo en vivo (npm link)</jv-tab>
          <jv-tab slot="tab" name="git">Repositorio Git</jv-tab>

          <jv-tab-panel name="tgz">
            <p class="step-desc">Genera un archivo instalable en local sin necesidad de publicar en npm:</p>
            ${this.renderCodeBlock('Terminal', packCmd)}
          </jv-tab-panel>
          <jv-tab-panel name="link">
            <p class="step-desc">Ideal si quieres editar componentes en <code>ui-javi-lib</code> y ver cambios en tu web al instante:</p>
            ${this.renderCodeBlock('Terminal', linkCmd)}
          </jv-tab-panel>
          <jv-tab-panel name="git">
            <p class="step-desc">Instala una versión etiquetada directamente desde GitHub/GitLab:</p>
            ${this.renderCodeBlock('Terminal', gitCmd)}
          </jv-tab-panel>
        </jv-tabs>
      </jv-card>

      <jv-card title="2. Integración por Framework" subtitle="Ejemplos listos para copiar">
        <jv-tabs value="angular">
          <jv-tab slot="tab" name="angular">Angular (16–19+)</jv-tab>
          <jv-tab slot="tab" name="react">React / Next.js</jv-tab>
          <jv-tab slot="tab" name="html">HTML puro</jv-tab>

          <jv-tab-panel name="angular">
            <div class="step-list">
              <div>
                <h4 class="step-title">Paso A — Importar tokens en <code>src/styles.css</code></h4>
                ${this.renderCodeBlock('src/styles.css', angularStyles)}
              </div>
              <div>
                <h4 class="step-title">Paso B — Registrar componentes en <code>src/main.ts</code></h4>
                ${this.renderCodeBlock('src/main.ts', angularMain)}
              </div>
              <div>
                <h4 class="step-title">Paso C — Usar con <code>CUSTOM_ELEMENTS_SCHEMA</code></h4>
                <p class="step-desc">Consulta <code>docs/GUIA_INSTALACION.md</code> para ver también la directiva <code>ControlValueAccessor</code> para <code>formControlName</code>.</p>
                ${this.renderCodeBlock('ejemplo.component.ts', angularComponent)}
              </div>
            </div>
          </jv-tab-panel>

          <jv-tab-panel name="react">
            ${this.renderCodeBlock('App.tsx', reactCode)}
          </jv-tab-panel>

          <jv-tab-panel name="html">
            ${this.renderCodeBlock('index.html', htmlCode)}
          </jv-tab-panel>
        </jv-tabs>
      </jv-card>

      <jv-card title="3. Dark Mode y personalización por proyecto" subtitle="Sobrescribe solo las variables CSS que necesites">
        ${this.renderCodeBlock('theme.ts / styles.css', themeCode)}
      </jv-card>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-docs-install': JvDocsInstall;
  }
}
