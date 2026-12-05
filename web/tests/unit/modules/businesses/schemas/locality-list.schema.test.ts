import { describe, expect, it } from 'vitest';
import {
  listLocalityParamSchema,
  localityListResponseSchema,
  localitySchema,
} from '@/modules/businesses/schemas/locality-list.schema';

const sampleLocality = {
  slug: 'mantilla',
  name: 'Mantilla',
  province: 'Corrientes',
  lat: -28.7514,
  lng: -58.6531,
  businessCount: 12,
};

const sampleResponse = {
  data: [sampleLocality],
  page: 1,
  limit: 100,
  total: 1,
};

describe('localitySchema', () => {
  it('accepts a valid locality', () => {
    expect(localitySchema.parse(sampleLocality)).toEqual(sampleLocality);
  });

  it.each([
    ['out-of-range lat', { lat: 91 }],
    ['out-of-range lng', { lng: -181 }],
    ['negative businessCount', { businessCount: -1 }],
    ['non-integer businessCount', { businessCount: 1.5 }],
  ])('rejects %s', (_label, override) => {
    expect(localitySchema.safeParse({ ...sampleLocality, ...override }).success).toBe(false);
  });
});

describe('localityListResponseSchema', () => {
  it('accepts a valid paginated response', () => {
    expect(localityListResponseSchema.parse(sampleResponse)).toEqual(sampleResponse);
  });

  it('rejects a limit over 100', () => {
    expect(localityListResponseSchema.safeParse({ ...sampleResponse, limit: 101 }).success).toBe(
      false,
    );
  });
});

describe('listLocalityParamSchema', () => {
  it('trims and lowercases a valid slug', () => {
    expect(listLocalityParamSchema.parse('  Goya  ')).toBe('goya');
    expect(listLocalityParamSchema.parse('san-roque')).toBe('san-roque');
  });

  it('takes the first value when the param is repeated', () => {
    expect(listLocalityParamSchema.parse(['mantilla', 'goya'])).toBe('mantilla');
  });

  it.each([undefined, '', '   ', 'Mantilla!', 'san roque', 'a--b', 123])(
    'falls back to undefined for %j',
    (value) => {
      expect(listLocalityParamSchema.parse(value)).toBeUndefined();
    },
  );
});
