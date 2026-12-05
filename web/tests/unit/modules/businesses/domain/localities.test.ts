import { describe, expect, it } from 'vitest';
import {
  findActiveLocality,
  formatLocalityBusinessCount,
  groupLocalitiesByProvince,
} from '@/modules/businesses/domain/localities';
import type { Locality } from '@/modules/businesses/schemas/locality-list.schema';

const LOCALITIES: Locality[] = [
  {
    slug: 'resistencia',
    name: 'Resistencia',
    province: 'Chaco',
    lat: -27.4514,
    lng: -58.9867,
    businessCount: 1,
  },
  {
    slug: 'goya',
    name: 'Goya',
    province: 'Corrientes',
    lat: -29.1407,
    lng: -59.2626,
    businessCount: 8,
  },
  {
    slug: 'mantilla',
    name: 'Mantilla',
    province: 'Corrientes',
    lat: -28.7514,
    lng: -58.6531,
    businessCount: 15,
  },
  {
    slug: 'concepcion-del-uruguay',
    name: 'Concepción del Uruguay',
    province: 'Entre Ríos',
    lat: -32.4846,
    lng: -58.2321,
    businessCount: 0,
  },
];

describe('groupLocalitiesByProvince', () => {
  it('groups localities by province preserving input order', () => {
    const groups = groupLocalitiesByProvince(LOCALITIES);

    expect(groups.map((group) => group.province)).toEqual(['Chaco', 'Corrientes', 'Entre Ríos']);
    expect(groups[1].localities.map((loc) => loc.slug)).toEqual(['goya', 'mantilla']);
  });

  it('filters by locality name ignoring case and accents', () => {
    const groups = groupLocalitiesByProvince(LOCALITIES, 'CONCEPCION');

    expect(groups).toEqual([
      {
        province: 'Entre Ríos',
        localities: [LOCALITIES[3]],
      },
    ]);
  });

  it('filters by province name ignoring case and accents', () => {
    const groups = groupLocalitiesByProvince(LOCALITIES, 'rios');

    expect(groups).toEqual([
      {
        province: 'Entre Ríos',
        localities: [LOCALITIES[3]],
      },
    ]);
  });

  it('returns an empty array when nothing matches', () => {
    expect(groupLocalitiesByProvince(LOCALITIES, 'zzzz')).toEqual([]);
  });
});

describe('findActiveLocality', () => {
  it('returns the matching locality for a known slug', () => {
    expect(findActiveLocality(LOCALITIES, 'goya')).toEqual(LOCALITIES[1]);
  });

  it('returns undefined when slug is omitted or unknown', () => {
    expect(findActiveLocality(LOCALITIES, undefined)).toBeUndefined();
    expect(findActiveLocality(LOCALITIES, 'otra')).toBeUndefined();
  });
});

describe('formatLocalityBusinessCount', () => {
  it('uses singular for 1 and plural otherwise', () => {
    expect(formatLocalityBusinessCount(0)).toBe('0 comercios');
    expect(formatLocalityBusinessCount(1)).toBe('1 comercio');
    expect(formatLocalityBusinessCount(12)).toBe('12 comercios');
  });
});
