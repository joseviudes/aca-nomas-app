import type { EmailMessage, EmailService } from '../../src/shared/ports/email.service.js';

// Doble en memoria para verificar los correos enviados sin red ni consola.
export class InMemoryEmailService implements EmailService {
  readonly sent: EmailMessage[] = [];
  failure: Error | null = null;

  send(message: EmailMessage): Promise<void> {
    if (this.failure) {
      return Promise.reject(this.failure);
    }
    this.sent.push(message);
    return Promise.resolve();
  }
}
