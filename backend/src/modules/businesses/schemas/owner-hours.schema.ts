import { z } from 'zod';
import { MAX_SHIFTS_PER_DAY, STATUS_REASONS } from '../../../shared/contract/constants.js';
import { businessStatusSchema, shiftSchema } from './business.schema.js';

// Horario y estado del dueño (US-21, US-23, US-24 y US-25): el cuerpo para guardar el horario
// semanal y el estado actual con su motivo. El horario que se muestra (WeeklySchedule) es el de la
// ficha pública, business.schema.ts.

function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// Un turno cuyo fin es menor o igual al inicio cruza la medianoche (RN-02): su fin cae el día
// siguiente, así que se cuenta 24 horas más tarde.
function toInterval({ opensAt, closesAt }: { opensAt: string; closesAt: string }): {
  start: number;
  end: number;
} {
  const start = toMinutes(opensAt);
  const end = toMinutes(closesAt);
  return { start, end: end <= start ? end + 24 * 60 : end };
}

// Fin exclusivo (RN-01): 08:00–12:00 y 12:00–16:00 no se superponen.
function hasOverlap(shifts: { opensAt: string; closesAt: string }[]): boolean {
  const intervals = shifts.map(toInterval);
  return intervals.some((a, index) =>
    intervals.slice(index + 1).some((b) => a.start < b.end && b.start < a.end),
  );
}

const dayInputSchema = z
  .object({
    dayOfWeek: z.number().int().min(1).max(7).meta({ description: '1 es lunes y 7 es domingo' }),
    shifts: z
      .array(shiftSchema)
      .max(MAX_SHIFTS_PER_DAY)
      .meta({
        description: `Hasta ${MAX_SHIFTS_PER_DAY} turnos (RF-22). Vacía si ese día no abre (RN-03)`,
      }),
  })
  .superRefine((day, ctx) => {
    if (!hasOverlap(day.shifts)) return;
    ctx.addIssue({
      code: 'custom',
      path: ['shifts'],
      message: 'Los turnos de un mismo día no pueden superponerse',
    });
  });

// Reemplaza el horario semanal completo (D-66): siempre los 7 días, como los devuelve la ficha
// pública, así el panel manda lo mismo que recibió.
export const updateOpeningHoursBodySchema = z
  .object({
    days: z
      .array(dayInputSchema)
      .length(7)
      .refine((days) => new Set(days.map((day) => day.dayOfWeek)).size === days.length, {
        message: 'Cada día de la semana tiene que ir una sola vez',
      })
      .meta({
        description:
          'Los 7 días, en cualquier orden. Un día sin turnos es un día cerrado. Las horas son locales de la localidad, en HH:mm',
      }),
  })
  .meta({
    id: 'UpdateOpeningHoursBody',
    // Lunes a viernes de 08:00 a 12:00 y de 16:00 a 20:00 (turno partido), sábado hasta las 13:00,
    // domingo cerrado.
    example: {
      days: [
        {
          dayOfWeek: 1,
          shifts: [
            { opensAt: '08:00', closesAt: '12:00' },
            { opensAt: '16:00', closesAt: '20:00' },
          ],
        },
        {
          dayOfWeek: 2,
          shifts: [
            { opensAt: '08:00', closesAt: '12:00' },
            { opensAt: '16:00', closesAt: '20:00' },
          ],
        },
        {
          dayOfWeek: 3,
          shifts: [
            { opensAt: '08:00', closesAt: '12:00' },
            { opensAt: '16:00', closesAt: '20:00' },
          ],
        },
        {
          dayOfWeek: 4,
          shifts: [
            { opensAt: '08:00', closesAt: '12:00' },
            { opensAt: '16:00', closesAt: '20:00' },
          ],
        },
        {
          dayOfWeek: 5,
          shifts: [
            { opensAt: '08:00', closesAt: '12:00' },
            { opensAt: '16:00', closesAt: '20:00' },
          ],
        },
        { dayOfWeek: 6, shifts: [{ opensAt: '09:00', closesAt: '13:00' }] },
        { dayOfWeek: 7, shifts: [] },
      ],
    },
  });

export type UpdateOpeningHoursBody = z.infer<typeof updateOpeningHoursBodySchema>;

// Cómo figura el negocio ahora, visto por el dueño (US-25). Suma al estado de la ficha pública el
// motivo y los dos interruptores, para que el panel sepa qué botón mostrar ("Deshacer", "Reactivar")
// aunque la pausa tape a "hoy no abro".
export const ownerBusinessStatusSchema = businessStatusSchema
  .extend({
    reason: z.enum(STATUS_REASONS).meta({
      description:
        'Por qué figura así. within_hours: abierto, dentro de un turno · outside_hours: cerrado, fuera de sus turnos · no_hours: cerrado, sin horario cargado · closed_today: marcó "hoy no abro" · paused: pausado',
    }),
    isPaused: z.boolean().meta({ description: 'Si el dueño pausó el negocio (US-24)' }),
    closedToday: z.boolean().meta({
      description:
        'Si marcó "hoy no abro" para la fecha de hoy en la localidad (US-23). Al cambiar el día vuelve a false sola',
    }),
  })
  .meta({
    id: 'OwnerBusinessStatus',
    // Un martes a las 10:00 de Mantilla (13:00 UTC), con turno hasta las 20:00 (23:00 UTC).
    example: {
      state: 'open',
      reason: 'within_hours',
      closesAt: '2026-11-17T23:00:00.000Z',
      nextOpeningAt: null,
      isPaused: false,
      closedToday: false,
    },
  });

export type OwnerBusinessStatus = z.infer<typeof ownerBusinessStatusSchema>;
