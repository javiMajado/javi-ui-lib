/**
 * Reproductor de las demos animadas. Corre dentro del iframe de `autoplay.html`, así que los
 * componentes son los reales, pero lo que hacen (bloquear el scroll, atrapar el foco, avisos fijos)
 * se queda en el iframe y no toca la página de la documentación.
 */

/** Se lanza al cancelar una pasada (reiniciar o cambiar de demo). */
class Cancelled extends Error {}

export interface PlayCtx {
  /** Contenedor de la pasada actual: se crea limpio en cada vuelta. */
  root: HTMLElement;
  /** Espera respetando la pausa. */
  wait(ms: number): Promise<void>;
  /** Lleva el cursor hasta el centro del elemento. */
  moveTo(target: Element, opts?: { duration?: number; dx?: number; dy?: number }): Promise<void>;
  /** Mueve el cursor, lo «pulsa» y hace clic de verdad en el elemento. */
  click(target: Element): Promise<void>;
  /** Escribe en un campo de la librería letra a letra, con un ritmo humano. */
  type(field: HTMLElement & { value: string }, text: string, opts?: { from?: string }): Promise<void>;
  /** Borra hacia atrás tantas letras como se indique. */
  erase(field: HTMLElement & { value: string }, count: number): Promise<void>;
  /** Simula el foco (anillo y cursor de texto) sin quitárselo a la página. */
  focus(field: HTMLElement | null): void;
  /** Esconde el cursor del ratón (sale de escena). */
  leave(): Promise<void>;
  /** Número de vuelta, para alternar variantes. */
  lap: number;
}

export interface Demo {
  render(root: HTMLElement): void;
  play(ctx: PlayCtx): Promise<void>;
}

const CURSOR_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5l15 8.2-6.6 1.6-3 6.4z" fill="#0f172a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

/** Foco simulado: el mismo aspecto que `:focus-within` en los campos de la librería. */
const FOCUS_CSS = `:host([data-demo-focus]) .control:not(.disabled) {
  border-color: var(--jv-primary, #4338ca);
  box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
}`;

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

export class Player {
  private gen = 0;
  private paused = false;
  private visible = true;
  private lap = 0;
  private cursor: HTMLElement;
  private caret: HTMLElement;
  private focused: HTMLElement | null = null;
  private pos = { x: 0, y: 0 };
  private listeners = new Set<(playing: boolean) => void>();

