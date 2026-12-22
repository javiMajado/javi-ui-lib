import { html, render } from 'lit';
import type { Demo } from './player.js';
import type { JvInput } from '../../components/input/jv-input.js';
import type { JvModal } from '../../components/modal/jv-modal.js';
import { jvToast } from '../../components/alert/jv-alert.js';

const EMAILS = [
  ['lucia.martin@empresa', '.es'],
  ['pablo.ortega@grupo-norte', '.com'],
];

const input: Demo = {
  render: (root) =>
    render(
      html`<div style="display:flex;flex-direction:column;gap:1.1rem;width:100%;max-width:380px;">
        <jv-input
          label="Correo corporativo"
          type="email"
          placeholder="nombre@empresa.com"
          hint="Usa tu email profesional."
          clearable
        ></jv-input>
        <jv-input label="Contraseña" type="password" placeholder="Mínimo 8 caracteres" revealable strength></jv-input>
      </div>`,
      root
    ),
  async play({ root, wait, click, type, focus, leave, lap }) {
    const [email, pass] = root.querySelectorAll<JvInput>('jv-input');
    const [user, domain] = EMAILS[lap % EMAILS.length];
    await wait(700);

    // El correo: se escribe, se queja sin dominio y se completa.
    await click(email);
    focus(email);
    await wait(250);
    await type(email, user);
    await wait(450);
    email.error = 'Falta el dominio: .com, .es…';
    await wait(1500);
    await type(email, domain);
    email.error = '';
    await wait(800);

    // La contraseña: el indicador sube según se alarga.
    await click(pass);
    focus(pass);
    await wait(250);
    await type(pass, 'verano');
    await wait(800);
    await type(pass, '2026');
    await wait(700);
    await type(pass, '!#');
    await wait(900);
    await click(pass.shadowRoot!.querySelector('.icon-btn')!);
    await wait(1600);

    // Limpiar el correo con la X.
    focus(email);
    await click(email.shadowRoot!.querySelector('.clear-btn')!);
    await wait(900);
    focus(null);
    await leave();
    await wait(500);
  },
};

const modal: Demo = {
  render: (root) =>
    render(
      html`<div style="display:flex;justify-content:center;width:100%;">
        <jv-button
          variant="primary"
          @jv-click=${(e: Event) => {
            (e.currentTarget as HTMLElement).parentElement!.querySelector<JvModal>('jv-modal')!.open = true;
          }}
        >
          <jv-icon slot="prefix" name="rocket" size="sm"></jv-icon>Desplegar v1.2.0
        </jv-button>
        <jv-modal
          title="¿Desplegar en producción?"
          confirm-text="Desplegar"
          icon="rocket"
          size="sm"
          .beforeConfirm=${() => new Promise<boolean>((r) => setTimeout(() => r(true), 1500))}
          @jv-confirm=${() =>
            setTimeout(
              () =>
                jvToast({
                  title: 'Versión 1.2.0 desplegada',
                  message: 'Los usuarios la verán en unos minutos.',
                  variant: 'success',
                  duration: 2800,
                }),
              1550
            )}
          @jv-close=${(e: Event) => ((e.currentTarget as JvModal).open = false)}
        >
          <p style="margin:0;">Vas a publicar la versión <strong>v1.2.0</strong>. Los usuarios la verán en unos minutos.</p>
        </jv-modal>
      </div>`,
      root
    ),
  async play({ root, wait, click, moveTo, leave, lap }) {
    const button = root.querySelector('jv-button')!;
    const dialog = root.querySelector<JvModal>('jv-modal')!;
    await wait(800);
    await click(button);
    await wait(1400);
    const sr = dialog.shadowRoot!;
    const confirm = sr.querySelector('.btn-confirm')!;
    if (lap % 2 === 0) {
      // Confirma: carga, se cierra y llega el aviso.
      await click(confirm);
      await wait(1700);
      await leave();
      await wait(2900);
    } else {
      // Se lo piensa y cancela.
      await moveTo(confirm);
      await wait(700);
      await click(sr.querySelector('.btn-cancel')!);
      await wait(700);
      await leave();
      await wait(600);
    }
  },
};

export const DEMOS: Record<string, Demo> = { input, modal };
