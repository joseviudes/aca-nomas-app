import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/config/env';

describe('parseEnv', () => {
  it('uses localhost defaults outside production', () => {
    const parsed = parseEnv({}, false);
    expect(parsed.NEXT_PUBLIC_API_URL).toBe('http://localhost:3000/api');
    expect(parsed.NEXT_PUBLIC_PANEL_URL).toBe('http://localhost:3002');
  });

  it('requires NEXT_PUBLIC_API_URL and NEXT_PUBLIC_PANEL_URL in production', () => {
    expect(() => parseEnv({}, true)).toThrow(/obligatoria en producción/);
    expect(() => parseEnv({ NEXT_PUBLIC_API_URL: 'https://api.acanomas.com/api' }, true)).toThrow(
      /obligatoria en producción/,
    );
    expect(() => parseEnv({ NEXT_PUBLIC_PANEL_URL: 'https://panel.acanomas.com' }, true)).toThrow(
      /obligatoria en producción/,
    );
  });

  it('accepts public URLs in production and drops trailing slashes', () => {
    const parsed = parseEnv(
      {
        NEXT_PUBLIC_API_URL: 'https://api.acanomas.com/api/',
        NEXT_PUBLIC_PANEL_URL: 'https://panel.acanomas.com/',
      },
      true,
    );
    expect(parsed.NEXT_PUBLIC_API_URL).toBe('https://api.acanomas.com/api');
    expect(parsed.NEXT_PUBLIC_PANEL_URL).toBe('https://panel.acanomas.com');
  });

  it('leaves API_INTERNAL_URL undefined when it is not set', () => {
    expect(parseEnv({}, false).API_INTERNAL_URL).toBeUndefined();
  });

  it('accepts API_INTERNAL_URL and drops the trailing slash', () => {
    expect(parseEnv({ API_INTERNAL_URL: 'http://api:3000/api/' }, false).API_INTERNAL_URL).toBe(
      'http://api:3000/api',
    );
  });

  it('rejects an invalid API_INTERNAL_URL', () => {
    expect(() => parseEnv({ API_INTERNAL_URL: 'api:3000' }, false)).toThrow(
      /Variables de entorno inválidas/,
    );
  });

  it.each(['not-a-url', 'ftp://api.acanomas.com'])('rejects NEXT_PUBLIC_API_URL=%s', (url) => {
    expect(() => parseEnv({ NEXT_PUBLIC_API_URL: url }, false)).toThrow(
      /Variables de entorno inválidas/,
    );
  });

  it.each(['not-a-url', 'ftp://panel.acanomas.com'])('rejects NEXT_PUBLIC_PANEL_URL=%s', (url) => {
    expect(() => parseEnv({ NEXT_PUBLIC_PANEL_URL: url }, false)).toThrow(
      /Variables de entorno inválidas/,
    );
  });
});
