import { describe, expect, it } from 'vitest';
import {
  businessListFixture,
  categoryListFixture,
  localityListFixture,
} from '@/modules/businesses/api/businesses.fixtures';

// Los datos de ejemplo tienen que comportarse como la API, porque las pruebas se apoyan en ellos.
describe('businessListFixture', () => {
  it('filters by category and counts only that category', () => {
    const result = businessListFixture({ page: 1, limit: 20, category: 'panaderia' });

    expect(result.total).toBe(3);
    expect(result.data.every((business) => business.category.slug === 'panaderia')).toBe(true);
  });

  it('returns an empty page with the category total for a page out of range', () => {
    expect(businessListFixture({ page: 2, limit: 20, category: 'panaderia' })).toEqual({
      data: [],
      page: 2,
      limit: 20,
      total: 3,
    });
  });

  it('returns an empty list with total 0 for a category that does not exist', () => {
    expect(businessListFixture({ page: 1, limit: 20, category: 'heladeria' })).toMatchObject({
      data: [],
      total: 0,
    });
  });

  it('finds the search text without caring about accents or case', () => {
    const result = businessListFixture({ page: 1, limit: 20, search: 'CAFE' });

    expect(result.data.map(({ name }) => name)).toEqual([
      'Café La Galería',
      'Cafetería El Molino',
      'Café de la Estación',
    ]);
  });

  it('finds the search text in the description too', () => {
    const result = businessListFixture({ page: 1, limit: 20, search: 'empanadas' });

    expect(result.data.map(({ slug }) => slug)).toEqual(['rotiseria-sabores']);
  });

  it('treats ñ as n, like unaccent', () => {
    const result = businessListFixture({ page: 1, limit: 20, search: 'dona' });

    expect(result.data.map(({ name }) => name)).toEqual(['Almacén Doña Rosa']);
  });

  it('combines the search with the category and counts only what matches both', () => {
    const result = businessListFixture({ page: 1, limit: 1, category: 'cafeteria', search: 'la' });

    expect(result.total).toBe(2);
    expect(result.data.map(({ name }) => name)).toEqual(['Café La Galería']);
  });

  it('returns an empty list with total 0 when nothing matches the search', () => {
    expect(businessListFixture({ page: 1, limit: 20, search: 'zzzz' })).toMatchObject({
      data: [],
      total: 0,
    });
  });

  it('filters only open businesses when openNow is true', () => {
    const result = businessListFixture({ page: 1, limit: 20, openNow: true });

    expect(result.total).toBeGreaterThan(0);
    expect(result.data.every((business) => business.status.state === 'open')).toBe(true);
  });

  it('filters by locality slug', () => {
    const result = businessListFixture({ page: 1, limit: 20, locality: 'goya' });

    expect(result.total).toBeGreaterThan(0);
    expect(result.data.every((business) => business.locality.slug === 'goya')).toBe(true);
  });
});

describe('localityListFixture', () => {
  it('returns localities sorted by province and name', () => {
    const result = localityListFixture();

    expect(result.data.length).toBeGreaterThan(1);
    expect(result.data.map((loc) => `${loc.province}:${loc.name}`)).toEqual([
      'Chaco:Resistencia',
      'Corrientes:Goya',
      'Corrientes:Mantilla',
    ]);
  });
});

describe('categoryListFixture', () => {
  it('sorts the categories by name, like the API', () => {
    const names = categoryListFixture().data.map(({ name }) => name);

    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'es')));
    expect(names[0]).toBe('Almacén');
  });
});
