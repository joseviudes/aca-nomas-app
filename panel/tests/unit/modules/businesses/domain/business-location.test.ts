import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAP_ZOOM,
  MANTILLA_CENTER,
  areLocationsEqual,
  formatCoordinates,
  hasCoordinates,
} from '../../../../../src/modules/businesses/domain/business-location';

describe('business-location', () => {
  it('exposes Mantilla default center and zoom (D-20)', () => {
    expect(MANTILLA_CENTER).toEqual({ lat: -28.7514, lng: -58.6531 });
    expect(DEFAULT_MAP_ZOOM).toBe(15);
  });

  it('accepts valid coordinates including 0 and boundary values (D-69)', () => {
    expect(hasCoordinates({ lat: -28.7514, lng: -58.6531 })).toBe(true);
    expect(hasCoordinates({ lat: 0, lng: 0 })).toBe(true);
    expect(hasCoordinates({ lat: 0, lng: -58.6531 })).toBe(true);
    expect(hasCoordinates({ lat: -28.7514, lng: 0 })).toBe(true);
    expect(hasCoordinates({ lat: -90, lng: -180 })).toBe(true);
    expect(hasCoordinates({ lat: 90, lng: 180 })).toBe(true);
  });

  it('rejects null, undefined, non-finite, and out-of-range coordinates', () => {
    expect(hasCoordinates({ lat: null, lng: null })).toBe(false);
    expect(hasCoordinates({ lat: undefined, lng: undefined })).toBe(false);
    expect(hasCoordinates({ lat: -28.7514, lng: null })).toBe(false);
    expect(hasCoordinates({ lat: null, lng: -58.6531 })).toBe(false);
    expect(hasCoordinates({ lat: Number.NaN, lng: -58.6531 })).toBe(false);
    expect(hasCoordinates({ lat: -28.7514, lng: Number.POSITIVE_INFINITY })).toBe(false);
    expect(hasCoordinates({ lat: 90.0001, lng: 0 })).toBe(false);
    expect(hasCoordinates({ lat: -90.0001, lng: 0 })).toBe(false);
    expect(hasCoordinates({ lat: 0, lng: 180.0001 })).toBe(false);
    expect(hasCoordinates({ lat: 0, lng: -180.0001 })).toBe(false);
  });

  it('compares locations strictly without falsy coercion', () => {
    expect(areLocationsEqual({ lat: null, lng: null }, { lat: null, lng: null })).toBe(true);
    expect(areLocationsEqual({ lat: 0, lng: 0 }, { lat: 0, lng: 0 })).toBe(true);
    expect(areLocationsEqual({ lat: 0, lng: 0 }, { lat: null, lng: null })).toBe(false);
    expect(
      areLocationsEqual({ lat: -28.7514123, lng: -58.6531 }, { lat: -28.7514124, lng: -58.6531 }),
    ).toBe(false);
  });

  it('formats coordinates for display with 5 decimal places', () => {
    expect(formatCoordinates(-28.75141234, -58.65319876)).toBe('-28.75141, -58.65320');
    expect(formatCoordinates(0, 0)).toBe('0.00000, 0.00000');
  });
});
