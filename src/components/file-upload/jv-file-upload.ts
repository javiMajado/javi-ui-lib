import { css, html, nothing } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { baseStyles } from '../../styles/shared.js';
import { emitEvent } from '../../utils/events.js';
import { describeAccept, formatSize, matchesAccept, parseSize } from '../../utils/files.js';
import { JvFormControl, fieldStyles, requiredValidity } from '../../utils/form-control.js';
import '../icon/jv-icon.js';
import '../progress/jv-progress.js';

export type JvFileRejectReason = 'type' | 'size' | 'count';

export interface JvFileRejection {
  file: File;
  reason: JvFileRejectReason;
}

export interface JvFilesChangeDetail {
  files: File[];
  /** Archivos descartados en esta acción. */
  rejected: JvFileRejection[];
}

interface FileStatus {
  progress?: number;
  error?: string;
}

/**
 * Zona para elegir o arrastrar archivos, con límites, vista previa y progreso.
 *
 *   <jv-file-upload label="Adjuntos" name="adjuntos" multiple accept=".pdf,image/*" max-size="5MB"></jv-file-upload>
 *
 * El componente no sube nada: los archivos están en `files` y viajan con el formulario. Si los subes
 * tú, informa del avance con `setProgress(file, 40)` y de los fallos con `setFileError(file, 'texto')`.
 */
@customElement('jv-file-upload')
export class JvFileUpload extends JvFormControl {
  @property({ attribute: false }) files: File[] = [];
  @property({ type: Boolean, reflect: true }) multiple = false;
  /** Como en `<input type="file">`: `.pdf,image/*`. */
  @property({ type: String }) accept = '';
  /** Máximo por archivo: «5MB», «500KB» o bytes. */
  @property({ type: String, attribute: 'max-size' }) maxSize = '';
  /** Máximo de archivos con `multiple` (0 = sin límite). */
  @property({ type: Number, attribute: 'max-files' }) maxFiles = 0;

  @state() private dragging = false;
  @state() private problems: string[] = [];

  @query('input') private inputEl!: HTMLInputElement;

  private readonly status = new WeakMap<File, FileStatus>();
  private readonly previews = new Map<File, string>();

