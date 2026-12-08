import type { EmailMessage, EmailService } from '../../shared/ports/email.service.js';

export interface ConsoleEmailOptions {
  // Permite silenciar el log en pruebas sin tocar process.env directamente.
  silent?: boolean;
}

// Adaptador de desarrollo: imprime el correo en la consola en lugar de enviarlo por red.
export class ConsoleEmailService implements EmailService {
  private readonly silent: boolean;

  constructor({ silent = process.env.NODE_ENV === 'test' }: ConsoleEmailOptions = {}) {
    this.silent = silent;
  }

  send(message: EmailMessage): Promise<void> {
    if (!this.silent) {
      console.info(
        `[email:console] Para: ${message.to} | Asunto: ${message.subject}\n${message.text}`,
      );
    }
    return Promise.resolve();
  }
}
