import { describe, expect, it } from 'vitest';
import { EnvValidationError, parseEnv } from '../../../src/config/env.js';

const DATABASE_URL = 'postgresql://user:password@localhost:5432/aca_nomas';
// Valor de prueba: no es un secreto real.
const JWT_SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';
// Valores de prueba de Supabase Storage: no son una clave real.
const SUPABASE = {
  SUPABASE_URL: 'https://proyecto.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'clave-de-servicio-de-prueba',
  SUPABASE_STORAGE_BUCKET: 'business-photos',
};
const PRODUCTION = {
  DATABASE_URL,
  NODE_ENV: 'production',
  CORS_ORIGINS: 'https://acanomas.com',
  JWT_SECRET,
};

describe('parseEnv', () => {
  it('applies defaults when optional variables are missing', () => {
    expect(parseEnv({ DATABASE_URL })).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
      TRUST_PROXY: 0,
      DATABASE_URL,
      CORS_ORIGINS: ['http://localhost:3001', 'http://localhost:3002'],
      JWT_SECRET: expect.any(String),
      COOKIE_SAME_SITE: 'lax',
      STORAGE_LOCAL_DIR: 'uploads',
      STORAGE: {
        driver: 'local',
        directory: 'uploads',
        publicUrl: 'http://localhost:3000/uploads',
      },
      EMAIL_DRIVER: 'console',
      EMAIL: { driver: 'console' },
      ADMIN_NOTIFICATION_EMAIL: 'admin@example.com',
      PANEL_URL: 'http://localhost:3002',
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
      STORAGE_DRIVER: 'supabase',
      ...SUPABASE,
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

  describe('almacenamiento de fotos (D-14)', () => {
    it('usa el disco local por defecto fuera de producción', () => {
      expect(parseEnv({ DATABASE_URL, PORT: '4000' }).STORAGE).toEqual({
        driver: 'local',
        directory: 'uploads',
        publicUrl: 'http://localhost:4000/uploads',
      });
    });

    it('toma la carpeta y la dirección pública que se le dan', () => {
      const env = parseEnv({
        DATABASE_URL,
        STORAGE_LOCAL_DIR: 'fotos',
        STORAGE_PUBLIC_URL: 'https://api.acanomas.com/uploads',
      });
      expect(env.STORAGE).toEqual({
        driver: 'local',
        directory: 'fotos',
        publicUrl: 'https://api.acanomas.com/uploads',
      });
    });

    it('arma la configuración de Supabase', () => {
      expect(parseEnv({ DATABASE_URL, STORAGE_DRIVER: 'supabase', ...SUPABASE }).STORAGE).toEqual({
        driver: 'supabase',
        url: SUPABASE.SUPABASE_URL,
        serviceRoleKey: SUPABASE.SUPABASE_SERVICE_ROLE_KEY,
        bucket: SUPABASE.SUPABASE_STORAGE_BUCKET,
      });
    });

    it.each(Object.keys(SUPABASE))('con supabase, exige %s', (name) => {
      const source = { DATABASE_URL, STORAGE_DRIVER: 'supabase', ...SUPABASE, [name]: undefined };
      expect(() => parseEnv(source)).toThrow(new RegExp(name));
    });

    it('en producción exige elegir el driver', () => {
      expect(() => parseEnv(PRODUCTION)).toThrow(/STORAGE_DRIVER/);
    });

    it('en producción con local exige la dirección pública', () => {
      expect(() => parseEnv({ ...PRODUCTION, STORAGE_DRIVER: 'local' })).toThrow(
        /STORAGE_PUBLIC_URL/,
      );
    });

    it('rechaza un driver desconocido', () => {
      expect(() => parseEnv({ DATABASE_URL, STORAGE_DRIVER: 's3' })).toThrow(EnvValidationError);
    });
  });

  describe('email and moderation settings', () => {
    it('uses console driver by default and strips trailing slash from PANEL_URL', () => {
      const env = parseEnv({ DATABASE_URL, PANEL_URL: 'https://panel.acanomas.com/' });
      expect(env.EMAIL).toEqual({ driver: 'console' });
      expect(env.PANEL_URL).toBe('https://panel.acanomas.com');
    });

    it('builds resend config when EMAIL_DRIVER=resend with required fields', () => {
      const env = parseEnv({
        DATABASE_URL,
        EMAIL_DRIVER: 'resend',
        RESEND_API_KEY: 're_test_123',
        EMAIL_FROM: 'AcáNomás <hola@acanomas.com>',
      });
      expect(env.EMAIL).toEqual({
        driver: 'resend',
        apiKey: 're_test_123',
        from: 'AcáNomás <hola@acanomas.com>',
      });
    });

    it.each(['RESEND_API_KEY', 'EMAIL_FROM'])('requires %s when EMAIL_DRIVER=resend', (missing) => {
      const source = {
        DATABASE_URL,
        EMAIL_DRIVER: 'resend',
        RESEND_API_KEY: 're_test_123',
        EMAIL_FROM: 'AcáNomás <hola@acanomas.com>',
        [missing]: undefined,
      };
      expect(() => parseEnv(source)).toThrow(new RegExp(missing));
    });

    it('leaves ADMIN_NOTIFICATION_EMAIL undefined in production when not set', () => {
      const env = parseEnv({
        ...PRODUCTION,
        STORAGE_DRIVER: 'supabase',
        ...SUPABASE,
      });
      expect(env.ADMIN_NOTIFICATION_EMAIL).toBeUndefined();
    });

    it('rejects an invalid ADMIN_NOTIFICATION_EMAIL', () => {
      expect(() => parseEnv({ DATABASE_URL, ADMIN_NOTIFICATION_EMAIL: 'no-es-un-email' })).toThrow(
        EnvValidationError,
      );
    });
  });

  describe('TRUST_PROXY', () => {
    it('defaults to 0 in development and test, and to 1 in production', () => {
      expect(parseEnv({ DATABASE_URL, NODE_ENV: 'development' }).TRUST_PROXY).toBe(0);
      expect(parseEnv({ DATABASE_URL, NODE_ENV: 'test' }).TRUST_PROXY).toBe(0);
      expect(
        parseEnv({
          ...PRODUCTION,
          STORAGE_DRIVER: 'supabase',
          ...SUPABASE,
        }).TRUST_PROXY,
      ).toBe(1);
    });

    it.each([
      ['0', 0],
      ['1', 1],
      ['2', 2],
    ])('accepts custom non-negative integer TRUST_PROXY=%s', (raw, expected) => {
      expect(parseEnv({ DATABASE_URL, TRUST_PROXY: raw }).TRUST_PROXY).toBe(expected);
    });

    it('allows overriding TRUST_PROXY=0 in production', () => {
      expect(
        parseEnv({
          ...PRODUCTION,
          TRUST_PROXY: '0',
          STORAGE_DRIVER: 'supabase',
          ...SUPABASE,
        }).TRUST_PROXY,
      ).toBe(0);
    });

    it.each(['', '-1', '1.5', 'abc'])('rejects invalid TRUST_PROXY=%j', (raw) => {
      expect(() => parseEnv({ DATABASE_URL, TRUST_PROXY: raw })).toThrow(EnvValidationError);
    });
  });
});
