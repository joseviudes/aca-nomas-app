import bcrypt from 'bcrypt';
import { describe, expect, it } from 'vitest';
import {
  EmailTakenError,
  InvalidCredentialsError,
} from '../../../src/modules/auth/domain/auth.errors.js';
import { AuthService } from '../../../src/modules/auth/services/auth.service.js';
import type { AuthenticatedUser, TokenService } from '../../../src/shared/ports/token.service.js';
import { InMemoryUserRepository } from '../../support/in-memory-user.repository.js';

// Token falso: así la prueba ve qué datos entran al token sin depender de JWT.
class FakeTokenService implements TokenService {
  readonly signed: AuthenticatedUser[] = [];

  sign(user: AuthenticatedUser): string {
    this.signed.push(user);
    return `token-de-${user.id}`;
  }

  verify(): AuthenticatedUser | null {
    return null;
  }
}

function setup() {
  const repository = new InMemoryUserRepository();
  const tokens = new FakeTokenService();
  return { repository, tokens, service: new AuthService(repository, tokens) };
}

const body = { email: 'duena@ejemplo.com', password: 'una-clave-segura' };

describe('AuthService.register', () => {
  it('crea la cuenta y devuelve id, email, name y role', async () => {
    const { service } = setup();

    const result = await service.register(body);

    expect(result).toEqual({
      id: expect.any(String),
      email: body.email,
      name: null,
      role: 'owner',
    });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('guarda y devuelve name cuando se envía en el registro', async () => {
    const { repository, service } = setup();

    const result = await service.register({ ...body, name: 'Lucía Gómez', role: 'customer' });

    expect(result).toEqual({
      id: expect.any(String),
      email: body.email,
      name: 'Lucía Gómez',
      role: 'customer',
    });
    expect(repository.users[0]?.name).toBe('Lucía Gómez');
  });

  it('guarda la contraseña con hash, no en texto plano', async () => {
    const { repository, service } = setup();

    await service.register(body);

    const saved = repository.users[0];
    expect(saved?.passwordHash).not.toBe(body.password);
    expect(await bcrypt.compare(body.password, saved?.passwordHash ?? '')).toBe(true);
  });

  it('crea la cuenta con el rol owner por defecto', async () => {
    const { repository, service } = setup();

    await service.register(body);

    expect(repository.users[0]?.role).toBe('owner');
  });

  it('crea la cuenta con rol customer cuando se indica en el registro', async () => {
    const { repository, service } = setup();

    const result = await service.register({ ...body, role: 'customer' });

    expect(result.role).toBe('customer');
    expect(repository.users[0]?.role).toBe('customer');
  });

  it('lanza EMAIL_TAKEN si el email ya está registrado', async () => {
    const { repository, service } = setup();
    await service.register(body);

    const second = service.register(body);

    await expect(second).rejects.toBeInstanceOf(EmailTakenError);
    await expect(second).rejects.toMatchObject({ statusCode: 409, code: 'EMAIL_TAKEN' });
    expect(repository.users).toHaveLength(1);
  });
});

describe('AuthService.login', () => {
  it('devuelve el usuario y un token con su id y su rol', async () => {
    const { service, tokens } = setup();
    const { id } = await service.register(body);

    const result = await service.login(body);

    expect(result.user).toEqual({ id, email: body.email, name: null, role: 'owner' });
    expect(result.token).toBe(`token-de-${id}`);
    expect(tokens.signed).toEqual([{ id, role: 'owner' }]);
  });

  it('no devuelve el hash de la contraseña', async () => {
    const { service } = setup();
    await service.register(body);

    const result = await service.login(body);

    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('lanza INVALID_CREDENTIALS (401) si la contraseña no coincide', async () => {
    const { service, tokens } = setup();
    await service.register(body);

    const attempt = service.login({ ...body, password: 'otra-clave-distinta' });

    await expect(attempt).rejects.toBeInstanceOf(InvalidCredentialsError);
    await expect(attempt).rejects.toMatchObject({ statusCode: 401, code: 'INVALID_CREDENTIALS' });
    expect(tokens.signed).toHaveLength(0);
  });

  it('da exactamente el mismo error si el email no tiene cuenta', async () => {
    const { service, tokens } = setup();
    await service.register(body);

    const wrongPassword = await service
      .login({ ...body, password: 'otra-clave-distinta' })
      .catch((error: unknown) => error);
    const unknownEmail = await service
      .login({ email: 'nadie@ejemplo.com', password: body.password })
      .catch((error: unknown) => error);

    expect(unknownEmail).toBeInstanceOf(InvalidCredentialsError);
    expect(wrongPassword).toBeInstanceOf(InvalidCredentialsError);
    expect(unknownEmail).toMatchObject({
      statusCode: (wrongPassword as InvalidCredentialsError).statusCode,
      code: (wrongPassword as InvalidCredentialsError).code,
      message: (wrongPassword as InvalidCredentialsError).message,
    });
    expect(tokens.signed).toHaveLength(0);
  });
});

describe('AuthService.getSessionUser', () => {
  it('devuelve id, email y rol de la cuenta', async () => {
    const { service } = setup();
    const { id } = await service.register(body);

    await expect(service.getSessionUser(id)).resolves.toEqual({
      id,
      email: body.email,
      name: null,
      role: 'owner',
    });
  });

  it('lanza UNAUTHORIZED (401) si la cuenta ya no existe', async () => {
    const { service } = setup();

    await expect(service.getSessionUser('user-borrado')).rejects.toMatchObject({
      statusCode: 401,
      code: 'UNAUTHORIZED',
    });
  });
});
