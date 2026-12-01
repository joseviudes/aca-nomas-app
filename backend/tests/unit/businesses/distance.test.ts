import { describe, expect, it } from 'vitest';
import {
  formatDistance,
  haversineMeters,
} from '../../../src/modules/businesses/domain/distance.js';

describe('haversineMeters', () => {
  it('es 0 entre un punto y él mismo', () => {
    const point = { lat: -28.7514, lng: -58.6531 };

    expect(haversineMeters(point, point)).toBe(0);
  });

  // Con el radio medio de la Tierra, un grado de arco mide 111 195 m.
  it('mide un grado de latitud y un grado de longitud sobre el ecuador', () => {
    expect(haversineMeters({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBe(111195);
    expect(haversineMeters({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBe(111195);
  });

  it('da lo mismo de ida que de vuelta', () => {
    const a = { lat: -34.6037, lng: -58.3816 };
    const b = { lat: -31.4201, lng: -64.1888 };

    expect(haversineMeters(a, b)).toBe(haversineMeters(b, a));
  });

  // Buenos Aires – Córdoba: unos 646 km en línea recta.
  it('mide una distancia larga entre dos ciudades', () => {
    const meters = haversineMeters(
      { lat: -34.6037, lng: -58.3816 },
      { lat: -31.4201, lng: -64.1888 },
    );

    expect(meters).toBeGreaterThan(640_000);
    expect(meters).toBeLessThan(652_000);
  });

  it('acorta los grados de longitud lejos del ecuador', () => {
    const atEquator = haversineMeters({ lat: 0, lng: 0 }, { lat: 0, lng: 1 });
    const at60 = haversineMeters({ lat: 60, lng: 0 }, { lat: 60, lng: 1 });

    // A 60° de latitud, un grado de longitud mide la mitad.
    expect(at60 / atEquator).toBeCloseTo(0.5, 2);
  });

  it('mide cuadras: unos 111 m por cada milésima de grado de latitud', () => {
    const meters = haversineMeters(
      { lat: -28.7514, lng: -58.6531 },
      { lat: -28.7504, lng: -58.6531 },
    );

    expect(meters).toBe(111);
  });

  it('no da NaN entre puntos opuestos de la Tierra', () => {
    const meters = haversineMeters({ lat: 0, lng: 0 }, { lat: 0, lng: 180 });

    expect(Number.isNaN(meters)).toBe(false);
    // Media circunferencia: π por el radio.
    expect(meters).toBe(Math.round(Math.PI * 6_371_008.8));
  });

  it('devuelve metros enteros', () => {
    const meters = haversineMeters({ lat: 0, lng: 0 }, { lat: 0, lng: 0.0003 });

    expect(Number.isInteger(meters)).toBe(true);
  });
});

describe('formatDistance', () => {
  it.each([
    [0, '0 m'],
    [1, '1 m'],
    [350, '350 m'],
    [999, '999 m'],
  ])('muestra %i m por debajo de 1 km en metros: %s', (meters, expected) => {
    expect(formatDistance(meters)).toBe(expected);
  });

  it.each([
    [1000, '1,0 km'],
    [1049, '1,0 km'],
    [1050, '1,1 km'],
    [1234, '1,2 km'],
    [12_345, '12,3 km'],
    [646_000, '646,0 km'],
  ])('muestra %i m desde 1 km en kilómetros con un decimal y coma: %s', (meters, expected) => {
    expect(formatDistance(meters)).toBe(expected);
  });
});
