import { z } from 'zod';
import {
  CHANNEL_TYPES,
  LOCAL_TIME_PATTERN_SOURCE,
  MAX_DESCRIPTION_LENGTH,
  PAYMENT_METHODS,
} from '@/shared/api/contract/api-constants.generated';
import { businessStatusSchema } from './business-list.schema';

// Respuesta de GET /businesses/:slug. Las constantes salen del contrato generado por backend (D-57).
// Sin .strict(): cambios aditivos del backend no rompen la ficha antes de que la web los consuma (D-60).

// Hora local de la localidad en HH:mm (D-11). Un turno cuyo fin es menor o igual al inicio cruza
// la medianoche (RN-02) y queda en el día en que empieza: 19:00–01:00 es del día de las 19:00.
const localTimeSchema = z.string().regex(new RegExp(LOCAL_TIME_PATTERN_SOURCE));

export const shiftSchema = z.object({ opensAt: localTimeSchema, closesAt: localTimeSchema });

export type Shift = z.infer<typeof shiftSchema>;

export const dayScheduleSchema = z.object({
  // 1 es lunes y 7 es domingo, como en la base.
  dayOfWeek: z.number().int().min(1).max(7),
  // Ordenados por hora de inicio. Vacío si ese día no abre.
  shifts: z.array(shiftSchema),
});

export type DaySchedule = z.infer<typeof dayScheduleSchema>;

// Horario de la semana en horas locales, no UTC. "Hoy" lo dice la API (today) con el reloj de la
// localidad: con el del navegador, un visitante de otra zona vería resaltado otro día.
export const weeklyScheduleSchema = z.object({
  timezone: z.string(),
  today: z.number().int().min(1).max(7),
  // Siempre 7 días, de lunes a domingo, aunque no tengan turnos.
  days: z.array(dayScheduleSchema).length(7),
});

export type WeeklySchedule = z.infer<typeof weeklyScheduleSchema>;

export const contactChannelSchema = z.object({
  type: z.enum(CHANNEL_TYPES),
  value: z.string(),
  url: z.url(),
});

export type ContactChannel = z.infer<typeof contactChannelSchema>;

export const paymentMethodSchema = z.enum(PAYMENT_METHODS);

export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

export const businessDetailSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string().max(MAX_DESCRIPTION_LENGTH).nullable(),
  category: z.object({ slug: z.string(), name: z.string() }),
  locality: z.object({ slug: z.string(), name: z.string(), province: z.string() }),
  // Hasta US-19 no hay fotos: viene siempre en null.
  photoUrl: z.url().nullable(),
  // El mismo estado que el listado (RN-01): lo calcula la API y la web solo lo muestra.
  status: businessStatusSchema,
  schedule: weeklyScheduleSchema,
  // Solo los canales que el dueño dejó visibles, con el enlace ya armado por la API (D-67).
  channels: z.array(contactChannelSchema),
  // Enlace de Google Maps para "Cómo llegar" (D-67). null si el negocio no tiene ubicación.
  directionsUrl: z.url().nullable(),
  paymentMethods: z.array(paymentMethodSchema),
  offersDelivery: z.boolean(),
  ratingAverage: z.number().nullable().default(null),
  ratingCount: z.number().int().min(0).default(0),
});

export type BusinessDetail = z.infer<typeof businessDetailSchema>;
