import { describe, expect, it, vi } from 'vitest';
import { ConsoleEmailService } from '../../../src/infrastructure/email/console-email.service.js';

const MESSAGE = {
  to: 'owner@example.com',
  subject: 'Comercio aprobado',
  text: 'Tu comercio ya está publicado.',
  html: '<p>Tu comercio ya está publicado.</p>',
};

describe('ConsoleEmailService', () => {
  it('logs the email with console.info when silent is false', async () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const service = new ConsoleEmailService({ silent: false });

    await service.send(MESSAGE);

    expect(infoSpy).toHaveBeenCalledOnce();
    expect(infoSpy.mock.calls[0]?.[0]).toContain(MESSAGE.to);
    expect(infoSpy.mock.calls[0]?.[0]).toContain(MESSAGE.subject);
    expect(infoSpy.mock.calls[0]?.[0]).toContain(MESSAGE.text);
    infoSpy.mockRestore();
  });

  it('stays quiet when silent is true (default in test environment)', async () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const service = new ConsoleEmailService();

    await service.send(MESSAGE);

    expect(infoSpy).not.toHaveBeenCalled();
    infoSpy.mockRestore();
  });
});
