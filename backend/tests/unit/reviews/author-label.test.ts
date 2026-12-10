import { describe, expect, it } from 'vitest';
import { toAuthorLabel } from '../../../src/modules/reviews/domain/author-label.js';

describe('toAuthorLabel', () => {
  it('returns the trimmed visible name when present', () => {
    expect(toAuthorLabel('Lucía Gómez')).toBe('Lucía Gómez');
    expect(toAuthorLabel('  Martín Pereyra  ')).toBe('Martín Pereyra');
  });

  it('falls back to "Vecino" when name is null, undefined, or blank', () => {
    expect(toAuthorLabel(null)).toBe('Vecino');
    expect(toAuthorLabel(undefined)).toBe('Vecino');
    expect(toAuthorLabel('')).toBe('Vecino');
    expect(toAuthorLabel('   ')).toBe('Vecino');
  });
});
