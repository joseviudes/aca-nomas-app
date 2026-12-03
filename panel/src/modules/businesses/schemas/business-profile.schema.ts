import { z } from 'zod';
import {
  MAX_DESCRIPTION_LENGTH,
  PAYMENT_METHODS,
} from '../../../shared/api/contract/api-constants.generated';

const MAX_BUSINESS_NAME_LENGTH = 120;
const WHATSAPP_PATTERN = /^\+?\d{8,15}$/;
const INSTAGRAM_PATTERN = /^[a-zA-Z0-9._]{1,30}$/;

// Rubro devuelto por GET /api/categories.
export const categorySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
});

// Respuesta paginada de GET /api/categories.
export const categoryListResponseSchema = z.object({
  data: z.array(categorySchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
});

export const paymentMethodSchema = z.enum(PAYMENT_METHODS);

export const contactChannelTypeSchema = z.enum(['whatsapp', 'instagram']);

export const contactChannelSchema = z.object({
  type: contactChannelTypeSchema,
  value: z.string().min(1),
  isPublic: z.boolean(),
});

// Ficha del negocio del dueño (US-15, US-16 y US-17).
export const ownerBusinessProfileSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  categorySlug: z.string().min(1),
  description: z.string().nullable(),
  contactChannels: z.array(contactChannelSchema),
  paymentMethods: z.array(paymentMethodSchema),
  offersDelivery: z.boolean(),
});

// Cuerpo enviado al crear o actualizar la ficha del negocio.
export const businessProfilePayloadSchema = ownerBusinessProfileSchema.omit({ slug: true });

// Esquema del formulario de "Mi ficha" con mensajes en español (D-43).
export const businessProfileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Ingresá el nombre de tu negocio')
    .max(
      MAX_BUSINESS_NAME_LENGTH,
      `El nombre no puede superar los ${MAX_BUSINESS_NAME_LENGTH} caracteres`,
    ),
  categorySlug: z.string().trim().min(1, 'Elegí un rubro'),
  description: z
    .string()
    .trim()
    .max(
      MAX_DESCRIPTION_LENGTH,
      `La descripción no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres`,
    ),
  whatsapp: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || WHATSAPP_PATTERN.test(value),
      'Ingresá un número de WhatsApp válido (8 a 15 dígitos, con + opcional)',
    ),
  whatsappPublic: z.boolean(),
  instagram: z
    .string()
    .trim()
    .transform((value) => value.replace(/^@/, ''))
    .refine(
      (value) => value === '' || INSTAGRAM_PATTERN.test(value),
      'Ingresá un usuario de Instagram válido (letras, números, puntos y guiones bajos)',
    ),
  instagramPublic: z.boolean(),
  paymentMethods: z
    .array(paymentMethodSchema)
    .refine(
      (methods) => new Set(methods).size === methods.length,
      'No se pueden repetir medios de pago',
    ),
  offersDelivery: z.boolean(),
});

export type Category = z.infer<typeof categorySchema>;
export type CategoryListResponse = z.infer<typeof categoryListResponseSchema>;
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
export type ContactChannel = z.infer<typeof contactChannelSchema>;
export type OwnerBusinessProfile = z.infer<typeof ownerBusinessProfileSchema>;
export type BusinessProfileFormValues = z.infer<typeof businessProfileFormSchema>;
export type BusinessProfilePayload = z.infer<typeof businessProfilePayloadSchema>;
