import { z } from 'zod';
import {
  LOCAL_TIME_PATTERN_SOURCE,
  MAX_SHIFTS_PER_DAY,
} from '../../../shared/api/contract/api-constants.generated';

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
  shifts: z.array(shiftSchema).max(MAX_SHIFTS_PER_DAY, 'Podés cargar hasta dos turnos por día.'),
});

export const updateOpeningHoursBodySchema = z.object({
  days: z.array(dayScheduleSchema).length(7, 'El horario semanal debe incluir los 7 días.'),
});

export const weeklyScheduleResponseSchema = z.object({
  timezone: z.string().min(1),
  today: dayOfWeekSchema,
  days: z.array(dayScheduleSchema).length(7, 'El horario semanal debe incluir los 7 días.'),
});

export const ownerBusinessSummarySchema = z.object({
  slug: z.string().min(1),
});

export const ownerBusinessListResponseSchema = z.object({
  data: z.array(ownerBusinessSummarySchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
});

export const businessDetailScheduleSchema = z.object({
  slug: z.string().min(1),
  schedule: weeklyScheduleResponseSchema,
});

export const weeklyHoursDataSchema = z.object({
  businessSlug: z.string().min(1),
  timezone: z.string().min(1),
  today: dayOfWeekSchema,
  days: z.array(dayScheduleSchema).length(7, 'El horario semanal debe incluir los 7 días.'),
});

export type DayOfWeek = z.infer<typeof dayOfWeekSchema>;
export type Shift = z.infer<typeof shiftSchema>;
export type DaySchedule = z.infer<typeof dayScheduleSchema>;
export type UpdateOpeningHoursBody = z.infer<typeof updateOpeningHoursBodySchema>;
export type WeeklyScheduleResponse = z.infer<typeof weeklyScheduleResponseSchema>;
export type OwnerBusinessSummary = z.infer<typeof ownerBusinessSummarySchema>;
export type OwnerBusinessListResponse = z.infer<typeof ownerBusinessListResponseSchema>;
export type BusinessDetailSchedule = z.infer<typeof businessDetailScheduleSchema>;
export type WeeklyHoursData = z.infer<typeof weeklyHoursDataSchema>;