  static styles = [
    baseStyles,
    fieldStyles,
    css`
      :host {
        display: block;
      }

      .zone {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.25rem;
        padding: 1.5rem 1rem;
        text-align: center;
        font-size: 0.875rem;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface, #ffffff);
        border: 1.5px dashed var(--jv-border-strong, #cbd5e1);
        border-radius: var(--jv-radius-md, 8px);
        cursor: pointer;
        transition:
          border-color var(--jv-transition-fast, 140ms ease),
          background-color var(--jv-transition-fast, 140ms ease);
      }

      .zone:hover:not(.disabled),
      .zone.dragging {
        border-color: var(--jv-primary, #4338ca);
      }

      .zone.dragging {
        background: var(--jv-primary-soft, #eef2ff);
      }

      .zone:has(.choose:focus-visible) {
        border-color: var(--jv-primary, #4338ca);
        box-shadow: var(--jv-shadow-focus, 0 0 0 3px rgba(67, 56, 202, 0.22));
      }

      .zone.has-error {
        border-color: var(--jv-danger, #dc2626);
      }

      .zone.disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .choose {
        appearance: none;
        padding: 0;
        font: inherit;
        font-weight: 600;
        color: var(--jv-primary-text, var(--jv-primary, #4338ca));
        background: none;
        border: none;
        outline: none;
        cursor: inherit;
      }

      .limits {
        font-size: 0.75rem;
      }

      .files {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .file {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.5rem 0.625rem;
        font-size: 0.8125rem;
        background: var(--jv-surface, #ffffff);
        border: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
        border-radius: var(--jv-radius-md, 8px);
      }

      .file.failed {
        border-color: var(--jv-danger-border, #fecaca);
      }

      .thumb {
        flex-shrink: 0;
        width: 36px;
        height: 36px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        color: var(--jv-ink-muted, #475569);
        background: var(--jv-surface-alt, #f1f5f9);
        border-radius: var(--jv-radius-sm, 6px);
      }

      .thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .info {
        flex: 1;
        min-width: 0;
      }

      .name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 500;
      }

      .meta {
        color: var(--jv-ink-muted, #475569);
        font-size: 0.75rem;
      }

      .failed .meta {
        color: var(--jv-danger, #dc2626);
      }

      .info jv-progress {
        margin-top: 0.375rem;
      }

      .remove {
        appearance: none;
        flex-shrink: 0;
        width: 26px;
        height: 26px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        color: var(--jv-ink-muted, #475569);
        background: none;
        border: none;
        border-radius: var(--jv-radius-sm, 6px);
        cursor: pointer;
      }

      .remove:hover {
        color: var(--jv-ink, #0f172a);
        background: var(--jv-surface-alt, #f1f5f9);
      }

      .problems {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
      }
    `,
  ];

  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate(); // vuelve a crear las vistas previas liberadas al quitarlo del DOM
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.previews.forEach((url) => URL.revokeObjectURL(url));
    this.previews.clear();
  }

  // ---------- API ----------

  /** Añade archivos aplicando los límites, como si los hubiera elegido el usuario. */
  addFiles(incoming: Iterable<File>): void {
    if (this.isDisabled) return;
    const limit = parseSize(this.maxSize);
    const room = this.multiple ? this.maxFiles || Infinity : 1;
    const files = this.multiple ? [...this.files] : [];
    const rejected: JvFileRejection[] = [];
    for (const file of incoming) {
      // Elegir dos veces el mismo archivo no lo duplica.
      if (files.some((f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) continue;
      if (!matchesAccept(file, this.accept)) rejected.push({ file, reason: 'type' });
      else if (limit && file.size > limit) rejected.push({ file, reason: 'size' });
      else if (files.length >= room) rejected.push({ file, reason: 'count' });
      else files.push(file);
    }
    const t = this.i18n.t.file;
    const max = formatSize(limit, this.i18n.locale);
    const problems = rejected
      .filter((r) => r.reason !== 'count')
      .map((r) => (r.reason === 'type' ? t.wrongType(r.file.name) : t.tooLarge(r.file.name, max)));
    if (rejected.some((r) => r.reason === 'count')) problems.push(t.tooMany(room));
    this.problems = problems;
    // Si en modo de un archivo no vale el nuevo, se conserva el que había.
    if (!files.length && rejected.length) this.emitChange(rejected);
    else this.commit(files, rejected);
  }

  removeFile(file: File): void {
    this.problems = [];
    this.commit(this.files.filter((f) => f !== file));
  }

  /** Avance de la subida, de 0 a 100; null para ocultarlo. */
  setProgress(file: File, percent: number | null): void {
    this.status.set(file, percent === null ? {} : { progress: percent });
    this.requestUpdate();
  }

  /** Marca el archivo como fallido. Cadena vacía para quitar el error. */
  setFileError(file: File, message: string): void {
    this.status.set(file, message ? { error: message } : {});
    this.requestUpdate();
  }

  // ---------- Formulario ----------

  protected formValue(): FormData | null {
    if (!this.files?.length) return null;
    const data = new FormData();
    this.files.forEach((f) => data.append(this.name, f));
    return data;
  }

  protected getState(): unknown {
    return this.files;
  }

  protected setState(value: unknown): void {
    this.files = Array.isArray(value) ? value.filter((f) => f instanceof File) : [];
    this.problems = [];
  }

  protected parseRestored(state: string | FormData): unknown {
    return state instanceof FormData ? state.getAll(this.name) : [];
  }

  protected get controlElement(): HTMLElement | null {
    return this.renderRoot.querySelector('.choose');
  }

  protected computeValidity() {
    return requiredValidity(this.required && !this.files?.length, this.i18n.t.form.requiredFile);
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    this.files ??= [];
    super.willUpdate(changed);
    for (const [file, url] of this.previews) {
      if (this.files.includes(file)) continue;
      URL.revokeObjectURL(url);
      this.previews.delete(file);
    }
  }

  // ---------- Interacción ----------

  private commit(files: File[], rejected: JvFileRejection[] = []) {
    const same = files.length === this.files.length && files.every((f, i) => f === this.files[i]);
    if (same && !rejected.length) return;
    this.files = files;
    this.userChanged();
    this.emitChange(rejected);
  }

  private emitChange(rejected: JvFileRejection[]) {
    emitEvent<JvFilesChangeDetail>(this, 'jv-change', { files: [...this.files], rejected });
  }

  private browse() {
    if (!this.isDisabled) this.inputEl.click();
  }

  private handlePick() {
    this.addFiles(Array.from(this.inputEl.files ?? []));
    this.inputEl.value = ''; // permite volver a elegir un archivo que se ha quitado
  }

  private handleDrag(e: DragEvent) {
    e.preventDefault(); // sin esto el navegador abriría el archivo
    if (e.dataTransfer) e.dataTransfer.dropEffect = this.isDisabled ? 'none' : 'copy';
    this.dragging = !this.isDisabled;
  }

  private handleDragLeave(e: DragEvent) {
    const zone = e.currentTarget as HTMLElement;
    if (!zone.contains(e.relatedTarget as Node | null)) this.dragging = false;
  }

  private handleDrop(e: DragEvent) {
    e.preventDefault();
    this.dragging = false;
    if (e.dataTransfer?.files.length) this.addFiles(Array.from(e.dataTransfer.files));
  }

  private previewOf(file: File): string | null {
    if (!/^image\/(png|jpe?g|gif|webp|avif|bmp)$/.test(file.type) || !this.isConnected) return null;
    let url = this.previews.get(file);
    if (!url) this.previews.set(file, (url = URL.createObjectURL(file)));
    return url;
  }

  private renderFile(file: File) {
    const { progress, error } = this.status.get(file) ?? {};
    const preview = this.previewOf(file);
    return html`<li class="file ${error ? 'failed' : ''}">
      <span class="thumb"
        >${preview ? html`<img src=${preview} alt="" />` : html`<jv-icon name="file" size="sm"></jv-icon>`}</span
      >
      <div class="info">
        <div class="name" title=${file.name}>${file.name}</div>
        <div class="meta" role=${error ? 'alert' : nothing}>${error || formatSize(file.size, this.i18n.locale)}</div>
        ${progress === undefined
          ? nothing
          : html`<jv-progress size="sm" .value=${progress} aria-label=${file.name}></jv-progress>`}
      </div>
      ${this.isDisabled
        ? nothing
        : html`<button
            type="button"
            class="remove jv-focus-ring"
            aria-label=${this.i18n.t.file.remove(file.name)}
            @click=${() => {
              this.removeFile(file);
              this.focus();
            }}
          ><jv-icon name="x" size="14"></jv-icon></button>`}
    </li>`;
  }

  render() {
    const t = this.i18n.t.file;
    const limit = parseSize(this.maxSize);
    const limits = [describeAccept(this.accept, t.families), limit ? t.limits(formatSize(limit, this.i18n.locale)) : '']
      .filter(Boolean)
      .join(' · ');
    const classes = ['zone', this.dragging ? 'dragging' : '', this.shownError ? 'has-error' : '', this.isDisabled ? 'disabled' : ''];
    return html`
      <div class="field">
        ${this.label
          ? html`<span id="label" class="field-label">${this.label}${this.renderRequiredMark()}</span>`
          : nothing}
        <input
          type="file"
          hidden
          ?multiple=${this.multiple}
          accept=${this.accept || nothing}
          ?disabled=${this.isDisabled}
          @change=${this.handlePick}
        />
        <div
          class=${classes.filter(Boolean).join(' ')}
          @click=${this.browse}
          @dragenter=${this.handleDrag}
          @dragover=${this.handleDrag}
          @dragleave=${this.handleDragLeave}
          @drop=${this.handleDrop}
        >
          <jv-icon name="upload" size="md"></jv-icon>
          <span
            ><button
              id="choose"
              type="button"
              class="choose"
              ?disabled=${this.isDisabled}
              aria-labelledby=${this.label ? 'label choose' : nothing}
              aria-describedby=${[limits ? 'limits' : '', this.shownError || this.hint ? 'message' : ''].filter(Boolean).join(' ') || nothing}
            >${this.multiple ? t.choose : t.chooseOne}</button>
            ${this.multiple ? t.drop : t.dropOne}</span
          >
          ${limits ? html`<span id="limits" class="limits">${limits}</span>` : nothing}
        </div>
        ${this.problems.length
          ? html`<div class="problems" role="alert">
              ${this.problems.map((p) => html`<span class="error-msg">${p}</span>`)}
            </div>`
          : nothing}
        ${this.files.length ? html`<ul class="files">${this.files.map((f) => this.renderFile(f))}</ul>` : nothing}
        ${this.renderMessage()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'jv-file-upload': JvFileUpload;
  }
}
