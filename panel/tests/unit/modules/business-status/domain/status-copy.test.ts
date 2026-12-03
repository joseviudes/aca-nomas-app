import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TIMEZONE,
  formatStatusTiming,
  getBusinessStatusErrorMessage,
  STATUS_LABELS,
  STATUS_REASON_MESSAGES,
} from '../../../../../src/modules/business-status/domain/status-copy';
import type { OwnerBusinessStatus } from '../../../../../src/modules/business-status/schemas/business-status.schema';

const makeStatus = (overrides: Partial<OwnerBusinessStatus> = {}): OwnerBusinessStatus => ({
  state: 'open',
  reason: 'within_hours',
  closesAt: null,
  nextOpeningAt: null,
  isPaused: false,
  closedToday: false,
  ...overrides,
});

describe('status-copy', () => {
  it('defines Spanish labels for every business state and reason', () => {
    expect(STATUS_LABELS).toEqual({
      open: 'Abierto',
      closed: 'Cerrado',
      closed_today: 'Hoy no abre',
      paused: 'Pausado',
    });
    expect(Object.keys(STATUS_REASON_MESSAGES)).toEqual([
      'within_hours',
      'outside_hours',
      'no_hours',
      'closed_today',
      'paused',
    ]);
  });

  it('formats open state timing for soon, later today, tomorrow, and 24h', () => {
    // 2026-11-17 18:00 ART = 21:00 UTC
    const now = new Date('2026-11-17T21:00:00.000Z');

    expect(formatStatusTiming(makeStatus({ closesAt: '2026-11-17T21:40:00.000Z' }), now)).toEqual({
      text: 'Cierra en 40 min · 18:40',
      emphasized: true,
    });

    expect(formatStatusTiming(makeStatus({ closesAt: '2026-11-18T00:30:00.000Z' }), now)).toEqual({
      text: 'Cierra a las 21:30',
      emphasized: false,
    });

    expect(formatStatusTiming(makeStatus({ closesAt: '2026-11-18T05:00:00.000Z' }), now)).toEqual({
      text: 'Cierra mañana a las 02:00',
      emphasized: false,
    });

    expect(formatStatusTiming(makeStatus({ closesAt: null }), now)).toEqual({
      text: 'Abierto las 24 horas',
      emphasized: false,
    });
  });

  it('formats closed state timing for soon, tomorrow, this week, next week, and missing hours', () => {
    // Tuesday 2026-11-17 15:00 ART = 18:00 UTC
    const now = new Date('2026-11-17T18:00:00.000Z');

    expect(
      formatStatusTiming(
        makeStatus({
          state: 'closed',
          reason: 'outside_hours',
          nextOpeningAt: '2026-11-17T18:30:00.000Z',
        }),
        now,
      ),
    ).toEqual({ text: 'Abre en 30 min · 15:30', emphasized: true });

    expect(
      formatStatusTiming(
        makeStatus({
          state: 'closed',
          reason: 'outside_hours',
          nextOpeningAt: '2026-11-18T11:00:00.000Z',
        }),
        now,
      ),
    ).toEqual({ text: 'Abre mañana a las 08:00', emphasized: false });

    expect(
      formatStatusTiming(
        makeStatus({
          state: 'closed',
          reason: 'outside_hours',
          nextOpeningAt: '2026-11-19T11:00:00.000Z',
        }),
        now,
      ),
    ).toEqual({ text: 'Abre el jueves a las 08:00', emphasized: false });

    expect(
      formatStatusTiming(
        makeStatus({
          state: 'closed',
          reason: 'outside_hours',
          nextOpeningAt: '2026-11-24T11:00:00.000Z',
        }),
        now,
      ),
    ).toEqual({ text: 'Abre el próximo martes a las 08:00', emphasized: false });

    expect(
      formatStatusTiming(
        makeStatus({ state: 'closed', reason: 'no_hours', nextOpeningAt: null }),
        now,
      ),
    ).toBeNull();
  });

  it('formats closed_today without emphasis and returns null for paused', () => {
    const now = new Date('2026-11-18T02:30:00.000Z'); // 23:30 ART
    expect(
      formatStatusTiming(
        makeStatus({
          state: 'closed_today',
          reason: 'closed_today',
          closedToday: true,
          nextOpeningAt: '2026-11-18T03:00:00.000Z', // 00:00 ART next day (30 min away)
        }),
        now,
        DEFAULT_TIMEZONE,
      ),
    ).toEqual({ text: 'Vuelve mañana a las 00:00', emphasized: false });

    expect(
      formatStatusTiming(makeStatus({ state: 'paused', reason: 'paused', isPaused: true }), now),
    ).toBeNull();
  });

  it('returns null for past instants, invalid dates, and invalid timezones', () => {
    const now = new Date('2026-11-17T21:00:00.000Z');
    expect(
      formatStatusTiming(makeStatus({ closesAt: '2026-11-17T20:59:00.000Z' }), now),
    ).toBeNull();
    expect(formatStatusTiming(makeStatus({ closesAt: 'not-a-date' }), now)).toBeNull();
    expect(
      formatStatusTiming(makeStatus({ closesAt: '2026-11-17T22:00:00.000Z' }), now, 'Bad/Zone'),
    ).toBeNull();
  });

  it('maps ApiError codes to user-facing Spanish error messages', () => {
    expect(getBusinessStatusErrorMessage('NETWORK_ERROR')).toContain('conexión');
    expect(getBusinessStatusErrorMessage('INVALID_RESPONSE')).toContain('respuesta inesperada');
    expect(getBusinessStatusErrorMessage('FORBIDDEN')).toContain('permiso');
    expect(getBusinessStatusErrorMessage('BUSINESS_NOT_FOUND')).toContain('encontramos');
    expect(getBusinessStatusErrorMessage('UNAUTHORIZED')).toContain('sesión');
    expect(getBusinessStatusErrorMessage('INTERNAL_ERROR')).toContain('Intentá de nuevo');
    expect(getBusinessStatusErrorMessage(null)).toContain('Intentá de nuevo');
  });
});
