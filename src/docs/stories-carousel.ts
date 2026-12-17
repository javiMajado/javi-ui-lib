import { html, nothing } from 'lit';
import type { JvCarousel } from '../components/carousel/jv-carousel.js';
import type { ComponentStory } from './types.js';

/** Imágenes de ejemplo dibujadas aquí mismo, para no depender de otra web. */
export const picture = (from: string, to: string, shape = 0): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="${600 - shape * 130}" cy="130" r="58" fill="#fff" opacity=".75"/><path d="M0 ${330 - shape * 12} 190 ${190 + shape * 20} 380 350 560 ${230 - shape * 10} 800 ${360 - shape * 15}V450H0z" fill="#0f172a" opacity=".28"/><path d="M0 400 260 300 480 410 690 320 800 380V450H0z" fill="#0f172a" opacity=".35"/></svg>`
  )}`;

const PICTURES = [
  { src: picture('#fbbf24', '#db2777'), alt: 'Montañas al atardecer', name: 'Sierra Norte' },
  { src: picture('#38bdf8', '#4338ca', 1), alt: 'Montañas de día', name: 'Valle Alto' },
  { src: picture('#34d399', '#0f766e', 2), alt: 'Montañas verdes', name: 'Bosque Viejo' },
  { src: picture('#a78bfa', '#1e3a8a', 3), alt: 'Montañas de noche', name: 'Laguna Azul' },
  { src: picture('#fb923c', '#7c2d12', 1), alt: 'Montañas rojizas', name: 'Cerro Rojo' },
];

export const CAROUSEL_STORIES: ComponentStory[] = [
  {
    id: 'carousel',
    tag: 'jv-carousel',
    title: 'Carrusel',
    category: 'Layout y Superficies',
    description: 'Imágenes, tarjetas o cualquier contenido en fila. Se pasa con el dedo, las flechas o los puntos.',
    controls: [
      { key: 'content', label: 'Contenido', type: 'select', options: ['imágenes', 'tarjetas'] },
      { key: 'perView', label: 'Per view', type: 'select', options: ['1', '2', '3'] },
      { key: 'controls', label: 'Controls', type: 'select', options: ['auto', 'overlay', 'outside', 'none'] },
      { key: 'loop', label: 'Loop', type: 'boolean' },
      { key: 'autoplay', label: 'Autoplay (5 s)', type: 'boolean' },
    ],
    defaultArgs: { content: 'imágenes', perView: '1', controls: 'auto', loop: false, autoplay: false },
    renderPreview: (args, _updateArg, log) => {
      const cards = args.content === 'tarjetas';
      return html`<jv-carousel
        style="width:100%;max-width:${cards || args.perView !== '1' ? '860px' : '620px'};border-radius:12px;"
        label="Rutas"
        ratio=${cards ? '' : '16/9'}
        .perView=${Number(args.perView)}
        controls=${args.controls as JvCarousel['controls']}
        ?loop=${Boolean(args.loop)}
        .autoplay=${args.autoplay ? 5 : 0}
        @jv-change=${(e: CustomEvent) => log('jv-change', e.detail)}
      >
        ${PICTURES.map((p) =>
          cards
            ? html`<jv-card title=${p.name} image=${p.src} image-alt=${p.alt} variant="outline">Ruta circular de media jornada.</jv-card>`
            : html`<img src=${p.src} alt=${p.alt} />`
        )}
      </jv-carousel>`;
    },
    renderVariants: () => html`
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1.25rem;width:100%;">
        <jv-card title="Varias fotos en una tarjeta" subtitle="jv-carousel en el slot media">
          <jv-carousel slot="media" ratio="16/9" label="Fotos">
            ${PICTURES.slice(0, 3).map((p) => html`<img src=${p.src} alt=${p.alt} />`)}
          </jv-carousel>
          La tarjeta sigue siendo una tarjeta normal.
        </jv-card>
        <jv-card title="Imagen a un lado" image=${PICTURES[1].src} image-position="start" interactive>
          Con image-position="start", la imagen ocupa todo el alto.
        </jv-card>
      </div>
    `,
    getCode: (args, lang) => {
      const attrs = `${args.perView === '1' ? '' : ` per-view="${args.perView}"`}${args.controls === 'auto' ? '' : ` controls="${args.controls}"`}${args.loop ? ' loop' : ''}${args.autoplay ? ' autoplay="5"' : ''}`;
      const angular = lang === 'angular';
      return args.content === 'tarjetas'
        ? `<jv-carousel label="Rutas"${attrs}>\n  ${angular ? '@for (ruta of rutas; track ruta.id) {\n    <jv-card [title]="ruta.nombre" [image]="ruta.foto"></jv-card>\n  }' : '<jv-card title="Sierra Norte" image="norte.jpg"></jv-card>\n  <jv-card title="Valle Alto" image="valle.jpg"></jv-card>'}\n</jv-carousel>`
        : `<jv-carousel label="Fotos" ratio="16/9"${attrs}>\n  ${angular ? '@for (foto of fotos; track foto.url) {\n    <img [src]="foto.url" [alt]="foto.texto" />\n  }' : '<img src="1.jpg" alt="Entrada" />\n  <img src="2.jpg" alt="Terraza" />'}\n</jv-carousel>`;
    },
    props: [
      { name: 'per-view', type: 'number', defaultVal: '1', description: 'Cuántas se ven a la vez, como máximo.' },
      { name: 'min-width', type: 'number', defaultVal: '220', description: 'Ancho mínimo de cada una: si no caben, se ven menos.' },
      { name: 'gap', type: 'number', defaultVal: '16', description: 'Separación en píxeles.' },
      { name: 'ratio', type: 'string', defaultVal: "''", description: 'Proporción, como 16/9. Vacía, la altura del contenido.' },
      { name: 'controls', type: 'auto | overlay | outside | none', defaultVal: 'auto', description: 'Flechas y puntos: encima, debajo o sin ellos. Con auto, encima de las imágenes y debajo de lo demás.' },
      { name: 'loop', type: 'boolean', defaultVal: 'false', description: 'De la última pasa a la primera.' },
      { name: 'autoplay', type: 'number', defaultVal: '0', description: 'Segundos entre una y otra. Incluye botón de pausa.' },
      { name: 'index', type: 'number', defaultVal: '0', description: 'Posición actual. También next(), previous() y goTo(i).' },
    ],
    events: [{ name: 'jv-change', detail: '{ index: number }', description: 'Al cambiar de posición.' }],
    slots: [{ name: '(default)', description: 'Cada hijo es una diapositiva.' }],
  },
];

/** Para la ficha de `jv-card`. */
export const CARD_IMAGE = (on: unknown) => (on ? PICTURES[0].src : nothing);
