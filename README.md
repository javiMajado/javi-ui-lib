# @javimajado1/jv-ui

[![npm](https://img.shields.io/npm/v/@javimajado1/jv-ui)](https://www.npmjs.com/package/@javimajado1/jv-ui) [![license](https://img.shields.io/npm/l/@javimajado1/jv-ui)](./LICENSE)

Librería de Web Components (**Lit + TypeScript + CSS Variables**) con estética **Corporate B2B SaaS** (Índigo Profundo & Teal), modo **Claro y Oscuro** desde el día 1 y cero dependencias de frameworks CSS externos. Reutilizable en **Angular**, React, Vue o HTML puro.

## Instalación

Requiere **Node.js 22.12 o superior** (recomendado Node 24 LTS).

```bash
npm install @javimajado1/jv-ui
```

## Fuentes

La librería está diseñada con **Inter** (texto) y **JetBrains Mono** (código). Se incluyen en el paquete, autoalojadas: sin peticiones a Google Fonts (mejor para el RGPD y sin depender de un tercero).

```css
@import '@javimajado1/jv-ui/tokens.css';
@import '@javimajado1/jv-ui/fonts.css';   /* opcional */
```

- Fuentes variables (pesos 100–900) en woff2, solo juegos `latin` y `latin-ext`. Una página típica descarga unos 48 kB de Inter, y 40 kB más si usa la monoespaciada.
- `font-display: swap`: el texto se ve al instante con la fuente del sistema y cambia cuando Inter está lista.
- Si no importas `fonts.css`, los componentes usan Inter si ya está en el sistema o la cargas tú, y si no, la fuente del sistema.
- Licencia: SIL Open Font License 1.1 (en `dist/fonts/`).

## Sistema de Diseño (Tokens)

- **Primario (Índigo Profundo):** `--jv-primary` (`#4338ca` / Dark `#4f46e5`)
- **Secundario (Teal Corporativo):** `--jv-secondary` (`#0f766e` / Dark `#0d9488`)
- **Acento:** `--jv-accent` (`#2563eb` / Dark `#3b82f6`)
- **Bordes:** `--jv-border-width: 1px`, `--jv-border-color` (`#e2e8f0` / Dark `#334155`), radios `6px` / `8px` / `12px`
- **Sombras:** multicapa suaves y discretas (`--jv-shadow-sm`, `--jv-shadow-md`, `--jv-shadow-lg`)

Cambiar de tema en tiempo de ejecución:

```ts
import { setTheme, toggleTheme } from '@javimajado1/jv-ui';

setTheme('dark'); // 'light' | 'dark' | 'system'
toggleTheme();
```

## Iconos

`<jv-icon>` pinta iconos SVG en línea con `currentColor`: heredan el color y el tamaño del texto. Usa la colección de [Lucide](https://lucide.dev/icons) (más de 2.500 iconos, licencia ISC).

```html
<jv-icon name="bell"></jv-icon>
<jv-icon name="circle-check" size="lg" label="Completado"></jv-icon>
<jv-button><jv-icon slot="prefix" name="download" size="sm"></jv-icon>Exportar</jv-button>
```

- `size`: `xs` 12px, `sm` 16px, `md` 20px (por defecto), `lg` 24px, `xl` 32px, un número en px o cualquier longitud CSS.
- `label`: si lo pones, el icono se anuncia a lectores de pantalla; si no, es decorativo.
- Los iconos que usan los propios componentes (check, x, chevrons, flechas, alertas…) vienen ya registrados.

**Registrar solo los que uses** (recomendado; el bundler descarta el resto):

```ts
import { registerIcons } from '@javimajado1/jv-ui';
import { Bell, Download, CircleCheck } from 'lucide';

registerIcons({ Bell, Download, CircleCheck }); // name="bell", "download", "circle-check"
```

**Registrar todos** (prototipos o uso desde CDN):

```ts
import { registerAllIcons } from '@javimajado1/jv-ui/icons';
registerAllIcons();
```

**Usar otro set de iconos** (Material, el de tu empresa…) con un resolver:

```ts
import { addIconResolver } from '@javimajado1/jv-ui';
addIconResolver((name) => misIconos[name]); // formato [tag, attrs][] sobre un viewBox 24x24
```

## Gráficos

Dos piezas, según lo que necesites:

- **`<jv-sparkline>`** (incluida en el paquete, sin dependencias): mini gráfico SVG para tarjetas y tablas.
- **`<jv-chart>`** (entrada aparte, sobre [Chart.js](https://www.chartjs.org/)): barras, líneas, áreas, tartas, donuts, radar, polar y gráficos mixtos, con el tema de jv-ui aplicado y cambio automático claro/oscuro.

```bash
npm install chart.js   # solo si usas <jv-chart>
```

```ts
import '@javimajado1/jv-ui/charts';
```

```html
<jv-sparkline values="12,18,15,22,27,31" type="area" show-last></jv-sparkline>

<jv-chart type="bar" value-format="currency" height="320px" label="Ingresos mensuales"></jv-chart>
<script type="module">
  document.querySelector('jv-chart').data = {
    labels: ['Ene', 'Feb', 'Mar'],
    datasets: [
      { label: 'Ingresos', data: [42000, 48000, 51000] },
      { label: 'Objetivo', data: [45000, 47000, 50000], type: 'line' },
    ],
  };
</script>
```

- Los colores salen de la paleta `--jv-chart-1` … `--jv-chart-8` (con versión oscura). También puedes usar `var(--jv-…)` en los colores de un dataset y seguirán al tema.
- `value-format="number | currency | percent"` formatea ejes y tooltips en español; `stacked`, `horizontal` y `area` cubren las variantes habituales.
- Las `options` de Chart.js que pases se mezclan por encima de las de jv-ui. Evento `jv-chart-click` con la serie y el punto pulsados.

## Storybook / Explorador de Componentes y Scripts

```bash
npm install
npm run storybook   # Abre el explorador interactivo estilo Storybook + Guía de Instalación
npm run build       # Compila la librería en dist/
npm run build:docs  # Genera la web estática de documentación en docs-dist/
npm run pack:lib    # Compila y genera el paquete .tgz listo para instalar en tus webs
```

> Consulta la guía paso a paso completa en [docs/GUIA_INSTALACION.md](./docs/GUIA_INSTALACION.md).

## Integración en Angular (16–19+)

1. Instala el paquete (o enlázalo localmente con `npm link` / monorepo / `file:../ui-javi-lib`):

```bash
npm install @javimajado1/jv-ui
```

2. Importa los estilos de tokens en `src/styles.css` (o `angular.json`):

```css
@import '@javimajado1/jv-ui/tokens.css';
@import '@javimajado1/jv-ui/fonts.css'; /* Inter y JetBrains Mono autoalojadas (opcional) */
```

3. Registra los componentes una vez en `src/main.ts` (o donde prefieras):

```ts
import '@javimajado1/jv-ui';
```

4. Habilita `CUSTOM_ELEMENTS_SCHEMA` en tus componentes standalone (o módulo):

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  selector: 'app-demo',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <jv-card title="Hola desde Angular">
      <jv-input
        label="Usuario"
        [value]="username"
        (jv-input)="username = $any($event).detail.value"
      ></jv-input>
      <jv-button variant="primary" (jv-click)="guardar()">Guardar</jv-button>
    </jv-card>
  `,
})
export class DemoComponent {
  username = '';
  guardar() {
    console.log(this.username);
  }
}
```

5. **(Opcional) Directiva `ControlValueAccessor` para `formControlName` / `[(ngModel)]`:**

```ts
import { Directive, ElementRef, forwardRef, HostListener, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: 'jv-input[formControlName], jv-input[ngModel], jv-textarea[formControlName], jv-select[formControlName], jv-radio-group[formControlName]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JvValueAccessorDirective),
      multi: true,
    },
  ],
})
export class JvValueAccessorDirective implements ControlValueAccessor {
  private el = inject(ElementRef<HTMLElement & { value: string; disabled: boolean }>);
  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string | null): void {
    this.el.nativeElement.value = val ?? '';
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled;
  }

  @HostListener('jv-input', ['$event'])
  @HostListener('jv-change', ['$event'])
  handleValue(event: CustomEvent<{ value: string }>) {
    this.onChange(event.detail?.value ?? '');
  }

  @HostListener('focusout')
  handleBlur() {
    this.onTouched();
  }
}
```

## Catálogo de Componentes

- **Fundamentos:** `<jv-icon>`, `<jv-button>`, `<jv-badge>`, `<jv-avatar>`, `<jv-spinner>`, `<jv-divider>`
- **Formularios:** `<jv-input>`, `<jv-textarea>`, `<jv-select>`, `<jv-checkbox>`, `<jv-switch>`, `<jv-radio-group>`, `<jv-radio>`
- **Layout y Superficies:** `<jv-card>`, `<jv-modal>`, `<jv-drawer>`, `<jv-tabs>`, `<jv-tab>`, `<jv-tab-panel>`, `<jv-accordion>`, `<jv-accordion-item>`, `<jv-stepper>`, `<jv-step>`
- **Feedback y Navegación:** `<jv-alert>`, `jvToast()`, `jvConfirm()`, `<jv-tooltip>`, `<jv-dropdown>`, `<jv-table>` (buscador, filtros, paginación, selección, celdas con iconos y acciones), `<jv-paginator>`
- **Gráficos:** `<jv-chart>` (Chart.js, entrada `@javimajado1/jv-ui/charts`), `<jv-sparkline>`
