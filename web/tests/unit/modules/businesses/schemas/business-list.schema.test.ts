import { describe, expect, it } from 'vitest';
import {
  businessListResponseSchema,
  listOpenNowParamSchema,
  listPageParamSchema,
  listSearchParamSchema,
  MAX_SEARCH_LENGTH,
} from '@/modules/businesses/schemas/business-list.schema';

// El ejemplo de GET /businesses en Swagger (backend/src/modules/businesses/schemas/business.schema.ts).
const openApiExample = {
  data: [
    {
      slug: 'ferreteria-el-tornillo',
      name: 'Ferretería El Tornillo',
      category: { slug: 'ferreteria', name: 'Ferretería' },
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
      photoUrl: null,
      status: { state: 'paused', closesAt: null, nextOpeningAt: null },
      lat: -28.7514,
      lng: -58.6531,
      distanceMeters: null,
      distanceFormatted: null,
      ratingAverage: null,
      ratingCount: 0,
    },
    {
      slug: 'kiosco-la-esquina',
      name: 'Kiosco La Esquina',
      category: { slug: 'kiosco', name: 'Kiosco' },
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
      photoUrl: null,
      status: { state: 'closed', closesAt: null, nextOpeningAt: null },
      lat: null,
      lng: null,
      distanceMeters: null,
      distanceFormatted: null,
      ratingAverage: null,
      ratingCount: 0,
    },
  ],
  page: 3,
  limit: 2,
  total: 10,
};

const [firstItem] = openApiExample.data;

function withItem(item: Record<string, unknown>) {
  return { ...openApiExample, data: [item] };
}

describe('businessListResponseSchema', () => {
  it('accepts the contract example', () => {
    expect(businessListResponseSchema.parse(openApiExample)).toEqual(openApiExample);
  });

  it('accepts an open business with its closing time, a photo, and distance', () => {
    const open = {
      ...firstItem,
      photoUrl: 'https://example.com/foto.jpg',
      status: { state: 'open', closesAt: '2026-11-17T23:00:00Z', nextOpeningAt: null },
      distanceMeters: 350,
      distanceFormatted: '350 m',
    };

    expect(businessListResponseSchema.safeParse(withItem(open)).success).toBe(true);
  });

  it('rejects non-numeric distanceMeters', () => {
    const badDistance = { ...firstItem, distanceMeters: '350' };

    expect(businessListResponseSchema.safeParse(withItem(badDistance)).success).toBe(false);
  });

  it('accepts zero coordinates as valid numbers', () => {
    const atOrigin = { ...firstItem, lat: 0, lng: 0 };

    expect(businessListResponseSchema.safeParse(withItem(atOrigin)).success).toBe(true);
  });

  it.each([
    ['out-of-range lat', { lat: 91, lng: -58.6531 }],
    ['out-of-range lng', { lat: -28.7514, lng: -181 }],
    ['non-numeric lat', { lat: '-28.7514', lng: -58.6531 }],
  ])('rejects %s', (_label, coords) => {
    const invalid = { ...firstItem, ...coords };

    expect(businessListResponseSchema.safeParse(withItem(invalid)).success).toBe(false);
  });

  it('rejects a response without total', () => {
    const withoutTotal: Partial<typeof openApiExample> = { ...openApiExample };
    delete withoutTotal.total;

    expect(businessListResponseSchema.safeParse(withoutTotal).success).toBe(false);
  });

  it('rejects an unknown state', () => {
    const unknown = { ...firstItem, status: { ...firstItem.status, state: 'busy' } };

    expect(businessListResponseSchema.safeParse(withItem(unknown)).success).toBe(false);
  });

  it('rejects a limit over 100', () => {
    expect(businessListResponseSchema.safeParse({ ...openApiExample, limit: 101 }).success).toBe(
      false,
    );
  });

  it('rejects a closesAt that is not an ISO date', () => {
    const badDate = { ...firstItem, status: { ...firstItem.status, closesAt: '23:00' } };

    expect(businessListResponseSchema.safeParse(withItem(badDate)).success).toBe(false);
  });
});

describe('listPageParamSchema', () => {
  it('turns the query param into a number', () => {
    expect(listPageParamSchema.parse('3')).toBe(3);
  });

  it('takes the first value when the param is repeated', () => {
    expect(listPageParamSchema.parse(['2', '5'])).toBe(2);
  });

  it.each([undefined, '', '0', '-1', '1.5', 'abc'])('falls back to page 1 for %s', (value) => {
    expect(listPageParamSchema.parse(value)).toBe(1);
  });
});

describe('listSearchParamSchema', () => {
  it('leaves a missing param as no search', () => {
    expect(listSearchParamSchema.parse(undefined)).toBeUndefined();
  });

  it('trims the text', () => {
    expect(listSearchParamSchema.parse('  cafe  ')).toBe('cafe');
  });

  it.each(['', '   '])('treats %j as no search', (value) => {
    expect(listSearchParamSchema.parse(value)).toBeUndefined();
  });

  it('takes the first value when the param is repeated', () => {
    expect(listSearchParamSchema.parse(['pan', 'cafe'])).toBe('pan');
  });

  it(`accepts up to ${MAX_SEARCH_LENGTH} characters and ignores a longer text`, () => {
    expect(listSearchParamSchema.parse('a'.repeat(MAX_SEARCH_LENGTH))).toBe(
      'a'.repeat(MAX_SEARCH_LENGTH),
    );
    expect(listSearchParamSchema.parse('a'.repeat(MAX_SEARCH_LENGTH + 1))).toBeUndefined();
  });

  it('ignores a value that is not text', () => {
    expect(listSearchParamSchema.parse(3)).toBeUndefined();
  });

  it.each(['caf\u0000e', 'pan\nqueso', 'a\tb', 'x\u007f'])(
    'ignores a text with control characters (%j), which the API cannot search',
    (value) => {
      expect(listSearchParamSchema.parse(value)).toBeUndefined();
    },
  );

  it('keeps the case and the accents, which the API handles', () => {
    expect(listSearchParamSchema.parse('Café')).toBe('Café');
  });
});

describe('listOpenNowParamSchema', () => {
  it.each(['si', 'sí', 'SI', '  Si  '])('activates the filter for %j', (value) => {
    expect(listOpenNowParamSchema.parse(value)).toBe(true);
  });

  it('takes the first value when the param is repeated', () => {
    expect(listOpenNowParamSchema.parse(['si', 'no'])).toBe(true);
    expect(listOpenNowParamSchema.parse(['no', 'si'])).toBe(false);
  });

  it.each([undefined, '', '   ', 'no', 'false', 'true', '1', 'abierto', 1])(
    'falls back to false for %j',
    (value) => {
      expect(listOpenNowParamSchema.parse(value)).toBe(false);
    },
  );
});
