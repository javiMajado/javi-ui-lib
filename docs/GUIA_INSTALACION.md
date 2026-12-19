# Guía de Instalación y Uso de `jv-ui-kit`

Esta guía explica cómo instalar y utilizar **`jv-ui-kit`** en tus proyectos web (especialmente **Angular**, y también **React**, **Vue** o **HTML puro**), tanto en desarrollo local como en repositorios privados o npm.

---

## 1. Cómo instalar la librería en tus webs

> Requisitos: **Node.js 22.12 o superior** (recomendado Node 24 LTS).

### Opción recomendada — Desde npm
```bash
npm install jv-ui-kit
```

### Opción A — Instalación local con `.tgz` (para probar cambios sin publicar)
En la carpeta de `ui-javi-lib`, genera el paquete distribuible:

```bash
npm run pack:lib
```

Esto compila `dist/` y genera un archivo `jv-ui-kit-0.3.0.tgz`. Luego, en la carpeta de tu proyecto web (por ejemplo tu app Angular):

```bash
npm install ../ui-javi-lib/jv-ui-kit-0.3.0.tgz
```

> Cada vez que actualices la librería, vuelve a ejecutar `npm run pack:lib` y reinstala el `.tgz` (o usa la Opción B).

### Opción B — Enlace local en vivo (`npm link`) para desarrollar en paralelo
1. En `ui-javi-lib`:
   ```bash
   npm run build
   npm link
   ```
2. En tu proyecto consumidor:
   ```bash
   npm link jv-ui-kit
   ```

### Opción C — Desde un repositorio Git (GitHub / GitLab / Bitbucket)
Sube `ui-javi-lib` a Git (incluyendo `dist/` o con script `prepare`) e instala directamente desde la URL del repo o tag:

```bash
npm install git+https://github.com/javiMajado/javi-ui-lib.git#v1.0.0
```

---

## 2. Configuración en Angular (16, 17, 18, 19+)

### Paso 1: Importar los Design Tokens (estilos globales)
En el archivo `src/styles.css` (o `src/styles.scss`) de tu proyecto Angular:

```css
@import 'jv-ui-kit/tokens.css';
@import 'jv-ui-kit/fonts.css'; /* Inter y JetBrains Mono autoalojadas (opcional) */
```

### Paso 2: Registrar los Web Components al arrancar
En `src/main.ts`:

```ts
import 'jv-ui-kit';
```

*(Esto registra automáticamente todas las etiquetas `<jv-button>`, `<jv-input>`, `<jv-card>`, etc. en el navegador).*

### Paso 3: Usar en cualquier componente Standalone
Añade `CUSTOM_ELEMENTS_SCHEMA` en el decorador `@Component`:

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { jvToast } from 'jv-ui-kit';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <jv-card title="Alta de usuario" subtitle="Formulario corporativo">
      <div style="display: grid; gap: 1rem;">
        <jv-input
          label="Nombre completo"
          placeholder="Ej. Laura Gómez"
          [value]="nombre"
          (jv-input)="nombre = $any($event).detail.value"
          required
        ></jv-input>

        <jv-select
          label="Departamento"
          [options]="departamentos"
          [value]="departamento"
          (jv-change)="departamento = $any($event).detail.value"
        ></jv-select>

        <jv-switch
          [checked]="activo"
          label="Usuario activo"
          (jv-change)="activo = $any($event).detail.checked"
        ></jv-switch>
      </div>

      <div slot="footer" style="display: flex; justify-content: flex-end; gap: 0.5rem;">
        <jv-button variant="neutral">Cancelar</jv-button>
        <jv-button variant="primary" (jv-click)="guardar()">Guardar</jv-button>
      </div>
    </jv-card>
  `,
})
export class UsuariosComponent {
  nombre = '';
  departamento = 'ing';
  activo = true;

  departamentos = [
    { label: 'Ingeniería', value: 'ing' },
    { label: 'Finanzas', value: 'fin' },
    { label: 'Operaciones', value: 'ops' },
  ];

  guardar() {
    jvToast({
      title: 'Usuario guardado',
      message: `${this.nombre || 'Nuevo usuario'} (${this.departamento})`,
      variant: 'success',
    });
  }
}
```

### Paso 4 (Opcional): Usar `formControlName` / `[(ngModel)]` con Reactive Forms
Crea una directiva standalone en tu app Angular apoyándote en el helper `jv-ui-kit/angular`:

```ts
import { Directive, ElementRef, forwardRef, OnDestroy, OnInit, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { bindJvControlValueAccessor, writeJvControlValue, type JvFormControlElement } from 'jv-ui-kit/angular';

@Directive({
  selector:
    'jv-input[formControlName], jv-input[ngModel], jv-textarea[formControlName], jv-textarea[ngModel], jv-select[formControlName], jv-select[ngModel], jv-radio-group[formControlName], jv-radio-group[ngModel], jv-number-input[formControlName], jv-number-input[ngModel], jv-date-picker[formControlName], jv-date-picker[ngModel], jv-autocomplete[formControlName], jv-autocomplete[ngModel], jv-checkbox-group[formControlName], jv-checkbox-group[ngModel], jv-file-upload[formControlName], jv-file-upload[ngModel], jv-time-picker[formControlName], jv-time-picker[ngModel], jv-slider[formControlName], jv-slider[ngModel], jv-rating[formControlName], jv-rating[ngModel], jv-segmented[formControlName], jv-segmented[ngModel], jv-listbox[formControlName], jv-listbox[ngModel], jv-otp-input[formControlName], jv-otp-input[ngModel], jv-tree-select[formControlName], jv-tree-select[ngModel], jv-color-picker[formControlName], jv-color-picker[ngModel], jv-checkbox[formControlName], jv-checkbox[ngModel], jv-switch[formControlName], jv-switch[ngModel]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => JvValueAccessorDirective),
      multi: true,
    },
  ],
})
export class JvValueAccessorDirective implements ControlValueAccessor, OnInit, OnDestroy {
  private el = inject(ElementRef<JvFormControlElement>).nativeElement;
  private isBoolean = this.el.tagName === 'JV-CHECKBOX' || this.el.tagName === 'JV-SWITCH';
  private onChange: (val: unknown) => void = () => {};
  private onTouched: () => void = () => {};
  private unbind?: () => void;

  ngOnInit() {
    this.unbind = bindJvControlValueAccessor(
      this.el,
      this.isBoolean,
      (val) => this.onChange(val),
      () => this.onTouched()
    );
  }

  ngOnDestroy() {
    this.unbind?.();
  }

  writeValue(val: unknown): void {
    writeJvControlValue(this.el, this.isBoolean, val);
  }

  registerOnChange(fn: (val: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.el.disabled = isDisabled;
  }
}
```

> Valor del formulario según el campo: `string[]` en `<jv-select multiple>` y `<jv-checkbox-group>`, `number | null` en `<jv-number-input>`, `File[]` en `<jv-file-upload>` y texto ISO (`2026-12-24`) en `<jv-date-picker>`.

### Validación

`required` funciona en todos los controles, y `jv-input` admite además `minlength`, `maxlength`, `pattern`, `min`, `max` y `step`. Si falta algo, el formulario no se envía, cada campo muestra su error y el foco va al primero:

```html
<form>
  <jv-input name="email" type="email" label="Correo" required></jv-input>
  <jv-select name="plan" label="Plan" required>
    <option value="pro">Pro</option>
  </jv-select>
  <jv-checkbox name="terminos" label="Acepto las condiciones" required></jv-checkbox>
  <jv-button type="submit">Enviar</jv-button>
</form>
```

- `campo.checkValidity()` comprueba sin mostrar nada; `campo.reportValidity()` muestra el error.
- `campo.setCustomValidity('Ese correo ya existe')` añade un error propio que bloquea el envío; con `''` se quita.
- La prop `error` solo pinta un mensaje (por ejemplo, el que devuelve tu API) y no bloquea el envío.
- Para desactivar la validación, añade `novalidate` al `<form>`. Angular lo hace por defecto: allí usa los `Validators` y muestra el mensaje con `[error]`.

---

## 3. Uso en React, Vue y HTML puro

### React / Next.js (18 / 19)
```tsx
import 'jv-ui-kit/tokens.css';
import 'jv-ui-kit/fonts.css';
import 'jv-ui-kit';

export function App() {
  return (
    <jv-card title="Panel React">
      <jv-button variant="primary" onClick={() => alert('Click!')}>
        Acción
      </jv-button>
    </jv-card>
  );
}
```

> Nota: Para escuchar eventos personalizados en React 18 usa `ref` + `addEventListener('jv-change', ...)`; en React 19 funcionan directamente `onjv-change` / `onJv-change`.

### Vue 3
En `vite.config.ts` configura `isCustomElement: (tag) => tag.startsWith('jv-')`:

```vue
<script setup lang="ts">
import 'jv-ui-kit/tokens.css';
import 'jv-ui-kit';
</script>

<template>
  <jv-button variant="primary" @jv-click="console.log('hola')">Guardar</jv-button>
</template>
```

