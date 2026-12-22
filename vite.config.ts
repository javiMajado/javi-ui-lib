import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'node:path';
import { copyFileSync, cpSync, mkdirSync } from 'node:fs';

export default defineConfig(({ mode }) => {
  const isPlayground = mode === 'playground';

  if (isPlayground) {
    return {
      base: './',
      build: {
        rollupOptions: {
          // La web y la página de las demos animadas, que va dentro de un iframe.
          input: {
            main: resolve(import.meta.dirname, 'index.html'),
            autoplay: resolve(import.meta.dirname, 'autoplay.html'),
          },
        },
      },
    };
  }

  return {
    build: {
      lib: {
        entry: {
          'jv-ui': resolve(import.meta.dirname, 'src/index.ts'),
          'angular/index': resolve(import.meta.dirname, 'src/angular/index.ts'),
          icons: resolve(import.meta.dirname, 'src/icons/index.ts'),
          charts: resolve(import.meta.dirname, 'src/charts/index.ts'),
        },
        formats: ['es'],
      },
      rollupOptions: {
        external: [/^lit/, /^lucide/, /^chart\.js/, /^@angular\//],
      },
      sourcemap: true,
    },
    plugins: [
      dts({
        include: ['src'],
        exclude: ['src/playground/**', 'src/docs/**', 'src/vite-env.d.ts', 'src/**/*.test.ts'],
        bundleTypes: false,
      }),
      {
        name: 'copy-tokens-and-fonts',
        closeBundle() {
          mkdirSync(resolve(import.meta.dirname, 'dist'), { recursive: true });
          copyFileSync(
            resolve(import.meta.dirname, 'src/styles/tokens.css'),
            resolve(import.meta.dirname, 'dist/tokens.css')
          );
          copyFileSync(
            resolve(import.meta.dirname, 'src/styles/fonts.css'),
            resolve(import.meta.dirname, 'dist/fonts.css')
          );
          cpSync(resolve(import.meta.dirname, 'src/styles/fonts'), resolve(import.meta.dirname, 'dist/fonts'), {
            recursive: true,
          });
        },
      },
    ],
  };
});
