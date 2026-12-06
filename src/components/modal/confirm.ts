import './jv-modal.js';
import type { JvModal, JvModalTone } from './jv-modal.js';
import { getStrings } from '../../i18n/config.js';

export interface JvConfirmOptions {
  title: string;
  /** Texto del cuerpo (se inserta como texto, nunca como HTML). */
  message?: string;
  /** Contenido propio en lugar de `message`. */
  content?: Node;
  confirmText?: string;
  cancelText?: string;
  /** 'danger' pinta el botón en rojo, usa icono de aviso y pone el foco en Cancelar. */
  variant?: 'primary' | 'danger';
  icon?: string;
  tone?: JvModalTone;
  size?: 'sm' | 'md' | 'lg';
  /** Acción asíncrona al confirmar; el botón muestra carga. Si devuelve false o falla, no se cierra. */
  onConfirm?: () => boolean | void | Promise<boolean | void>;
  /** Diálogo de solo aceptar (sin Cancelar). */
  hideCancel?: boolean;
}

/**
 * Abre un diálogo de confirmación y resuelve `true` al confirmar o `false` al cancelar o cerrar.
 *
 *   if (await jvConfirm({ title: '¿Eliminar cliente?', message: 'No se puede deshacer.', variant: 'danger' })) {…}
 */
export function jvConfirm(options: JvConfirmOptions): Promise<boolean> {
  const danger = options.variant === 'danger';
  const modal = document.createElement('jv-modal') as JvModal;
  modal.title = options.title;
  modal.size = options.size ?? 'sm';
  const t = getStrings();
  modal.confirmText = options.confirmText ?? (danger ? t.common.delete : t.common.confirm);
  modal.cancelText = options.cancelText ?? t.common.cancel;
  modal.confirmVariant = danger ? 'danger' : 'primary';
  modal.icon = options.icon ?? (danger ? 'triangle-alert' : '');
  modal.tone = options.tone ?? (danger ? 'danger' : 'neutral');
  modal.hideCancel = Boolean(options.hideCancel);
  if (options.onConfirm) modal.beforeConfirm = options.onConfirm;

  if (options.content) {
    modal.append(options.content);
  } else if (options.message) {
    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = options.message;
    modal.append(p);
  }

  return new Promise<boolean>((resolve) => {
    modal.addEventListener(
      'jv-close',
      (e) => {
        resolve((e as CustomEvent<{ reason: string }>).detail.reason === 'confirm');
        // Esperar al repintado antes de quitarlo, para que devuelva el foco.
        requestAnimationFrame(() => modal.remove());
      },
      { once: true }
    );
    document.body.append(modal);
    modal.open = true;
  });
}
