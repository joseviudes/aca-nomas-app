import { z } from 'zod';
import { LOCAL_TIME_PATTERN_SOURCE } from '../../../shared/api/contract/api-constants.generated';

const localTimeRegex = new RegExp(LOCAL_TIME_PATTERN_SOURCE);

export const dayOfWeekSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
  z.literal(7),
]);

export const shiftSchema = z.object({
  opensAt: z.string().regex(localTimeRegex, 'Ingresá una hora de apertura válida (HH:mm).'),
  closesAt: z.string().regex(localTimeRegex, 'Ingresá una hora de cierre válida (HH:mm).'),
});

export const dayScheduleSchema = z.object({
  dayOfWeek: dayOfWeekSchema,
  shifts: z.array(shiftSchema).max(2, 'Podés cargar hasta dos turnos por día.'),
});

export const weeklyScheduleSchema = z.object({
  days: z.array(dayScheduleSchema).length(7, 'El horario semanal debe incluir los 7 días.'),
});

export const weeklyHoursDataSchema = z.object({
  businessSlug: z.string().min(1),
  today: dayOfWeekSchema,
  days: z.array(dayScheduleSchema).length(7, 'El horario semanal debe incluir los 7 días.'),
});

export type DayOfWeek = z.infer<typeof dayOfWeekSchema>;
export type Shift = z.infer<typeof shiftSchema>;
export type DaySchedule = z.infer<typeof dayScheduleSchema>;
export type WeeklySchedule = z.infer<typeof weeklyScheduleSchema>;
export type WeeklyHoursData = z.infer<typeof weeklyHoursDataSchema>;