### HTML estático / Sin bundler
Carga la librería directamente desde jsDelivr, sin instalar nada:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/jv-ui-kit@1/dist/tokens.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/jv-ui-kit@1/dist/fonts.css" />
<script type="module">
  // jsDelivr resuelve lit y lucide automáticamente con /+esm
  import 'https://cdn.jsdelivr.net/npm/jv-ui-kit@1/+esm';
  // Opcional: toda la colección de iconos
  import { registerAllIcons } from 'https://cdn.jsdelivr.net/npm/jv-ui-kit@1/dist/icons.js/+esm';
  registerAllIcons();
</script>

<jv-button variant="primary">Hola mundo</jv-button>
```

---

## 4. Modo Oscuro y Personalización por Web

### Cambiar entre Light / Dark / System
```ts
import { setTheme, toggleTheme } from 'jv-ui-kit';

setTheme('dark');   // 'light' | 'dark' | 'system'
toggleTheme();      // Alterna entre claro y oscuro
```

O directamente en HTML:
```html
<html data-theme="dark">
```

### Adaptar colores corporativos en cada web
Después de importar `tokens.css`, sobrescribe solo las variables que necesites en el CSS global de tu web. Los tonos derivados (ratón encima, fondos suaves, borde de enfoque) salen solos del color principal:

```css
:root {
  --jv-primary: #1e3a8a;
  --jv-secondary: #0f766e;
  --jv-radius-md: 6px;
}

/* Lo de :root vale también en oscuro: da otro valor si ahí no se ve bien */
[data-theme='dark'] {
  --jv-primary: #3b5fc0;
}
```

La página **Tema** de [la web](https://javimajado.github.io/javi-ui-lib/) te escribe este CSS.

---

## 5. Iconos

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
import { registerIcons } from 'jv-ui-kit';
import { Bell, Download, CircleCheck } from 'jv-ui-kit/icons';

registerIcons({ Bell, Download, CircleCheck }); // name="bell", "download", "circle-check"
```

**Registrar todos** (prototipos o uso desde CDN):

```ts
import { registerAllIcons } from 'jv-ui-kit/icons';
registerAllIcons();
```

**Usar otro set de iconos** (Material, el de tu empresa…) con un resolver:

```ts
import { addIconResolver } from 'jv-ui-kit';
addIconResolver((name) => misIconos[name]); // formato [tag, attrs][] sobre un viewBox 24x24
```

---

## 6. Gráficos

Dos piezas, según lo que necesites:

- **`<jv-sparkline>`** (incluida en el paquete, sin dependencias): mini gráfico SVG para tarjetas y tablas.
- **`<jv-chart>`** (entrada aparte, sobre [Chart.js](https://www.chartjs.org/)): barras, líneas, áreas, tartas, donuts, radar, polar y gráficos mixtos, con el tema de jv-ui aplicado y cambio automático claro/oscuro.

```bash
npm install chart.js   # solo si usas <jv-chart>
```

```ts
import 'jv-ui-kit/charts';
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

---

## 7. Fuentes

La librería está diseñada con **Inter** (texto) y **JetBrains Mono** (código). Se incluyen en el paquete, autoalojadas: sin peticiones a Google Fonts (mejor para el RGPD y sin depender de un tercero).

```css
@import 'jv-ui-kit/tokens.css';
@import 'jv-ui-kit/fonts.css';   /* opcional */
```

- Fuentes variables (pesos 100–900) en woff2, solo juegos `latin` y `latin-ext`. Una página típica descarga unos 48 kB de Inter, y 40 kB más si usa la monoespaciada.
- `font-display: swap`: el texto se ve al instante con la fuente del sistema y cambia cuando Inter está lista.
- Si no importas `fonts.css`, los componentes usan Inter si ya está en el sistema o la cargas tú, y si no, la fuente del sistema.
- Licencia: SIL Open Font License 1.1 (en `dist/fonts/`).

---

## 8. Idioma

Los componentes vienen en **español** por defecto e incluyen **inglés**. Un solo ajuste cambia los textos y el formato de números, monedas y fechas de toda la librería, y los componentes ya montados se actualizan solos:

```ts
import { configureJvUi } from 'jv-ui-kit';

configureJvUi({ locale: 'en-US' });   // textos en inglés, números 1,234.5
configureJvUi({ locale: 'auto' });    // idioma de <html lang> o del navegador
```

Puedes cambiar textos sueltos o añadir idiomas:

```ts
configureJvUi({ strings: { table: { search: 'Buscar clientes…' } } });

import { registerJvLocale } from 'jv-ui-kit';
registerJvLocale('pt', {
  common: { cancel: 'Cancelar', close: 'Fechar' },
  table: { selected: (n) => `${n} selecionadas` },
});
configureJvUi({ locale: 'pt-BR' });   // lo que no traduzcas sale en inglés
```

Las props de cada componente (`cancel-text`, `empty-text`, `search-placeholder`…) siguen teniendo prioridad sobre el catálogo.
