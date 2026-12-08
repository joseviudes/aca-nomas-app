import { beforeEach, describe, expect, it } from 'vitest';
import { OwnerHoursService } from '../../../src/modules/businesses/services/owner-hours.service.js';
import type { UpdateOpeningHoursBody } from '../../../src/modules/businesses/schemas/owner-hours.schema.js';
import { OpeningHoursService } from '../../../src/modules/opening-hours/services/opening-hours.service.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';

// Martes 17/11/2026 a las 10:00 en Mantilla (13:00 UTC).
const TUESDAY_10 = '2026-11-17T13:00:00Z';

type Shifts = { opensAt: string; closesAt: string }[];

function week(overrides: Record<number, Shifts> = {}): UpdateOpeningHoursBody {
  return {
    days: [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => ({
      dayOfWeek,
      shifts: overrides[dayOfWeek] ?? [{ opensAt: '08:00', closesAt: '20:00' }],
    })),
  };
}

describe('OwnerHoursService', () => {
  let store: InMemoryBusinessStore;
  let now: Date;
  let service: OwnerHoursService;

  beforeEach(() => {
    store = new InMemoryBusinessStore();
    store.seed({ ownerId: 'user-1', slug: 'panaderia' });
    now = new Date(TUESDAY_10);
    service = new OwnerHoursService(store, new OpeningHoursService(() => now));
  });

  describe('getSchedule (US-21)', () => {
    it('returns the weekly schedule with today for an existing business', async () => {
      await service.saveSchedule('panaderia', week({ 7: [] }));

      const schedule = await service.getSchedule('panaderia');

      expect(schedule.timezone).toBe('America/Argentina/Buenos_Aires');
      expect(schedule.today).toBe(2);
      expect(schedule.days).toHaveLength(7);
      expect(schedule.days[0]).toEqual({
        dayOfWeek: 1,
        shifts: [{ opensAt: '08:00', closesAt: '20:00' }],
      });
      expect(schedule.days[6]).toEqual({ dayOfWeek: 7, shifts: [] });
    });

    it('returns the weekly schedule for pending and rejected businesses', async () => {
      store.seed({
        ownerId: 'user-1',
        slug: 'en-revision',
        approvalStatus: 'pending',
        shifts: [{ dayOfWeek: 1, opensAt: '09:00', closesAt: '13:00' }],
      });
      store.seed({
        ownerId: 'user-1',
        slug: 'rechazado',
        approvalStatus: 'rejected',
        rejectionReason: 'Falta horario',
        shifts: [],
      });

      const pendingSchedule = await service.getSchedule('en-revision');
      expect(pendingSchedule.days[0]).toEqual({
        dayOfWeek: 1,
        shifts: [{ opensAt: '09:00', closesAt: '13:00' }],
      });

      const rejectedSchedule = await service.getSchedule('rechazado');
      expect(rejectedSchedule.days.every((day) => day.shifts.length === 0)).toBe(true);
    });

    it('throws 404 when the business does not exist', async () => {
      await expect(service.getSchedule('no-existe')).rejects.toMatchObject({
        statusCode: 404,
        code: 'BUSINESS_NOT_FOUND',
      });
    });
  });

  describe('saveSchedule (US-21)', () => {
    it('guarda los turnos y devuelve el horario semanal con el día de hoy', async () => {
      const schedule = await service.saveSchedule('panaderia', week({ 7: [] }));

      expect(schedule.timezone).toBe('America/Argentina/Buenos_Aires');
      expect(schedule.today).toBe(2);
      expect(schedule.days).toHaveLength(7);
      expect(schedule.days[1]).toEqual({
        dayOfWeek: 2,
        shifts: [{ opensAt: '08:00', closesAt: '20:00' }],
      });
      expect(schedule.days[6]).toEqual({ dayOfWeek: 7, shifts: [] });
      expect(store.bySlug('panaderia')?.shifts).toHaveLength(6);
    });

    it('reemplaza el horario anterior en vez de sumarse', async () => {
      await service.saveSchedule('panaderia', week());
      await service.saveSchedule(
        'panaderia',
        week({ 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] }),
      );

      expect(store.bySlug('panaderia')?.shifts).toEqual([]);
      expect((await service.getStatus('panaderia')).reason).toBe('no_hours');
    });

    it('guarda un turno partido y un turno que cruza la medianoche', async () => {
      const schedule = await service.saveSchedule(
        'panaderia',
        week({
          2: [
            { opensAt: '16:00', closesAt: '20:00' },
            { opensAt: '08:00', closesAt: '12:00' },
          ],
          5: [{ opensAt: '19:00', closesAt: '03:00' }],
        }),
      );

      // Ordenados por hora de inicio aunque lleguen al revés.
      expect(schedule.days[1]?.shifts).toEqual([
        { opensAt: '08:00', closesAt: '12:00' },
        { opensAt: '16:00', closesAt: '20:00' },
      ]);
      expect(schedule.days[4]?.shifts).toEqual([{ opensAt: '19:00', closesAt: '03:00' }]);
    });

    it('el estado refleja el horario nuevo: el nocturno del lunes mantiene abierto el martes', async () => {
      await service.saveSchedule(
        'panaderia',
        week({ 1: [{ opensAt: '19:00', closesAt: '03:00' }], 2: [] }),
      );
      // Martes 02:00 local: sigue abierto por el turno del lunes (RN-02).
      now = new Date('2026-11-17T05:00:00Z');

      const status = await service.getStatus('panaderia');
      expect(status.state).toBe('open');
      expect(status.closesAt).toBe('2026-11-17T06:00:00.000Z');
    });

    it('no toca la pausa ni "hoy no abro"', async () => {
      await service.pause('panaderia');
      await service.markClosedToday('panaderia');
      await service.saveSchedule('panaderia', week());

      expect(await service.getStatus('panaderia')).toMatchObject({
        isPaused: true,
        closedToday: true,
      });
    });

    it('lanza 404 si el negocio no existe', async () => {
      await expect(service.saveSchedule('no-existe', week())).rejects.toMatchObject({
        statusCode: 404,
        code: 'BUSINESS_NOT_FOUND',
      });
    });

    it('resets a rejected business back to pending and clears rejectionReason on schedule update', async () => {
      store.seed({
        ownerId: 'user-2',
        slug: 'rotiseria',
        approvalStatus: 'rejected',
        rejectionReason: 'Faltan los horarios de atención',
      });

      await service.saveSchedule('rotiseria', week());

      expect(store.bySlug('rotiseria')?.approvalStatus).toBe('pending');
      expect(store.bySlug('rotiseria')?.rejectionReason).toBeNull();
    });

    it('keeps an approved business as approved when updating its schedule', async () => {
      await service.saveSchedule('panaderia', week());

      expect(store.bySlug('panaderia')?.approvalStatus).toBe('approved');
    });
  });

  describe('getStatus (US-25)', () => {
    it('sin horario cargado figura cerrado por no_hours', async () => {
      expect(await service.getStatus('panaderia')).toEqual({
        state: 'closed',
        reason: 'no_hours',
        closesAt: null,
        nextOpeningAt: null,
        isPaused: false,
        closedToday: false,
      });
    });

    it('abierto dentro del turno, con la hora de cierre', async () => {
      await service.saveSchedule('panaderia', week());

      expect(await service.getStatus('panaderia')).toEqual({
        state: 'open',
        reason: 'within_hours',
        closesAt: '2026-11-17T23:00:00.000Z',
        nextOpeningAt: null,
        isPaused: false,
        closedToday: false,
      });
    });

    it('cerrado fuera del turno, con la próxima apertura', async () => {
      await service.saveSchedule('panaderia', week());
      now = new Date('2026-11-17T23:30:00Z');

      expect(await service.getStatus('panaderia')).toMatchObject({
        state: 'closed',
        reason: 'outside_hours',
        nextOpeningAt: '2026-11-18T11:00:00.000Z',
      });
    });
  });

  describe('"hoy no abro" (US-23)', () => {
    beforeEach(async () => {
      await service.saveSchedule('panaderia', week());
    });

    it('guarda la fecha local de hoy y el estado pasa a closed_today', async () => {
      const status = await service.markClosedToday('panaderia');

      expect(store.bySlug('panaderia')?.closedTodayDate).toBe('2026-11-17');
      expect(status).toMatchObject({
        state: 'closed_today',
        reason: 'closed_today',
        closesAt: null,
        closedToday: true,
        isPaused: false,
      });
      // La próxima apertura es mañana, no el turno que quedaba hoy.
      expect(status.nextOpeningAt).toBe('2026-11-18T11:00:00.000Z');
    });

    it('guarda la fecha de la localidad y no la UTC cuando ya es mañana en UTC', async () => {
      // Martes 22:00 en Mantilla = miércoles 01:00 UTC.
      now = new Date('2026-11-18T01:00:00Z');

      await service.markClosedToday('panaderia');

      expect(store.bySlug('panaderia')?.closedTodayDate).toBe('2026-11-17');
    });

    it('repetirlo deja el mismo resultado', async () => {
      const first = await service.markClosedToday('panaderia');
      const second = await service.markClosedToday('panaderia');

      expect(second).toEqual(first);
    });

    it('se puede deshacer', async () => {
      await service.markClosedToday('panaderia');
      await service.clearClosedToday('panaderia');

      expect(store.bySlug('panaderia')?.closedTodayDate).toBeNull();
      expect(await service.getStatus('panaderia')).toMatchObject({
        state: 'open',
        closedToday: false,
      });
    });

    it('deshacer sin marca no es un error', async () => {
      await expect(service.clearClosedToday('panaderia')).resolves.toBeUndefined();
    });

    // Cambio de día: la marca queda guardada pero ya no coincide con la fecha local.
    it('al día siguiente se aplica el horario normal solo', async () => {
      await service.markClosedToday('panaderia');

      now = new Date('2026-11-18T13:00:00Z');

      expect(await service.getStatus('panaderia')).toMatchObject({
        state: 'open',
        reason: 'within_hours',
        closedToday: false,
      });
    });

    it('vale hasta la medianoche local, no hasta la medianoche UTC', async () => {
      await service.markClosedToday('panaderia');

      // Martes 23:30 en Mantilla (miércoles 02:30 UTC): todavía es el día de la marca.
      now = new Date('2026-11-18T02:30:00Z');
      expect((await service.getStatus('panaderia')).closedToday).toBe(true);

      // Miércoles 00:00 en Mantilla.
      now = new Date('2026-11-18T03:00:00Z');
      expect((await service.getStatus('panaderia')).closedToday).toBe(false);
    });

    it('lanza 404 si el negocio no existe', async () => {
      await expect(service.markClosedToday('no-existe')).rejects.toMatchObject({ statusCode: 404 });
      await expect(service.clearClosedToday('no-existe')).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('pausa (US-24)', () => {
    beforeEach(async () => {
      await service.saveSchedule('panaderia', week());
    });

    it('un negocio pausado no figura abierto aunque esté dentro del turno', async () => {
      const status = await service.pause('panaderia');

      expect(status).toEqual({
        state: 'paused',
        reason: 'paused',
        closesAt: null,
        nextOpeningAt: null,
        isPaused: true,
        closedToday: false,
      });
      expect(store.bySlug('panaderia')?.isPaused).toBe(true);
    });

    it('conserva el horario cargado', async () => {
      await service.pause('panaderia');

      expect(store.bySlug('panaderia')?.shifts).toHaveLength(7);
    });

    it('la pausa no vence al cambiar el día', async () => {
      await service.pause('panaderia');
      now = new Date('2026-11-25T13:00:00Z');

      expect((await service.getStatus('panaderia')).state).toBe('paused');
    });

    it('se reactiva explícitamente y vuelve al horario', async () => {
      await service.pause('panaderia');
      await service.resume('panaderia');

      expect(await service.getStatus('panaderia')).toMatchObject({
        state: 'open',
        isPaused: false,
      });
    });

    it('reactivar un negocio que no estaba pausado no es un error', async () => {
      await expect(service.resume('panaderia')).resolves.toBeUndefined();
    });

    it('pausado y con "hoy no abro" figura pausado, con los dos interruptores en true', async () => {
      await service.markClosedToday('panaderia');
      const status = await service.pause('panaderia');

      expect(status).toMatchObject({
        state: 'paused',
        reason: 'paused',
        isPaused: true,
        closedToday: true,
      });
    });

    it('al reactivar queda closed_today hasta que cambie el día', async () => {
      await service.markClosedToday('panaderia');
      await service.pause('panaderia');
      await service.resume('panaderia');

      expect(await service.getStatus('panaderia')).toMatchObject({
        state: 'closed_today',
        isPaused: false,
        closedToday: true,
      });
    });

    it('lanza 404 si el negocio no existe', async () => {
      await expect(service.pause('no-existe')).rejects.toMatchObject({ statusCode: 404 });
      await expect(service.resume('no-existe')).rejects.toMatchObject({ statusCode: 404 });
    });
  });
});
