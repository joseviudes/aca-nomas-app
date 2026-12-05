import { describe, expect, it } from 'vitest';
import {
  normalizeSearchInput,
  searchHrefIfChanged,
} from '@/modules/businesses/domain/search-field';

describe('normalizeSearchInput', () => {
  it('trims the text', () => {
    expect(normalizeSearchInput('  pan  ')).toBe('pan');
  });

  it.each(['', '   '])('treats %j as no search', (value) => {
    expect(normalizeSearchInput(value)).toBeUndefined();
  });

  it('removes the control characters of a pasted text', () => {
    expect(normalizeSearchInput('caf\u0000e\n')).toBe('cafe');
    expect(normalizeSearchInput('\u0000\u0009')).toBeUndefined();
  });

  it('keeps the case and the accents', () => {
    expect(normalizeSearchInput('Café')).toBe('Café');
  });
});

describe('searchHrefIfChanged', () => {
  it('does not navigate when the text is the current search', () => {
    expect(searchHrefIfChanged({ input: 'pan', current: 'pan' })).toBeNull();
    expect(searchHrefIfChanged({ input: ' pan ', current: 'pan' })).toBeNull();
  });

  it('does not navigate for only spaces without a current search', () => {
    expect(searchHrefIfChanged({ input: '   ' })).toBeNull();
  });

  it('links a new search to the first page and keeps the category', () => {
    expect(searchHrefIfChanged({ input: 'pan', current: 'pa', category: 'panaderia' })).toBe(
      '/?q=pan&rubro=panaderia',
    );
  });

  it('removes ?q= when the text is cleared', () => {
    expect(searchHrefIfChanged({ input: '', current: 'pan' })).toBe('/');
    expect(searchHrefIfChanged({ input: ' ', current: 'pan', category: 'kiosco' })).toBe(
      '/?rubro=kiosco',
    );
  });

  it('keeps openNow when searching and when clearing the text', () => {
    expect(
      searchHrefIfChanged({ input: 'pan', current: 'pa', category: 'panaderia', openNow: true }),
    ).toBe('/?q=pan&rubro=panaderia&abierto=si');
    expect(searchHrefIfChanged({ input: '', current: 'pan', openNow: true })).toBe('/?abierto=si');
  });
});
