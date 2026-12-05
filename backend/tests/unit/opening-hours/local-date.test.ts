import { describe, expect, it } from 'vitest';
import { localDate } from '../../../src/modules/opening-hours/domain/local-date.js';

const TIMEZONE = 'America/Argentina/Buenos_Aires';

describe('localDate', () => {
  it('devuelve la fecha de la localidad', () => {
    expect(localDate(new Date('2026-11-17T13:00:00Z'), TIMEZONE)).toBe('2026-11-17');
  });

  // A las 22:00 en Buenos Aires (UTC-3) ya es el día siguiente en UTC: guardar la fecha UTC
  // marcaría "hoy no abro" en el día equivocado.
  it('usa la fecha local y no la UTC al caer de noche', () => {
    expect(localDate(new Date('2026-11-18T01:00:00Z'), TIMEZONE)).toBe('2026-11-17');
  });

  it('cambia justo a medianoche local', () => {
    expect(localDate(new Date('2026-11-17T02:59:59Z'), TIMEZONE)).toBe('2026-11-16');
    expect(localDate(new Date('2026-11-17T03:00:00Z'), TIMEZONE)).toBe('2026-11-17');
  });

  it('respeta la zona horaria que se le da', () => {
    expect(localDate(new Date('2026-11-17T20:00:00Z'), 'Asia/Tokyo')).toBe('2026-11-18');
  });
});
