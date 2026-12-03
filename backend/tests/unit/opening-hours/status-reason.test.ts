import { describe, expect, it } from 'vitest';
import { isOpenNow } from '../../../src/modules/opening-hours/domain/is-open-now.js';
import type { OpeningHours } from '../../../src/modules/opening-hours/domain/opening-hours.types.js';
import { statusReason } from '../../../src/modules/opening-hours/domain/status-reason.js';

const TIMEZONE = 'America/Argentina/Buenos_Aires';
// Martes 17/11/2026 a las 10:00 en Mantilla.
const TUESDAY_10 = new Date('2026-11-17T13:00:00Z');

const hours = (changes: Partial<OpeningHours> = {}): OpeningHours => ({
  isPaused: false,
  closedTodayDate: null,
  shifts: [{ dayOfWeek: 2, opensAt: '08:00', closesAt: '20:00' }],
  ...changes,
});

const reasonOf = (value: OpeningHours) =>
  statusReason(value, isOpenNow(value, TUESDAY_10, TIMEZONE));

describe('statusReason', () => {
  it('within_hours si está abierto dentro de un turno', () => {
    expect(reasonOf(hours())).toBe('within_hours');
  });

  it('outside_hours si tiene turnos pero ahora no hay ninguno', () => {
    expect(
      reasonOf(hours({ shifts: [{ dayOfWeek: 2, opensAt: '14:00', closesAt: '20:00' }] })),
    ).toBe('outside_hours');
  });

  it('outside_hours si hoy no abre pero otros días sí', () => {
    expect(
      reasonOf(hours({ shifts: [{ dayOfWeek: 3, opensAt: '08:00', closesAt: '20:00' }] })),
    ).toBe('outside_hours');
  });

  it('no_hours si no cargó ningún turno', () => {
    expect(reasonOf(hours({ shifts: [] }))).toBe('no_hours');
  });

  it('closed_today si marcó hoy no abro para la fecha de hoy', () => {
    expect(reasonOf(hours({ closedTodayDate: '2026-11-17' }))).toBe('closed_today');
  });

  it('una marca de ayer no cuenta: figura abierto', () => {
    expect(reasonOf(hours({ closedTodayDate: '2026-11-16' }))).toBe('within_hours');
  });

  it('paused si está pausado, aunque tenga turno y la marca de hoy', () => {
    expect(reasonOf(hours({ isPaused: true }))).toBe('paused');
    expect(reasonOf(hours({ isPaused: true, closedTodayDate: '2026-11-17' }))).toBe('paused');
  });

  it('pausado sin turnos sigue siendo paused, no no_hours', () => {
    expect(reasonOf(hours({ isPaused: true, shifts: [] }))).toBe('paused');
  });
});
