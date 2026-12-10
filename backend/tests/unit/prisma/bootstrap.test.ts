import { describe, expect, it } from 'vitest';
import { parseBootstrapAdminEnv } from '../../../prisma/bootstrap.js';
import { CATEGORIES, LOCALITIES } from '../../../prisma/catalog.js';
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from '../../../src/shared/contract/constants.js';

describe('bootstrap catalog', () => {
  it('keeps Mantilla first among the 10 Corrientes localities', () => {
    expect(LOCALITIES).toHaveLength(10);
    expect(LOCALITIES[0].slug).toBe('mantilla');
    expect(new Set(LOCALITIES.map((locality) => locality.slug)).size).toBe(10);
  });

  it('defines 14 categories with unique slugs', () => {
    expect(CATEGORIES).toHaveLength(14);
    expect(new Set(CATEGORIES.map((category) => category.slug)).size).toBe(14);
  });
});

describe('parseBootstrapAdminEnv', () => {
  it('returns null when neither ADMIN_EMAIL nor ADMIN_PASSWORD is provided', () => {
    expect(parseBootstrapAdminEnv({})).toBeNull();
    expect(parseBootstrapAdminEnv({ ADMIN_EMAIL: '   ', ADMIN_PASSWORD: '' })).toBeNull();
  });

  it('normalizes email and defaults name to Administrador when valid credentials are provided', () => {
    const result = parseBootstrapAdminEnv({
      ADMIN_EMAIL: '  Admin@AcaNomas.com  ',
      ADMIN_PASSWORD: 'a'.repeat(MIN_PASSWORD_LENGTH),
    });

    expect(result).toEqual({
      email: 'admin@acanomas.com',
      password: 'a'.repeat(MIN_PASSWORD_LENGTH),
      name: 'Administrador',
    });
  });

  it('uses trimmed ADMIN_NAME when provided', () => {
    const result = parseBootstrapAdminEnv({
      ADMIN_EMAIL: 'admin@acanomas.com',
      ADMIN_PASSWORD: 'clave-segura-123',
      ADMIN_NAME: '  Laura Moderadora  ',
    });

    expect(result).toEqual({
      email: 'admin@acanomas.com',
      password: 'clave-segura-123',
      name: 'Laura Moderadora',
    });
  });

  it('throws when only ADMIN_EMAIL is set without ADMIN_PASSWORD', () => {
    expect(() =>
      parseBootstrapAdminEnv({
        ADMIN_EMAIL: 'admin@acanomas.com',
      }),
    ).toThrow(/ADMIN_EMAIL y ADMIN_PASSWORD/);
  });

  it('throws when only ADMIN_PASSWORD is set without ADMIN_EMAIL', () => {
    expect(() =>
      parseBootstrapAdminEnv({
        ADMIN_PASSWORD: 'clave-segura-123',
      }),
    ).toThrow(/ADMIN_EMAIL y ADMIN_PASSWORD/);
  });

  it('throws when ADMIN_EMAIL is not a valid email', () => {
    expect(() =>
      parseBootstrapAdminEnv({
        ADMIN_EMAIL: 'correo-invalido',
        ADMIN_PASSWORD: 'clave-segura-123',
      }),
    ).toThrow(/Variables de administrador inválidas/);
  });

  it('throws when ADMIN_PASSWORD is shorter than MIN_PASSWORD_LENGTH', () => {
    expect(() =>
      parseBootstrapAdminEnv({
        ADMIN_EMAIL: 'admin@acanomas.com',
        ADMIN_PASSWORD: 'a'.repeat(MIN_PASSWORD_LENGTH - 1),
      }),
    ).toThrow(/Variables de administrador inválidas/);
  });

  it('throws when ADMIN_PASSWORD exceeds MAX_PASSWORD_LENGTH', () => {
    expect(() =>
      parseBootstrapAdminEnv({
        ADMIN_EMAIL: 'admin@acanomas.com',
        ADMIN_PASSWORD: 'a'.repeat(MAX_PASSWORD_LENGTH + 1),
      }),
    ).toThrow(/Variables de administrador inválidas/);
  });
});