  constructor(
    private readonly stage: HTMLElement,
    private readonly demo: Demo
  ) {
    this.cursor = document.createElement('div');
    this.cursor.className = 'demo-cursor';
    this.cursor.innerHTML = `${CURSOR_SVG}<span class="demo-ripple"></span>`;
    this.caret = document.createElement('div');
    this.caret.className = 'demo-caret';
    document.body.append(this.cursor, this.caret);
    // Con movimiento reducido, quieta hasta que se pida reproducir.
    this.paused = reduced.matches;
    this.restart();
    const tick = () => {
      this.placeCaret();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  get playing() {
    return !this.paused;
  }

  onChange(fn: (playing: boolean) => void) {
    this.listeners.add(fn);
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    document.documentElement.toggleAttribute('data-paused', paused);
    this.listeners.forEach((fn) => fn(!paused));
  }

  /** La página avisa si la demo está en pantalla: fuera de ella no se gasta nada. */
  setVisible(visible: boolean) {
    this.visible = visible;
  }

  restart() {
    const gen = ++this.gen;
    this.lap = 0;
    void this.loop(gen);
  }

  private async loop(gen: number) {
    while (gen === this.gen) {
      const root = document.createElement('div');
      root.className = 'demo-root';
      this.stage.replaceChildren(root);
      this.focus(null);
      this.cursor.classList.remove('shown');
      this.demo.render(root);
      try {
        await this.demo.play(this.ctx(root, gen));
        await this.sleep(gen, 900);
      } catch (e) {
        if (!(e instanceof Cancelled)) throw e;
        return;
      }
      this.lap++;
    }
  }

  /** Espera que solo avanza mientras se reproduce y se ve. */
  private sleep(gen: number, ms: number) {
    return new Promise<void>((resolve, reject) => {
      let left = ms;
      let last = performance.now();
      const step = (now: number) => {
        if (gen !== this.gen) return reject(new Cancelled());
        // Tope por frame: al volver de otra pestaña no se salta la escena.
        if (!this.paused && this.visible) left -= Math.min(now - last, 50);
        last = now;
        if (left <= 0) resolve();
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  private ctx(root: HTMLElement, gen: number): PlayCtx {
    const wait = (ms: number) => this.sleep(gen, ms);
    const moveTo: PlayCtx['moveTo'] = async (target, opts = {}) => {
      const r = target.getBoundingClientRect();
      const x = r.left + r.width / 2 + (opts.dx ?? 0);
      const y = r.top + r.height / 2 + (opts.dy ?? 0);
      if (!this.cursor.classList.contains('shown')) {
        // Entra desde abajo a la derecha.
        this.place(window.innerWidth - 30, window.innerHeight + 10, 0);
        this.cursor.getBoundingClientRect();
        this.cursor.classList.add('shown');
      }
      const dist = Math.hypot(x - this.pos.x, y - this.pos.y);
      const duration = opts.duration ?? Math.min(1100, 450 + dist * 1.2);
      this.place(x, y, duration);
      await wait(duration + 120);
    };
    return {
      root,
      lap: this.lap,
      wait,
      moveTo,
      click: async (target) => {
        await moveTo(target);
        this.cursor.classList.add('down');
        await wait(160);
        this.cursor.classList.remove('down');
        this.cursor.classList.remove('ripple');
        this.cursor.getBoundingClientRect();
        this.cursor.classList.add('ripple');
        const inner = target.shadowRoot?.querySelector<HTMLElement>('button, input, [role=button]');
        (inner ?? (target as HTMLElement)).click();
        await wait(250);
      },
      type: async (field, text, opts = {}) => {
        let value = opts.from ?? field.value;
        for (const ch of text) {
          value += ch;
          field.value = value;
          // Ritmo humano: más pausa tras espacios y signos.
          await wait(/[\s@.,]/.test(ch) ? 260 + Math.random() * 160 : 85 + Math.random() * 95);
        }
      },
      erase: async (field, count) => {
        for (let i = 0; i < count; i++) {
          field.value = field.value.slice(0, -1);
          await wait(55);
        }
      },
      focus: (field) => this.focus(field),
      leave: async () => {
        this.place(this.pos.x + 60, window.innerHeight + 30, 700);
        await wait(700);
        this.cursor.classList.remove('shown');
      },
    };
  }

  private place(x: number, y: number, duration: number) {
    this.pos = { x, y };
    this.cursor.style.transitionDuration = `${duration}ms`;
    this.cursor.style.transform = `translate3d(${x - 4}px, ${y - 3}px, 0)`;
  }

  private focus(field: HTMLElement | null) {
    this.focused?.removeAttribute('data-demo-focus');
    this.focused = field;
    if (!field) return;
    const sr = field.shadowRoot;
    if (sr && !(sr as ShadowRoot & { _demo?: boolean })._demo) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(FOCUS_CSS);
      sr.adoptedStyleSheets = [...sr.adoptedStyleSheets, sheet];
      (sr as ShadowRoot & { _demo?: boolean })._demo = true;
    }
    field.setAttribute('data-demo-focus', '');
  }

  /** Cursor de texto al final de lo escrito en el campo con foco simulado. */
  private placeCaret() {
    const input = this.focused?.shadowRoot?.querySelector('input');
    if (!input || !this.focused?.isConnected) {
      this.caret.style.display = 'none';
      return;
    }
    const cs = getComputedStyle(input);
    const ctx = measurer.getContext('2d')!;
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const shown = input.type === 'password' ? '•'.repeat(input.value.length) : input.value;
    const r = input.getBoundingClientRect();
    const x = r.left + parseFloat(cs.paddingLeft) + ctx.measureText(shown).width - input.scrollLeft;
    const h = parseFloat(cs.fontSize) * 1.25;
    this.caret.style.display = 'block';
    this.caret.style.height = `${h}px`;
    this.caret.style.transform = `translate3d(${Math.min(x, r.right - 2)}px, ${r.top + (r.height - h) / 2}px, 0)`;
  }
}

const measurer = document.createElement('canvas');
