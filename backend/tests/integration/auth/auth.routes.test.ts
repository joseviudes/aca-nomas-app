import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../../src/app.js';
import { AuthController } from '../../../src/modules/auth/controllers/auth.controller.js';
import { AuthService } from '../../../src/modules/auth/services/auth.service.js';
import type {
  NewUser,
  UserRecord,
  UserRepository,
} from '../../../src/shared/ports/user.repository.js';

// Repositorio falso en memoria: prueba el contrato HTTP de /api/auth/register sin depender de PostgreSQL.
class InMemoryUserRepository implements UserRepository {
  readonly users: (UserRecord & { passwordHash: string })[] = [];

  findByEmail(email: string): Promise<UserRecord | null> {
    return Promise.resolve(this.users.find((user) => user.email === email) ?? null);
  }

  create(data: NewUser): Promise<UserRecord> {
    const user = { id: `user-${this.users.length + 1}`, ...data };
    this.users.push(user);
    return Promise.resolve(user);
  }

  clear(): void {
    this.users.length = 0;
  }
}

describe('POST /api/auth/register', () => {
  let server: Server;
  let baseUrl: string;
  let repository: InMemoryUserRepository;

  beforeAll(async () => {
    repository = new InMemoryUserRepository();
    const authController = new AuthController(new AuthService(repository));
    server = createApp({ authController }).listen(0);
    await new Promise<void>((resolve) => server.once('listening', resolve));
    const { port } = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  beforeEach(() => {
    repository.clear();
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  function postRegister(body: unknown) {
    return fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  it('crea la cuenta de dueño (201) y devuelve solo id y email en minúsculas', async () => {
    const response = await postRegister({
      email: '  Duena@Ejemplo.com  ',
      password: 'una-clave-segura',
    });
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(201);
    expect(body).toEqual({
      id: expect.any(String),
      email: 'duena@ejemplo.com',
    });
    expect(body).not.toHaveProperty('passwordHash');
  });

  it('responde 400 VALIDATION_ERROR cuando los datos no son válidos', async () => {
    const response = await postRegister({
      email: 'no-es-un-email',
      password: 'corta',
    });
    const body = (await response.json()) as {
      error: { code: string; message: string; details: unknown[] };
    };

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details.length).toBeGreaterThan(0);
  });

  it('responde 409 EMAIL_TAKEN cuando el email ya está registrado', async () => {
    await postRegister({
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });

    const duplicate = await postRegister({
      email: 'DUENA@ejemplo.com',
      password: 'otra-clave-segura',
    });
    const body = (await duplicate.json()) as {
      error: { code: string; message: string; details: unknown[] };
    };

    expect(duplicate.status).toBe(409);
    expect(body.error.code).toBe('EMAIL_TAKEN');
  });
});
