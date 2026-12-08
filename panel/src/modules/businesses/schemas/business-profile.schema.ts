import { z } from 'zod';
import {
  INSTAGRAM_PATTERN_SOURCE,
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  PAYMENT_METHODS,
  WHATSAPP_PATTERN_SOURCE,
} from '../../../shared/api/contract/api-constants.generated';

const WHATSAPP_PATTERN = new RegExp(WHATSAPP_PATTERN_SOURCE);
const INSTAGRAM_PATTERN = new RegExp(INSTAGRAM_PATTERN_SOURCE);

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

// Localidad resumida incluida en OwnerBusiness.
export const localitySummarySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  province: z.string().min(1),
});

export const paymentMethodSchema = z.enum(PAYMENT_METHODS);

// Coordenadas geográficas del local (US-18, D-69).
export const latitudeSchema = z
  .number()
  .min(-90, 'La latitud debe estar entre -90 y 90')
  .max(90, 'La latitud debe estar entre -90 y 90');

export const longitudeSchema = z
  .number()
  .min(-180, 'La longitud debe estar entre -180 y 180')
  .max(180, 'La longitud debe estar entre -180 y 180');

// Localidad devuelta por GET /api/localities con coordenadas de referencia.
export const localityOptionSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  province: z.string().min(1),
  lat: latitudeSchema,
  lng: longitudeSchema,
});

// Respuesta paginada de GET /api/localities.
export const localityListResponseSchema = z.object({
  data: z.array(localityOptionSchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
});

// Canal de contacto como lo ve el dueño en GET /api/me/businesses, POST y PATCH /api/businesses.
export const ownerContactChannelSchema = z.object({
  value: z.string().min(1),
  isPublic: z.boolean(),
});

// Estado de moderación del comercio antes de publicarse en la web pública.
export const businessApprovalStatusSchema = z.enum(['pending', 'approved', 'rejected']);

// Ficha del negocio del dueño (US-15, US-16, US-17 y US-18).
export const ownerBusinessSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().nullable(),
  category: categorySchema,
  locality: localitySummarySchema,
  photoUrl: z.string().nullable(),
  channels: z.object({
    whatsapp: ownerContactChannelSchema.nullable(),
    instagram: ownerContactChannelSchema.nullable(),
  }),
  paymentMethods: z.array(paymentMethodSchema),
  offersDelivery: z.boolean(),
  isPaused: z.boolean(),
  approvalStatus: businessApprovalStatusSchema,
  rejectionReason: z.string().nullable(),
  lat: latitudeSchema.nullable(),
  lng: longitudeSchema.nullable(),
  ratingAverage: z.number().nullable(),
  ratingCount: z.number().int().min(0),
});

// Respuesta paginada de GET /api/me/businesses (0 o 1 negocio en el MVP, D-65).
export const ownerBusinessListResponseSchema = z.object({
  data: z.array(ownerBusinessSchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
});

const contactChannelsBodySchema = z.object({
  whatsapp: ownerContactChannelSchema.nullable().optional(),
  instagram: ownerContactChannelSchema.nullable().optional(),
});

// Cuerpo de POST /api/businesses.
export const createBusinessBodySchema = z
  .object({
    name: z.string().min(1).max(MAX_NAME_LENGTH),
    categorySlug: z.string().min(1),
    localitySlug: z.string().min(1).optional(),
    description: z.string().max(MAX_DESCRIPTION_LENGTH).nullable().optional(),
    channels: contactChannelsBodySchema.optional(),
    paymentMethods: z.array(paymentMethodSchema),
    offersDelivery: z.boolean(),
    lat: latitudeSchema.nullable().optional(),
    lng: longitudeSchema.nullable().optional(),
  })
  .superRefine(({ lat, lng }, ctx) => {
    if (lat === undefined && lng === undefined) return;
    if (lat === undefined || lng === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: [lat === undefined ? 'lat' : 'lng'],
        message: 'La latitud y la longitud deben enviarse juntas',
      });
      return;
    }
    if ((lat === null) !== (lng === null)) {
      ctx.addIssue({
        code: 'custom',
        path: [lat === null ? 'lat' : 'lng'],
        message: 'La latitud y la longitud deben ser ambas numéricas o ambas nulas',
      });
    }
  });

// Cuerpo de PATCH /api/businesses/:slug.
export const updateBusinessBodySchema = z
  .object({
    name: z.string().min(1).max(MAX_NAME_LENGTH).optional(),
    categorySlug: z.string().min(1).optional(),
    localitySlug: z.string().min(1).optional(),
    description: z.string().max(MAX_DESCRIPTION_LENGTH).nullable().optional(),
    channels: contactChannelsBodySchema.optional(),
    paymentMethods: z.array(paymentMethodSchema).optional(),
    offersDelivery: z.boolean().optional(),
    lat: latitudeSchema.nullable().optional(),
    lng: longitudeSchema.nullable().optional(),
  })
  .superRefine(({ lat, lng }, ctx) => {
    if (lat === undefined && lng === undefined) return;
    if (lat === undefined || lng === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: [lat === undefined ? 'lat' : 'lng'],
        message: 'La latitud y la longitud deben enviarse juntas',
      });
      return;
    }
    if ((lat === null) !== (lng === null)) {
      ctx.addIssue({
        code: 'custom',
        path: [lat === null ? 'lat' : 'lng'],
        message: 'La latitud y la longitud deben ser ambas numéricas o ambas nulas',
      });
    }
  });

// Respuesta de PUT /api/businesses/:slug/photo (US-19, D-68).
export const uploadPhotoResponseSchema = z.object({
  photoUrl: z.string().min(1),
});

// Esquema del formulario de "Mi ficha" con mensajes en español (D-43).
export const businessProfileFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Ingresá el nombre de tu negocio')
      .max(MAX_NAME_LENGTH, `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres`),
    categorySlug: z.string().trim().min(1, 'Elegí un rubro'),
    localitySlug: z.string().trim().min(1, 'Elegí una localidad'),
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
      .transform((value) => value.replace(/[\s()-]/g, ''))
      .refine(
        (value) => value === '' || WHATSAPP_PATTERN.test(value),
        'Ingresá un número de WhatsApp en formato internacional (ej. +5493794123456)',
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
    lat: latitudeSchema.nullable(),
    lng: longitudeSchema.nullable(),
  })
  .refine(({ lat, lng }) => (lat === null) === (lng === null), {
    message: 'Marcá una ubicación válida en el mapa o quitala por completo.',
    path: ['lat'],
  });

export type Category = z.infer<typeof categorySchema>;
export type CategoryListResponse = z.infer<typeof categoryListResponseSchema>;
export type LocalitySummary = z.infer<typeof localitySummarySchema>;
export type LocalityOption = z.infer<typeof localityOptionSchema>;
export type LocalityListResponse = z.infer<typeof localityListResponseSchema>;
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
export type BusinessApprovalStatus = z.infer<typeof businessApprovalStatusSchema>;
export type OwnerContactChannel = z.infer<typeof ownerContactChannelSchema>;
export type OwnerBusiness = z.infer<typeof ownerBusinessSchema>;
export type OwnerBusinessListResponse = z.infer<typeof ownerBusinessListResponseSchema>;
export type CreateBusinessBody = z.infer<typeof createBusinessBodySchema>;
export type UpdateBusinessBody = z.infer<typeof updateBusinessBodySchema>;
export type UploadPhotoResponse = z.infer<typeof uploadPhotoResponseSchema>;
export type BusinessProfileFormValues = z.infer<typeof businessProfileFormSchema>;
