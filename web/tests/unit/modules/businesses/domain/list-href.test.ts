import { describe, expect, it } from 'vitest';
import { listHref } from '@/modules/businesses/domain/list-href';

describe('listHref', () => {
  it('links the first page of all categories to the home without params', () => {
    expect(listHref()).toBe('/');
    expect(listHref({ page: 1 })).toBe('/');
  });

  it.each([0, -1])('treats page %d as the first one', (page) => {
    expect(listHref({ page })).toBe('/');
    expect(listHref({ page, category: 'kiosco' })).toBe('/?rubro=kiosco');
  });

  it('puts the other pages in ?pagina=', () => {
    expect(listHref({ page: 3 })).toBe('/?pagina=3');
  });

  it('puts the category in ?rubro= and leaves the first page without param', () => {
    expect(listHref({ category: 'panaderia' })).toBe('/?rubro=panaderia');
  });

  it('keeps the category when changing page', () => {
    expect(listHref({ page: 2, category: 'panaderia' })).toBe('/?rubro=panaderia&pagina=2');
  });

  it('encodes the category', () => {
    expect(listHref({ category: 'a&b' })).toBe('/?rubro=a%26b');
  });

  it('puts the search in ?q=', () => {
    expect(listHref({ search: 'pan' })).toBe('/?q=pan');
  });

  it('keeps the search with the category and the page, in that order', () => {
    expect(listHref({ search: 'pan', category: 'panaderia', page: 2 })).toBe(
      '/?q=pan&rubro=panaderia&pagina=2',
    );
  });

  it('leaves an empty search without param', () => {
    expect(listHref({ search: '' })).toBe('/');
    expect(listHref({ search: '', category: 'kiosco' })).toBe('/?rubro=kiosco');
  });

  it('encodes the search', () => {
    expect(listHref({ search: 'café con leche' })).toBe('/?q=caf%C3%A9+con+leche');
  });

  it('puts openNow in ?abierto=si and omits it when false', () => {
    expect(listHref({ openNow: true })).toBe('/?abierto=si');
    expect(listHref({ openNow: false })).toBe('/');
  });

  it('keeps search, category, openNow and page in that order', () => {
    expect(listHref({ search: 'pan', category: 'panaderia', openNow: true, page: 2 })).toBe(
      '/?q=pan&rubro=panaderia&abierto=si&pagina=2',
    );
  });

  it('puts locality in ?locality= and preserves it with all other filters', () => {
    expect(listHref({ locality: 'goya' })).toBe('/?locality=goya');
    expect(
      listHref({ locality: 'goya', search: 'pan', category: 'panaderia', openNow: true, page: 2 }),
    ).toBe('/?locality=goya&q=pan&rubro=panaderia&abierto=si&pagina=2');
  });

  it('omits locality when undefined or empty', () => {
    expect(listHref({ locality: undefined })).toBe('/');
    expect(listHref({ locality: '' })).toBe('/');
  });
});
