import { describe, expect, it } from 'vitest';
import {
  fromDate,
  fromTime,
  toOpeningHours,
} from '../../../src/modules/businesses/repositories/business-mappers.js';

// PostgreSQL entrega y recibe TIME y DATE como Date en UTC, sin zona: lo guardado es la hora local.
describe('conversión de horas y fechas locales para la base', () => {
  it('una hora HH:mm se guarda como Date en UTC sobre 1970-01-01', () => {
    expect(fromTime('08:30').toISOString()).toBe('1970-01-01T08:30:00.000Z');
    expect(fromTime('00:00').toISOString()).toBe('1970-01-01T00:00:00.000Z');
    expect(fromTime('23:59').toISOString()).toBe('1970-01-01T23:59:00.000Z');
  });

  it('una fecha AAAA-MM-DD se guarda como medianoche UTC, sin correrse de día', () => {
    expect(fromDate('2026-11-17').toISOString()).toBe('2026-11-17T00:00:00.000Z');
  });

  it('lo que se escribe es lo que se lee, para cualquier turno', () => {
    const hours = toOpeningHours({
      isPaused: false,
      closedTodayDate: fromDate('2026-11-17'),
      openingHours: [
        { dayOfWeek: 5, opensAt: fromTime('19:00'), closesAt: fromTime('03:00') },
        { dayOfWeek: 1, opensAt: fromTime('00:00'), closesAt: fromTime('23:59') },
      ],
    });

    expect(hours.closedTodayDate).toBe('2026-11-17');
    expect(hours.shifts).toEqual([
      { dayOfWeek: 5, opensAt: '19:00', closesAt: '03:00' },
      { dayOfWeek: 1, opensAt: '00:00', closesAt: '23:59' },
    ]);
  });
});
