// Contrato para enviar correos transaccionales (D-06).
// Lo implementan ConsoleEmailService (desarrollo y pruebas) y ResendEmailService (producción).
export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface EmailService {
  send(message: EmailMessage): Promise<void>;
}
