import { describe, expect, it } from 'vitest';
import { businessListFixture } from '@/modules/businesses/api/businesses.fixtures';
import {
  DEFAULT_MAP_ZOOM,
  hasCoordinates,
  MANTILLA_CENTER,
  parseDirectionsCoords,
  shouldIncludeVisitorInBounds,
  toBusinessMapMarkers,
  toMapPinState,
} from '@/modules/businesses/domain/map-bounds';

describe('map-bounds domain', () => {
  it('exposes Mantilla default center and zoom', () => {
    expect(MANTILLA_CENTER).toEqual({ lat: -28.7514, lng: -58.6531 });
    expect(DEFAULT_MAP_ZOOM).toBe(15);
  });

  describe('hasCoordinates', () => {
    it('accepts valid finite coordinates including zero', () => {
      expect(hasCoordinates({ lat: -28.7514, lng: -58.6531 })).toBe(true);
      expect(hasCoordinates({ lat: 0, lng: 0 })).toBe(true);
    });

    it.each([
      { lat: null, lng: -58.6531 },
      { lat: -28.7514, lng: null },
      { lat: null, lng: null },
      { lat: undefined, lng: -58.6531 },
      { lat: Number.NaN, lng: -58.6531 },
      { lat: -28.7514, lng: Number.POSITIVE_INFINITY },
      { lat: -91, lng: 0 },
      { lat: 0, lng: 181 },
    ])('rejects invalid coordinates %j', (coords) => {
      expect(hasCoordinates(coords)).toBe(false);
    });
  });

  describe('toMapPinState', () => {
    it('maps open to open and every non-open state to closed', () => {
      expect(toMapPinState('open')).toBe('open');
      expect(toMapPinState('closed')).toBe('closed');
      expect(toMapPinState('closed_today')).toBe('closed');
      expect(toMapPinState('paused')).toBe('closed');
    });
  });

  describe('toBusinessMapMarkers', () => {
    it('omits businesses without coordinates and builds accessible labels', () => {
      const items = businessListFixture({ page: 1, limit: 5 }).data;
      const markers = toBusinessMapMarkers(items);

      expect(markers.length).toBe(items.filter(hasCoordinates).length);
      expect(markers.length).toBeLessThan(items.length);
      expect(markers[0]).toEqual({
        id: items[0].slug,
        label: `${items[0].name} — Abierto`,
        lat: items[0].lat,
        lng: items[0].lng,
        state: 'open',
      });
    });
  });

  describe('shouldIncludeVisitorInBounds', () => {
    const mantillaPoints = [{ lat: -28.7514, lng: -58.6531 }];

    it('includes a visitor within 20 km of the businesses', () => {
      expect(shouldIncludeVisitorInBounds({ lat: -28.76, lng: -58.66 }, mantillaPoints)).toBe(true);
    });

    it('excludes a visitor far away from Mantilla', () => {
      // Buenos Aires (~750 km de Mantilla).
      expect(shouldIncludeVisitorInBounds({ lat: -34.6037, lng: -58.3816 }, mantillaPoints)).toBe(
        false,
      );
    });

    it('falls back to Mantilla center when there are no business points', () => {
      expect(shouldIncludeVisitorInBounds({ lat: -28.755, lng: -58.655 }, [])).toBe(true);
      expect(shouldIncludeVisitorInBounds({ lat: -34.6037, lng: -58.3816 }, [])).toBe(false);
    });

    it('returns false when visitor location is missing or invalid', () => {
      expect(shouldIncludeVisitorInBounds(null, mantillaPoints)).toBe(false);
      expect(shouldIncludeVisitorInBounds({ lat: null, lng: null }, mantillaPoints)).toBe(false);
    });
  });

  describe('parseDirectionsCoords', () => {
    it('extracts valid coordinates from an https Google Maps directions URL', () => {
      expect(
        parseDirectionsCoords(
          'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
        ),
      ).toEqual({ lat: -28.7506, lng: -58.6537 });
      expect(
        parseDirectionsCoords('https://www.google.com/maps/dir/?api=1&destination=0,0'),
      ).toEqual({ lat: 0, lng: 0 });
    });

    it.each([
      null,
      'not-a-url',
      'http://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
      'https://www.google.com/maps/dir/?api=1',
      'https://www.google.com/maps/dir/?api=1&destination=abc,def',
      'https://www.google.com/maps/dir/?api=1&destination=95,10',
    ])('returns null for %s', (url) => {
      expect(parseDirectionsCoords(url)).toBeNull();
    });
  });
});
