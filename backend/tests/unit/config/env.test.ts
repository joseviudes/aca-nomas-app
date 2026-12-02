import { describe, expect, it } from 'vitest';
import { EnvValidationError, parseEnv } from '../../../src/config/env.js';

const DATABASE_URL = 'postgresql://user:password@localhost:5432/aca_nomas';
// Valor de prueba: no es un secreto real.
const JWT_SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';

describe('parseEnv', () => {
  it('applies defaults when optional variables are missing', () => {
    expect(parseEnv({ DATABASE_URL })).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
      DATABASE_URL,
      CORS_ORIGINS: ['http://localhost:3001', 'http://localhost:3002'],
      JWT_SECRET: expect.any(String),
      COOKIE_SAME_SITE: 'lax',
    });
  });

  it('splits CORS_ORIGINS, trims spaces and drops the trailing slash', () => {
    const CORS_ORIGINS = ' https://acanomas.com/ , https://panel.acanomas.com ';
    expect(parseEnv({ DATABASE_URL, CORS_ORIGINS }).CORS_ORIGINS).toEqual([
      'https://acanomas.com',
      'https://panel.acanomas.com',
    ]);
  });

  it('requires CORS_ORIGINS in production', () => {
    expect(() => parseEnv({ DATABASE_URL, NODE_ENV: 'production' })).toThrow(/CORS_ORIGINS/);
  });

  it('accepts CORS_ORIGINS in production when it is set', () => {
    const env = parseEnv({
      DATABASE_URL,
      NODE_ENV: 'production',
      CORS_ORIGINS: 'https://acanomas.com',
      JWT_SECRET,
    });
    expect(env.CORS_ORIGINS).toEqual(['https://acanomas.com']);
  });

  it.each(['', ' , ', 'not-a-url', 'ftp://acanomas.com'])('rejects CORS_ORIGINS=%j', (origins) => {
    expect(() => parseEnv({ DATABASE_URL, CORS_ORIGINS: origins })).toThrow(EnvValidationError);
  });

  it('requires JWT_SECRET in production', () => {
    expect(() =>
      parseEnv({ DATABASE_URL, NODE_ENV: 'production', CORS_ORIGINS: 'https://acanomas.com' }),
    ).toThrow(/JWT_SECRET/);
  });

  it('uses the JWT_SECRET it is given', () => {
    expect(parseEnv({ DATABASE_URL, JWT_SECRET }).JWT_SECRET).toBe(JWT_SECRET);
  });

  it('rejects a JWT_SECRET shorter than 32 characters', () => {
    expect(() => parseEnv({ DATABASE_URL, JWT_SECRET: 'corta' })).toThrow(EnvValidationError);
  });

  it.each(['lax', 'strict', 'none'])('accepts COOKIE_SAME_SITE=%s', (sameSite) => {
    expect(parseEnv({ DATABASE_URL, COOKIE_SAME_SITE: sameSite }).COOKIE_SAME_SITE).toBe(sameSite);
  });

  it('rejects an unknown COOKIE_SAME_SITE', () => {
    expect(() => parseEnv({ DATABASE_URL, COOKIE_SAME_SITE: 'cualquiera' })).toThrow(
      EnvValidationError,
    );
  });

  it('converts PORT from string to number', () => {
    expect(parseEnv({ DATABASE_URL, PORT: '4000' }).PORT).toBe(4000);
  });

  it.each(['abc', '0', '70000', '3.5'])('rejects PORT=%s', (port) => {
    expect(() => parseEnv({ DATABASE_URL, PORT: port })).toThrow(EnvValidationError);
  });

  it('rejects an unknown NODE_ENV', () => {
    expect(() => parseEnv({ DATABASE_URL, NODE_ENV: 'staging' })).toThrow(EnvValidationError);
  });

  it('requires DATABASE_URL', () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/);
  });

  it.each(['not-a-url', 'mysql://user@localhost/aca_nomas'])('rejects DATABASE_URL=%s', (url) => {
    expect(() => parseEnv({ DATABASE_URL: url })).toThrow(EnvValidationError);
  });

  it('accepts the postgres:// shorthand', () => {
    const url = 'postgres://user@localhost:5432/aca_nomas';
    expect(parseEnv({ DATABASE_URL: url }).DATABASE_URL).toBe(url);
  });
});
