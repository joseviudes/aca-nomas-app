import { describe, expect, it } from 'vitest';
import {
  ownerBusinessStatusSchema,
  updateOpeningHoursBodySchema,
} from '../../../src/modules/businesses/schemas/owner-hours.schema.js';

type Shifts = { opensAt: string; closesAt: string }[];

// Los 7 días; `overrides` cambia los turnos de algunos.
function week(overrides: Record<number, Shifts> = {}) {
  return {
    days: [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => ({
      dayOfWeek,
      shifts: overrides[dayOfWeek] ?? [{ opensAt: '08:00', closesAt: '20:00' }],
    })),
  };
}

function issuePaths(body: unknown): string[] {
  const result = updateOpeningHoursBodySchema.safeParse(body);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('updateOpeningHoursBodySchema', () => {
  it('acepta la semana completa', () => {
    expect(updateOpeningHoursBodySchema.safeParse(week()).success).toBe(true);
  });

  it('acepta los días en cualquier orden', () => {
    const body = week();
    body.days.reverse();
    expect(updateOpeningHoursBodySchema.safeParse(body).success).toBe(true);
  });

  it('un día sin turnos es un día cerrado (RN-03)', () => {
    expect(updateOpeningHoursBodySchema.safeParse(week({ 7: [] })).success).toBe(true);
  });

  it('acepta una semana entera sin turnos', () => {
    const body = { days: week().days.map(({ dayOfWeek }) => ({ dayOfWeek, shifts: [] })) };
    expect(updateOpeningHoursBodySchema.safeParse(body).success).toBe(true);
  });

  describe('días', () => {
    it('tienen que ser 7', () => {
      expect(issuePaths({ days: week().days.slice(0, 6) })).toEqual(['days']);
      expect(issuePaths({ days: [] })).toEqual(['days']);
    });

    it('no puede faltar el cuerpo ni el campo days', () => {
      expect(issuePaths({})).toEqual(['days']);
      expect(issuePaths(undefined)).toEqual(['']);
    });

    it('no se repiten', () => {
      const body = week();
      body.days[6] = { dayOfWeek: 1, shifts: [] };
      expect(issuePaths(body)).toEqual(['days']);
    });

    it.each([0, 8, 1.5])('el día de la semana %s no es válido', (dayOfWeek) => {
      const body = week();
      body.days[0] = { dayOfWeek, shifts: [] };
      expect(issuePaths(body)).toContain('days.0.dayOfWeek');
    });
  });

  describe('turnos (US-21)', () => {
    it('acepta dos turnos en el mismo día (turno partido)', () => {
      const split = [
        { opensAt: '08:00', closesAt: '12:00' },
        { opensAt: '16:00', closesAt: '20:00' },
      ];
      expect(updateOpeningHoursBodySchema.safeParse(week({ 3: split })).success).toBe(true);
    });

    it('rechaza tres turnos en el mismo día', () => {
      const three = [
        { opensAt: '06:00', closesAt: '08:00' },
        { opensAt: '10:00', closesAt: '12:00' },
        { opensAt: '16:00', closesAt: '20:00' },
      ];
      expect(issuePaths(week({ 3: three }))).toEqual(['days.2.shifts']);
    });

    it('rechaza dos turnos que se superponen', () => {
      const overlapping = [
        { opensAt: '08:00', closesAt: '13:00' },
        { opensAt: '12:00', closesAt: '20:00' },
      ];
      expect(issuePaths(week({ 2: overlapping }))).toEqual(['days.1.shifts']);
    });

    it('rechaza un turno contenido en otro', () => {
      const contained = [
        { opensAt: '08:00', closesAt: '20:00' },
        { opensAt: '10:00', closesAt: '12:00' },
      ];
      expect(issuePaths(week({ 2: contained }))).toEqual(['days.1.shifts']);
    });

    it('rechaza dos turnos iguales', () => {
      const twin = { opensAt: '08:00', closesAt: '12:00' };
      expect(issuePaths(week({ 2: [twin, twin] }))).toEqual(['days.1.shifts']);
    });

    it('acepta que un turno empiece justo cuando termina el otro (fin exclusivo, RN-01)', () => {
      const touching = [
        { opensAt: '08:00', closesAt: '12:00' },
        { opensAt: '12:00', closesAt: '16:00' },
      ];
      expect(updateOpeningHoursBodySchema.safeParse(week({ 2: touching })).success).toBe(true);
    });

    it('los turnos se pueden mandar en cualquier orden', () => {
      const unordered = [
        { opensAt: '16:00', closesAt: '20:00' },
        { opensAt: '08:00', closesAt: '12:00' },
      ];
      expect(updateOpeningHoursBodySchema.safeParse(week({ 2: unordered })).success).toBe(true);
    });

    describe('nocturnos (RN-02)', () => {
      it('acepta un turno que cruza la medianoche', () => {
        expect(
          updateOpeningHoursBodySchema.safeParse(
            week({ 5: [{ opensAt: '19:00', closesAt: '03:00' }] }),
          ).success,
        ).toBe(true);
      });

      it('rechaza un turno de la tarde que pisa al nocturno del mismo día', () => {
        const clash = [
          { opensAt: '19:00', closesAt: '03:00' },
          { opensAt: '22:00', closesAt: '23:00' },
        ];
        expect(issuePaths(week({ 5: clash }))).toEqual(['days.4.shifts']);
      });

      it('acepta uno de la mañana y uno nocturno el mismo día', () => {
        const both = [
          { opensAt: '08:00', closesAt: '12:00' },
          { opensAt: '19:00', closesAt: '03:00' },
        ];
        expect(updateOpeningHoursBodySchema.safeParse(week({ 5: both })).success).toBe(true);
      });

      it('un fin igual al inicio es un turno de 24 horas y no deja lugar a otro', () => {
        const allDay = [
          { opensAt: '08:00', closesAt: '08:00' },
          { opensAt: '10:00', closesAt: '11:00' },
        ];
        expect(issuePaths(week({ 2: allDay }))).toEqual(['days.1.shifts']);
      });
    });

    it.each(['8:00', '24:00', '12:60', '', 'mediodía', '08:00:00'])(
      'rechaza la hora %o',
      (opensAt) => {
        expect(issuePaths(week({ 2: [{ opensAt, closesAt: '12:00' }] }))).toEqual([
          'days.1.shifts.0.opensAt',
        ]);
      },
    );
  });
});

describe('ownerBusinessStatusSchema', () => {
  const open = {
    state: 'open',
    reason: 'within_hours',
    closesAt: '2026-11-17T23:00:00.000Z',
    nextOpeningAt: null,
    isPaused: false,
    closedToday: false,
  };

  it('acepta el estado con su motivo y los dos interruptores', () => {
    expect(ownerBusinessStatusSchema.parse(open)).toEqual(open);
  });

  it.each(['within_hours', 'outside_hours', 'no_hours', 'closed_today', 'paused'])(
    'acepta el motivo %s',
    (reason) => {
      expect(ownerBusinessStatusSchema.safeParse({ ...open, reason }).success).toBe(true);
    },
  );

  it('rechaza un motivo desconocido y un estado sin interruptores', () => {
    expect(ownerBusinessStatusSchema.safeParse({ ...open, reason: 'vacaciones' }).success).toBe(
      false,
    );
    expect(ownerBusinessStatusSchema.safeParse({ ...open, closedToday: undefined }).success).toBe(
      false,
    );
  });
});
