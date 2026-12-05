import { describe, expect, it } from 'vitest';
import {
  findActiveLocality,
  findNearestLocality,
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

describe('findNearestLocality', () => {
  it('returns the locality within the default 25 km coverage radius', () => {
    // A pocos kilómetros de Mantilla (-28.7514, -58.6531).
    const nearest = findNearestLocality(LOCALITIES, { lat: -28.76, lng: -58.66 });

    expect(nearest?.slug).toBe('mantilla');
  });

  it('picks the closest locality when several are within range and resolves ties deterministically', () => {
    const closeLocalities: Locality[] = [
      {
        slug: 'pueblo-a',
        name: 'Pueblo A',
        province: 'Corrientes',
        lat: -28.5,
        lng: -58.5,
        businessCount: 3,
      },
      {
        slug: 'pueblo-b',
        name: 'Pueblo B',
        province: 'Corrientes',
        lat: -28.75,
        lng: -58.5,
        businessCount: 5,
      },
    ];

    // Más cerca de Pueblo B.
    expect(findNearestLocality(closeLocalities, { lat: -28.7, lng: -58.5 })?.slug).toBe('pueblo-b');
    // Empate exacto en el punto medio (binariamente exacto en IEEE-754): conserva la primera localidad.
    expect(findNearestLocality(closeLocalities, { lat: -28.625, lng: -58.5 })?.slug).toBe(
      'pueblo-a',
    );
  });

  it('returns null when every locality is outside the 25 km radius', () => {
    // Buenos Aires: a más de 600 km de cualquier localidad de la lista.
    expect(findNearestLocality(LOCALITIES, { lat: -34.6037, lng: -58.3816 })).toBeNull();
  });

  it('returns null when the localities list is empty', () => {
    expect(findNearestLocality([], { lat: -28.7514, lng: -58.6531 })).toBeNull();
  });
});
