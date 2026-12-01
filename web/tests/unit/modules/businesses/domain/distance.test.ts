import { describe, expect, it } from 'vitest';
import { formatBusinessCategoryMeta, formatDistance } from '@/modules/businesses/domain/distance';

describe('formatDistance', () => {
  it.each([
    null,
    undefined,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    -1,
    -0.1,
  ])('returns null for invalid value %s', (value) => {
    expect(formatDistance(value)).toBeNull();
  });

  it('formats distances under 1000 meters as rounded whole meters', () => {
    expect(formatDistance(0)).toBe('0 m');
    expect(formatDistance(350)).toBe('350 m');
    expect(formatDistance(350.4)).toBe('350 m');
    expect(formatDistance(350.6)).toBe('351 m');
    expect(formatDistance(999.4)).toBe('999 m');
  });

  it('formats 999.5 meters and above as kilometers with one decimal in es-AR', () => {
    expect(formatDistance(999.6)).toBe('1,0 km');
    expect(formatDistance(1000)).toBe('1,0 km');
    expect(formatDistance(1400)).toBe('1,4 km');
    expect(formatDistance(1450)).toBe('1,5 km');
    expect(formatDistance(12340)).toBe('12,3 km');
  });
});

describe('formatBusinessCategoryMeta', () => {
  it('returns only the category name when distanceLabel is missing or empty', () => {
    expect(formatBusinessCategoryMeta('Panadería')).toBe('Panadería');
    expect(formatBusinessCategoryMeta('Panadería', null)).toBe('Panadería');
    expect(formatBusinessCategoryMeta('Panadería', undefined)).toBe('Panadería');
    expect(formatBusinessCategoryMeta('Panadería', '   ')).toBe('Panadería');
  });

  it('joins category name and distance label with a middle dot', () => {
    expect(formatBusinessCategoryMeta('Panadería', '350 m')).toBe('Panadería · 350 m');
    expect(formatBusinessCategoryMeta('Farmacia', '1,4 km')).toBe('Farmacia · 1,4 km');
  });
});
