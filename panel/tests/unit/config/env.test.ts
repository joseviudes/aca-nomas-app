import { describe, expect, it } from 'vitest';
import { parseEnv } from '../../../src/config/env';

describe('parseEnv', () => {
  it('uses localhost defaults outside production', () => {
    const parsed = parseEnv({}, false);
    expect(parsed.VITE_API_URL).toBe('http://localhost:3000/api');
    expect(parsed.VITE_WEB_URL).toBe('http://localhost:3001');
  });

  it('requires VITE_API_URL and VITE_WEB_URL in production', () => {
    expect(() => parseEnv({}, true)).toThrow(/obligatoria en producción/);
    expect(() => parseEnv({ VITE_API_URL: 'https://api.acanomas.com/api' }, true)).toThrow(
      /obligatoria en producción/,
    );
    expect(() => parseEnv({ VITE_WEB_URL: 'https://acanomas.com' }, true)).toThrow(
      /obligatoria en producción/,
    );
  });

  it('accepts production URLs and drops trailing slashes', () => {
    const parsed = parseEnv(
      {
        VITE_API_URL: 'https://api.acanomas.com/api/',
        VITE_WEB_URL: 'https://acanomas.com///',
      },
      true,
    );
    expect(parsed.VITE_API_URL).toBe('https://api.acanomas.com/api');
    expect(parsed.VITE_WEB_URL).toBe('https://acanomas.com');
  });

  it.each(['not-a-url', 'ftp://api.acanomas.com'])('rejects VITE_API_URL=%s', (url) => {
    expect(() => parseEnv({ VITE_API_URL: url }, false)).toThrow(/Variables de entorno inválidas/);
  });

  it.each(['not-a-url', 'ftp://acanomas.com'])('rejects VITE_WEB_URL=%s', (url) => {
    expect(() => parseEnv({ VITE_WEB_URL: url }, false)).toThrow(/Variables de entorno inválidas/);
  });
});
