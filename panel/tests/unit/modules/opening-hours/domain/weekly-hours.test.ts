import { describe, expect, it } from 'vitest';
import {
  copyDayToAll,
  createSecondShift,
  getOpeningHoursErrorMessage,
  normalizeWeeklyDays,
  shiftsOverlap,
  toMinutes,
  validateDayShifts,
  validateWeeklyDays,
} from '../../../../../src/modules/opening-hours/domain/weekly-hours';
import type { DaySchedule } from '../../../../../src/modules/opening-hours/schemas/opening-hours.schema';

describe('weekly-hours domain', () => {
  describe('toMinutes and shiftsOverlap', () => {
    it('converts HH:mm to minutes since midnight', () => {
      expect(toMinutes('00:00')).toBe(0);
      expect(toMinutes('09:30')).toBe(570);
      expect(toMinutes('23:59')).toBe(1439);
    });

    it('allows contiguous shifts without overlap', () => {
      expect(
        shiftsOverlap(
          { opensAt: '09:00', closesAt: '13:00' },
          { opensAt: '13:00', closesAt: '18:00' },
        ),
      ).toBe(false);
    });

    it('detects overlap between normal shifts', () => {
      expect(
        shiftsOverlap(
          { opensAt: '09:00', closesAt: '14:00' },
          { opensAt: '13:00', closesAt: '18:00' },
        ),
      ).toBe(true);
    });

    it('allows a morning shift combined with an overnight shift', () => {
      expect(
        shiftsOverlap(
          { opensAt: '09:00', closesAt: '13:00' },
          { opensAt: '20:00', closesAt: '02:00' },
        ),
      ).toBe(false);
    });

    it('detects overlap between two overnight shifts', () => {
      expect(
        shiftsOverlap(
          { opensAt: '20:00', closesAt: '02:00' },
          { opensAt: '22:00', closesAt: '03:00' },
        ),
      ).toBe(true);
    });

    it('detects overlap between a 24-hour shift and any daytime shift', () => {
      expect(
        shiftsOverlap(
          { opensAt: '00:00', closesAt: '00:00' },
          { opensAt: '10:00', closesAt: '12:00' },
        ),
      ).toBe(true);
    });
  });

  describe('validateDayShifts and validateWeeklyDays', () => {
    it('accepts 0, 1, or 2 non-overlapping valid shifts', () => {
      expect(validateDayShifts([])).toBeNull();
      expect(validateDayShifts([{ opensAt: '09:00', closesAt: '18:00' }])).toBeNull();
      expect(
        validateDayShifts([
          { opensAt: '08:30', closesAt: '13:00' },
          { opensAt: '16:30', closesAt: '21:00' },
        ]),
      ).toBeNull();
    });

    it('rejects more than 2 shifts in a single day', () => {
      const error = validateDayShifts([
        { opensAt: '08:00', closesAt: '10:00' },
        { opensAt: '12:00', closesAt: '14:00' },
        { opensAt: '16:00', closesAt: '18:00' },
      ]);
      expect(error).toContain('hasta dos turnos');
    });

    it('rejects invalid HH:mm time formats', () => {
      expect(validateDayShifts([{ opensAt: '25:00', closesAt: '18:00' }])).toContain('HH:mm');
      expect(validateDayShifts([{ opensAt: '09:00', closesAt: '18:60' }])).toContain('HH:mm');
      expect(validateDayShifts([{ opensAt: '', closesAt: '18:00' }])).toContain('HH:mm');
      expect(validateDayShifts([{ opensAt: '9:00', closesAt: '18:00' }])).toContain('HH:mm');
    });

    it('rejects overlapping shifts and reports per-day errors in validateWeeklyDays', () => {
      const days: DaySchedule[] = [
        {
          dayOfWeek: 1,
          shifts: [
            { opensAt: '09:00', closesAt: '14:00' },
            { opensAt: '13:00', closesAt: '18:00' },
          ],
        },
        {
          dayOfWeek: 2,
          shifts: [{ opensAt: '09:00', closesAt: '18:00' }],
        },
      ];

      const errors = validateWeeklyDays(days);
      expect(errors[1]).toContain('superponer');
      expect(errors[2]).toBeUndefined();
    });
  });

  describe('normalizeWeeklyDays', () => {
    it('sorts days from 1 to 7 and shifts by opensAt without mutating the input', () => {
      const input: DaySchedule[] = [
        {
          dayOfWeek: 3,
          shifts: [
            { opensAt: '16:30', closesAt: '21:00' },
            { opensAt: '08:30', closesAt: '13:00' },
          ],
        },
        { dayOfWeek: 1, shifts: [{ opensAt: '09:00', closesAt: '18:00' }] },
      ];

      const normalized = normalizeWeeklyDays(input);

      expect(normalized.map((day) => day.dayOfWeek)).toEqual([1, 3]);
      expect(normalized[1].shifts).toEqual([
        { opensAt: '08:30', closesAt: '13:00' },
        { opensAt: '16:30', closesAt: '21:00' },
      ]);
      expect(input[0].dayOfWeek).toBe(3);
      expect(input[0].shifts[0].opensAt).toBe('16:30');
    });
  });

  describe('createSecondShift', () => {
    it('suggests 17:00-21:00 when the first shift closes at or before 17:00 without crossing midnight', () => {
      expect(createSecondShift({ opensAt: '08:30', closesAt: '13:00' })).toEqual({
        opensAt: '17:00',
        closesAt: '21:00',
      });
      expect(createSecondShift({ opensAt: '09:00', closesAt: '17:00' })).toEqual({
        opensAt: '17:00',
        closesAt: '21:00',
      });
    });

    it('returns empty editable values when the first shift closes after 17:00 or crosses midnight', () => {
      expect(createSecondShift({ opensAt: '09:00', closesAt: '18:00' })).toEqual({
        opensAt: '',
        closesAt: '',
      });
      expect(createSecondShift({ opensAt: '20:00', closesAt: '02:00' })).toEqual({
        opensAt: '',
        closesAt: '',
      });
    });
  });

  describe('copyDayToAll', () => {
    const sampleWeek: DaySchedule[] = [
      {
        dayOfWeek: 1,
        shifts: [
          { opensAt: '08:30', closesAt: '13:00' },
          { opensAt: '16:30', closesAt: '21:00' },
        ],
      },
      { dayOfWeek: 2, shifts: [{ opensAt: '10:00', closesAt: '14:00' }] },
      { dayOfWeek: 7, shifts: [] },
    ];

    it('clones the source day shifts to all other days immutably without sharing references', () => {
      const copied = copyDayToAll(sampleWeek, 1);

      expect(copied).not.toBe(sampleWeek);
      expect(copied[0].shifts).toEqual(sampleWeek[0].shifts);
      expect(copied[1].shifts).toEqual(sampleWeek[0].shifts);
      expect(copied[2].shifts).toEqual(sampleWeek[0].shifts);

      // Modificar un turno copiado no debe afectar al origen ni al resto.
      copied[1].shifts[0].opensAt = '07:00';
      expect(copied[0].shifts[0].opensAt).toBe('08:30');
      expect(copied[2].shifts[0].opensAt).toBe('08:30');
      expect(sampleWeek[1].shifts[0].opensAt).toBe('10:00');
    });

    it('copies a closed day to all other days', () => {
      const copied = copyDayToAll(sampleWeek, 7);

      expect(copied[0].shifts).toEqual([]);
      expect(copied[1].shifts).toEqual([]);
      expect(copied[2].shifts).toEqual([]);
    });
  });

  describe('getOpeningHoursErrorMessage', () => {
    it('maps known API error codes to clear Spanish messages', () => {
      expect(getOpeningHoursErrorMessage('VALIDATION_ERROR')).toContain('Revisá los horarios');
      expect(getOpeningHoursErrorMessage('UNAUTHORIZED')).toContain('sesión venció');
      expect(getOpeningHoursErrorMessage('FORBIDDEN')).toContain('permisos');
      expect(getOpeningHoursErrorMessage('BUSINESS_NOT_FOUND')).toContain('No encontramos');
      expect(getOpeningHoursErrorMessage('NETWORK_ERROR')).toContain('conectar con el servidor');
      expect(getOpeningHoursErrorMessage('INVALID_RESPONSE')).toContain('respuesta inesperada');
    });

    it('returns a generic fallback for unknown or null codes', () => {
      expect(getOpeningHoursErrorMessage('UNKNOWN_CODE')).toContain('No pudimos procesar');
      expect(getOpeningHoursErrorMessage(null)).toContain('No pudimos procesar');
    });
  });
});
