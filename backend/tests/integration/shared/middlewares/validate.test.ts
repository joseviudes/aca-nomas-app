import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../../../src/app.js';

interface ErrorBody {
  error: {
    code: string;
    message: string;
    details: { path: string; message: string }[];
  };
}

// La validación de caracteres de control corta antes del repositorio, así que no necesita la base.
describe('validate control characters in HTTP requests', () => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    server = createApp().listen(0);
    await new Promise<void>((resolve) => server.once('listening', resolve));
    const { port } = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('rejects GET /api/businesses?q=%00 with 400 VALIDATION_ERROR', async () => {
    const response = await fetch(`${baseUrl}/api/businesses?q=%00`);
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details).toEqual([
      { path: 'query.q', message: 'No puede contener caracteres de control' },
    ]);
  });

  it('rejects GET /api/businesses/%00 with 400 VALIDATION_ERROR', async () => {
    const response = await fetch(`${baseUrl}/api/businesses/%00`);
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details).toEqual([
      { path: 'params.slug', message: 'No puede contener caracteres de control' },
    ]);
  });
});
