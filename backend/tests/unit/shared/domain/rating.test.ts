import { describe, expect, it } from 'vitest';
import { toRatingSummary } from '../../../../src/shared/domain/rating.js';

describe('toRatingSummary', () => {
  it('returns null average and 0 count when there are no reviews', () => {
    expect(toRatingSummary(null, 0)).toEqual({ ratingAverage: null, ratingCount: 0 });
    expect(toRatingSummary(4.5, 0)).toEqual({ ratingAverage: null, ratingCount: 0 });
    expect(toRatingSummary(null, 3)).toEqual({ ratingAverage: null, ratingCount: 0 });
  });

  it('rounds the average to 1 decimal place', () => {
    expect(toRatingSummary(4.6666, 3)).toEqual({ ratingAverage: 4.7, ratingCount: 3 });
    expect(toRatingSummary(4.3333, 3)).toEqual({ ratingAverage: 4.3, ratingCount: 3 });
    expect(toRatingSummary(4.5, 2)).toEqual({ ratingAverage: 4.5, ratingCount: 2 });
    expect(toRatingSummary(5, 1)).toEqual({ ratingAverage: 5, ratingCount: 1 });
  });
});
