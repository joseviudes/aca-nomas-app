import jwt from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';

// Valores de prueba: no son secretos reales.
const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';
const user = { id: 'user-1', role: 'owner' } as const;

describe('JwtTokenService', () => {
  const service = new JwtTokenService(SECRET, 60);

  it('lee el usuario de un token que él mismo firmó', () => {
    expect(service.verify(service.sign(user))).toEqual(user);
    expect(service.verify(service.sign({ id: 'customer-1', role: 'customer' }))).toEqual({
      id: 'customer-1',
      role: 'customer',
    });
  });

  it('el token lleva solo el id, el rol y las fechas de emisión y vencimiento', () => {
    const payload = jwt.decode(service.sign(user)) as Record<string, unknown>;

    expect(Object.keys(payload).sort()).toEqual(['exp', 'iat', 'role', 'sub']);
  });

  it('vence a los segundos indicados', () => {
    const { iat, exp } = jwt.decode(service.sign(user)) as { iat: number; exp: number };

    expect(exp - iat).toBe(60);
  });

  it('rechaza un token vencido', () => {
    const expired = jwt.sign({ role: 'owner' }, SECRET, { subject: user.id, expiresIn: -10 });

    expect(service.verify(expired)).toBeNull();
  });

  it('rechaza un token firmado con otra clave', () => {
    const other = new JwtTokenService('otra-clave-de-prueba-de-al-menos-32-caracteres', 60);

    expect(service.verify(other.sign(user))).toBeNull();
  });

  it('rechaza un token con el contenido alterado', () => {
    const [header, , signature] = service.sign(user).split('.');
    const forged = Buffer.from(JSON.stringify({ sub: 'user-1', role: 'admin' })).toString(
      'base64url',
    );

    expect(service.verify(`${header}.${forged}.${signature}`)).toBeNull();
  });

  it('rechaza un token sin firma (alg none)', () => {
    const unsigned = jwt.sign({ role: 'admin' }, '', { algorithm: 'none', subject: user.id });

    expect(service.verify(unsigned)).toBeNull();
  });

  it('rechaza un token firmado con otro algoritmo', () => {
    const hs512 = jwt.sign({ role: 'owner' }, SECRET, { algorithm: 'HS512', subject: user.id });

    expect(service.verify(hs512)).toBeNull();
  });

  it('rechaza un token firmado bien pero con un rol desconocido', () => {
    const token = jwt.sign({ role: 'superadmin' }, SECRET, { subject: user.id, expiresIn: 60 });

    expect(service.verify(token)).toBeNull();
  });

  it('rechaza un token firmado bien pero sin sub', () => {
    const token = jwt.sign({ role: 'owner' }, SECRET, { expiresIn: 60 });

    expect(service.verify(token)).toBeNull();
  });

  it.each(['', 'esto-no-es-un-jwt', 'a.b.c'])('rechaza el texto %j', (text) => {
    expect(service.verify(text)).toBeNull();
  });
});
