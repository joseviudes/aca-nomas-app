import { describe, expect, it } from 'vitest';
import {
  BAYESIAN_PRIOR_MEAN,
  BAYESIAN_PRIOR_WEIGHT,
  byName,
  openFirstThenDistance,
  weightedRatingScore,
  type SortableBusiness,
} from '../../../src/modules/businesses/domain/business-sorting.js';

function business(
  slug: string,
  overrides: Partial<Omit<SortableBusiness, 'slug'>> & { state?: string } = {},
): SortableBusiness {
  const { state = 'open', ...rest } = overrides;
  return { slug, name: slug, status: { state }, distanceMeters: null, ...rest };
}

const slugsSortedWith = (strategy: typeof byName, businesses: SortableBusiness[]): string[] =>
  [...businesses].sort(strategy).map(({ slug }) => slug);

describe('byName', () => {
  it('ordena de la A a la Z', () => {
    expect(slugsSortedWith(byName, [business('c'), business('a'), business('b')])).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('no distingue mayúsculas ni tildes: Álamo va con la A', () => {
    const businesses = [
      business('cafe', { name: 'Café' }),
      business('alamo', { name: 'Álamo' }),
      business('bar', { name: 'bar' }),
    ];

    expect(slugsSortedWith(byName, businesses)).toEqual(['alamo', 'bar', 'cafe']);
  });

  it('con el mismo nombre, desempata por slug para que el orden sea siempre el mismo', () => {
    const businesses = [
      business('panaderia-2', { name: 'Panadería' }),
      business('panaderia-1', { name: 'Panadería' }),
    ];

    expect(slugsSortedWith(byName, businesses)).toEqual(['panaderia-1', 'panaderia-2']);
  });
});

describe('openFirstThenDistance', () => {
  it('pone primero los abiertos, aunque los cerrados estén más cerca', () => {
    const businesses = [
      business('cerrado-cerca', { state: 'closed', distanceMeters: 10 }),
      business('abierto-lejos', { distanceMeters: 5000 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'abierto-lejos',
      'cerrado-cerca',
    ]);
  });

  it.each(['closed', 'closed_today', 'paused'])(
    'un negocio %s va después de los abiertos',
    (state) => {
      const businesses = [business('no-abierto', { state }), business('abierto')];

      expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual(['abierto', 'no-abierto']);
    },
  );

  it('dentro de cada grupo, del más cercano al más lejano', () => {
    const businesses = [
      business('abierto-100', { distanceMeters: 100 }),
      business('cerrado-30', { state: 'closed', distanceMeters: 30 }),
      business('abierto-20', { distanceMeters: 20 }),
      business('cerrado-10', { state: 'paused', distanceMeters: 10 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'abierto-20',
      'abierto-100',
      'cerrado-10',
      'cerrado-30',
    ]);
  });

  it('sin distancia, los abiertos van primero y el resto por nombre', () => {
    const businesses = [
      business('b-cerrado', { state: 'closed' }),
      business('c-abierto'),
      business('a-cerrado', { state: 'paused' }),
      business('a-abierto'),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'a-abierto',
      'c-abierto',
      'a-cerrado',
      'b-cerrado',
    ]);
  });

  it('con distancia, los que no la tienen van después de los que sí, en su grupo', () => {
    const businesses = [
      business('a-sin-distancia'),
      business('z-con-distancia', { distanceMeters: 900 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'z-con-distancia',
      'a-sin-distancia',
    ]);
  });

  it('con la misma distancia, desempata por nombre', () => {
    const businesses = [
      business('b', { distanceMeters: 200 }),
      business('a', { distanceMeters: 200 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual(['a', 'b']);
  });

  it('da el mismo orden sin importar cómo lleguen los negocios', () => {
    const businesses = [
      business('a', { distanceMeters: 300 }),
      business('b', { state: 'closed', distanceMeters: 100 }),
      business('c', { distanceMeters: 100 }),
      business('d'),
      business('e', { state: 'paused' }),
    ];

    const forward = slugsSortedWith(openFirstThenDistance, businesses);
    const backward = slugsSortedWith(openFirstThenDistance, [...businesses].reverse());

    expect(backward).toEqual(forward);
    expect(forward).toEqual(['c', 'a', 'd', 'b', 'e']);
  });
});

describe('weightedRatingScore', () => {
  it('returns the Bayesian prior mean when there are no ratings or invalid count', () => {
    expect(weightedRatingScore(null, 0)).toBe(BAYESIAN_PRIOR_MEAN);
    expect(weightedRatingScore(undefined, undefined)).toBe(BAYESIAN_PRIOR_MEAN);
    expect(weightedRatingScore(5, 0)).toBe(BAYESIAN_PRIOR_MEAN);
    expect(weightedRatingScore(5, -2)).toBe(BAYESIAN_PRIOR_MEAN);
  });

  it('computes the Bayesian weighted score for rated businesses', () => {
    expect(weightedRatingScore(4.8, 20)).toBeCloseTo(
      (20 * 4.8 + BAYESIAN_PRIOR_WEIGHT * BAYESIAN_PRIOR_MEAN) / (20 + BAYESIAN_PRIOR_WEIGHT),
    );
    expect(weightedRatingScore(5, 1)).toBeCloseTo(3.75);
    expect(weightedRatingScore(2, 5)).toBeCloseTo(2.75);
  });
});

describe('openFirstThenDistance weighted rating ordering', () => {
  it('ranks 20 votes at 4.8 stars above 1 vote at 5.0 stars', () => {
    const businesses = [
      business('one-five-star', { name: 'Alpha', ratingAverage: 5, ratingCount: 1 }),
      business('twenty-four-eight', { name: 'Zeta', ratingAverage: 4.8, ratingCount: 20 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'twenty-four-eight',
      'one-five-star',
    ]);
  });

  it('ranks 1 vote at 5.0 stars above an unrated business (0 votes)', () => {
    const businesses = [
      business('unrated', { name: 'Alpha', ratingAverage: null, ratingCount: 0 }),
      business('one-five-star', { name: 'Zeta', ratingAverage: 5, ratingCount: 1 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'one-five-star',
      'unrated',
    ]);
  });

  it('ranks an unrated business (0 votes) above a poorly rated business (5 votes at 2.0 stars)', () => {
    const businesses = [
      business('poorly-rated', { name: 'Alpha', ratingAverage: 2, ratingCount: 5 }),
      business('unrated', { name: 'Zeta', ratingAverage: null, ratingCount: 0 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual(['unrated', 'poorly-rated']);
  });

  it('keeps distance priority over weighted rating when distanceMeters is present', () => {
    const businesses = [
      business('far-top-rated', { distanceMeters: 800, ratingAverage: 5, ratingCount: 50 }),
      business('near-low-rated', { distanceMeters: 150, ratingAverage: 2, ratingCount: 10 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'near-low-rated',
      'far-top-rated',
    ]);
  });

  it('uses weighted rating to break distance ties before falling back to name', () => {
    const businesses = [
      business('a-low', { name: 'Alpha', distanceMeters: 200, ratingAverage: 2, ratingCount: 5 }),
      business('z-high', {
        name: 'Zeta',
        distanceMeters: 200,
        ratingAverage: 4.8,
        ratingCount: 20,
      }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual(['z-high', 'a-low']);
  });

  it('always ranks open businesses ahead of closed ones even when closed has a higher score', () => {
    const businesses = [
      business('closed-top-rated', { state: 'closed', ratingAverage: 5, ratingCount: 40 }),
      business('open-low-rated', { state: 'open', ratingAverage: 1.5, ratingCount: 10 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'open-low-rated',
      'closed-top-rated',
    ]);
  });

  it('falls back to name and slug when weighted scores are tied', () => {
    const businesses = [
      business('same-2', { name: 'Panadería', ratingAverage: 4.5, ratingCount: 10 }),
      business('same-1', { name: 'Panadería', ratingAverage: 4.5, ratingCount: 10 }),
      business('alpha', { name: 'Almacén', ratingAverage: 4.5, ratingCount: 10 }),
    ];

    expect(slugsSortedWith(openFirstThenDistance, businesses)).toEqual([
      'alpha',
      'same-1',
      'same-2',
    ]);
  });
});
