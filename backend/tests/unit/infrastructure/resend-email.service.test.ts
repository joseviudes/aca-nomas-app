import { describe, expect, it, vi } from 'vitest';
import { ResendEmailService } from '../../../src/infrastructure/email/resend-email.service.js';

const OPTIONS = {
  apiKey: 're_test_key',
  from: 'AcáNomás <notificaciones@acanomas.com>',
};

const MESSAGE = {
  to: 'owner@example.com',
  subject: 'Tu comercio fue aprobado',
  text: 'Ya podés verlo en la web.',
  html: '<p>Ya podés verlo en la web.</p>',
};

describe('ResendEmailService', () => {
  it('sends the email through the Resend REST API with bearer auth', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('{"id":"email_1"}', { status: 200 }));
    const service = new ResendEmailService({ ...OPTIONS, fetchFn });

    await service.send(MESSAGE);

    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init?.method).toBe('POST');
    expect(init?.headers).toEqual({
      Authorization: `Bearer ${OPTIONS.apiKey}`,
      'Content-Type': 'application/json',
    });
    expect(JSON.parse(init?.body as string)).toEqual({
      from: OPTIONS.from,
      to: [MESSAGE.to],
      subject: MESSAGE.subject,
      text: MESSAGE.text,
      html: MESSAGE.html,
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('passes an AbortSignal configured with custom timeoutMs', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('{"id":"email_2"}', { status: 200 }));
    const service = new ResendEmailService({ ...OPTIONS, timeoutMs: 2_500, fetchFn });

    await service.send(MESSAGE);

    const [, init] = fetchFn.mock.calls[0] ?? [];
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(init?.signal?.aborted).toBe(false);
  });

  it('throws a descriptive error when Resend responds with a non-2xx status', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('Invalid API key', { status: 401 }));
    const service = new ResendEmailService({ ...OPTIONS, fetchFn });

    await expect(service.send(MESSAGE)).rejects.toThrow(
      /Resend no pudo enviar el correo a owner@example\.com: 401 Invalid API key/,
    );
  });
});
