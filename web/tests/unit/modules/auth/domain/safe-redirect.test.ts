import { describe, expect, it } from 'vitest';
import { safeRedirect } from '@/modules/auth/domain/safe-redirect';

describe('safeRedirect', () => {
  it('accepts valid internal relative paths', () => {
    expect(safeRedirect('/guardados')).toBe('/guardados');
    expect(safeRedirect('/negocios/panaderia-la-espiga?pagina=2')).toBe(
      '/negocios/panaderia-la-espiga?pagina=2',
    );
  });

  it.each([
    [undefined],
    [null],
    [''],
    ['   '],
    ['https://evil.example.com'],
    ['//evil.example.com'],
    ['/\\evil.example.com'],
    ['javascript:alert(1)'],
    ['guardados'],
  ])('falls back to / for unsafe or empty path %s', (input) => {
    expect(safeRedirect(input)).toBe('/');
  });
});
