import type { EmailMessage, EmailService } from '../../shared/ports/email.service.js';

const RESEND_API_URL = 'https://api.resend.com/emails';
const DEFAULT_TIMEOUT_MS = 10_000;

export interface ResendEmailOptions {
  // Clave secreta de Resend: solo vive en el servidor.
  apiKey: string;
  // Remitente verificado en Resend, por ejemplo "AcáNomás <notificaciones@acanomas.com>".
  from: string;
  // Tiempo máximo de espera por solicitud HTTP en milisegundos.
  timeoutMs?: number;
  // Para poder probarlo sin red.
  fetchFn?: typeof fetch;
}

// Adaptador de correo usando la API REST de Resend con `fetch` nativo, sin dependencias extra.
export class ResendEmailService implements EmailService {
  private readonly apiKey: string;
  private readonly from: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor({
    apiKey,
    from,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    fetchFn = fetch,
  }: ResendEmailOptions) {
    this.apiKey = apiKey;
    this.from = from;
    this.timeoutMs = timeoutMs;
    this.fetchFn = fetchFn;
  }

  async send(message: EmailMessage): Promise<void> {
    const response = await this.fetchFn(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `Resend no pudo enviar el correo a ${message.to}: ${response.status} ${detail}`,
      );
    }
  }
}
