import { z } from 'zod';
import {
  BUSINESS_APPROVAL_STATUSES,
  INSTAGRAM_PATTERN_SOURCE,
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  MAX_REJECTION_REASON_LENGTH,
  MAX_REVIEW_RATING,
  MIN_REVIEW_RATING,
  SLUG_PATTERN_SOURCE,
  WHATSAPP_PATTERN_SOURCE,
} from '../../../shared/contract/constants.js';
import { MAX_PAGE_SIZE } from '../../../shared/pagination/pagination.js';
import {
  latitudeSchema,
  localityRefSchema,
  longitudeSchema,
  paymentMethodsSchema,
} from './business.schema.js';

// Ficha del dueño (US-15, US-16 y US-17): el cuerpo para crearla y editarla, y lo que devuelve el
// panel. Es lo que ve el dueño, con los canales ocultos incluidos: la ficha pública es
// businessDetailSchema.

const nameSchema = z
  .string()
  .trim()
  .min(1, { message: 'El nombre es obligatorio' })
  .max(MAX_NAME_LENGTH);

// Una descripción vacía es lo mismo que no tener: se guarda null (D-65).
const descriptionSchema = z
  .string()
  .trim()
  .max(MAX_DESCRIPTION_LENGTH)
  .nullable()
  .transform((value) => (value === '' ? null : value))
  .meta({
    description: `Hasta ${MAX_DESCRIPTION_LENGTH} caracteres (RF-16). null o vacía la deja sin descripción`,
    example: 'Pan casero, facturas y tortas por encargo.',
  });

const categorySlugSchema = z
  .string()
  .regex(new RegExp(SLUG_PATTERN_SOURCE), { message: 'Tiene que ser el slug de un rubro' })
  .meta({ description: 'Slug de un rubro de GET /api/categories', example: 'panaderia' });

const localitySlugSchema = z
  .string()
  .trim()
  .min(1, { message: 'Tiene que ser el slug de una localidad' })
  .meta({ description: 'Slug de una localidad de GET /api/localities', example: 'mantilla' });

// "+54 9 379 412-3456" → "+5493794123456". Se sacan los espacios, guiones y paréntesis antes de
// validar, para que el panel no tenga que limpiar lo que escribe el dueño (D-65).
const whatsappSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s\-()]/g, ''))
  .pipe(
    z.string().regex(new RegExp(WHATSAPP_PATTERN_SOURCE), {
      message: 'Tiene que ser un número en formato internacional, por ejemplo +5493794123456',
    }),
  )
  .meta({ description: 'Formato internacional con +', example: '+5493794123456' });

// "@la_espiga" → "la_espiga": el valor guardado nunca lleva la @ (D-65).
const instagramSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/^@/, ''))
  .pipe(
    z.string().regex(new RegExp(INSTAGRAM_PATTERN_SOURCE), {
      message: 'Tiene que ser un usuario de Instagram: letras, números, punto y guion bajo',
    }),
  )
  .meta({ description: 'Usuario sin @', example: 'laespiga' });

// El interruptor es obligatorio: si faltara, editar el número de un canal oculto podría dejarlo
// público sin que el dueño lo note (RN-06).
function channelInput<T extends z.ZodType<string>>(valueSchema: T) {
  return z
    .object({
      value: valueSchema,
      isPublic: z.boolean().meta({ description: 'Si se muestra en la ficha pública (RN-06)' }),
    })
    .nullable();
}

// Cada canal es opcional (RN-06). Sin la clave no se toca; con null se borra (D-65).
const channelsInputSchema = z
  .object({
    whatsapp: channelInput(whatsappSchema).optional(),
    instagram: channelInput(instagramSchema).optional(),
  })
  .meta({
    description:
      'Canales de contacto. Un canal sin la clave queda como está; con null se borra. Un canal con isPublic en false no sale en la API pública',
  });

// Ubicación del negocio (US-18, D-69). Como en la base: las dos coordenadas o ninguna. Sin las claves
// no se toca; las dos en null borran la ubicación.
function requireCoordinatesTogether(
  { lat, lng }: { lat?: number | null | undefined; lng?: number | null | undefined },
  ctx: z.core.$RefinementCtx,
): void {
  if (lat === undefined && lng === undefined) return;
  if (lat === undefined || lng === undefined) {
    ctx.addIssue({
      code: 'custom',
      path: [lat === undefined ? 'lat' : 'lng'],
      message: 'lat y lng van juntas',
    });
  } else if ((lat === null) !== (lng === null)) {
    ctx.addIssue({
      code: 'custom',
      path: [lat === null ? 'lat' : 'lng'],
      message: 'lat y lng van las dos con valor o las dos en null',
    });
  }
}

export const createBusinessBodySchema = z
  .object({
    name: nameSchema,
    categorySlug: categorySlugSchema,
    localitySlug: localitySlugSchema.optional(),
    description: descriptionSchema.optional(),
    channels: channelsInputSchema.optional(),
    paymentMethods: paymentMethodsSchema.default([]),
    offersDelivery: z.boolean().default(false),
    lat: latitudeSchema.nullable().optional().meta({
      description:
        'Latitud del negocio, de -90 a 90. Va junto con lng. Sin la clave o con null se crea sin ubicación',
      example: -28.7506,
    }),
    lng: longitudeSchema.nullable().optional().meta({
      description: 'Longitud del negocio, de -180 a 180. Va junto con lat',
      example: -58.6537,
    }),
  })
  .superRefine(requireCoordinatesTogether)
  .meta({ id: 'CreateBusinessBody' });

export type CreateBusinessBody = z.infer<typeof createBusinessBodySchema>;

// Editar manda solo lo que cambia. El slug no se edita aunque cambie el nombre (RN-05): si llega,
// se ignora.
export const updateBusinessBodySchema = z
  .object({
    name: nameSchema.optional(),
    categorySlug: categorySlugSchema.optional(),
    localitySlug: localitySlugSchema.optional(),
    description: descriptionSchema.optional(),
    channels: channelsInputSchema.optional(),
    paymentMethods: paymentMethodsSchema.optional(),
    offersDelivery: z.boolean().optional(),
    lat: latitudeSchema.nullable().optional().meta({
      description:
        'Latitud del negocio, de -90 a 90. Va junto con lng. Sin la clave no se toca; con null (y lng en null) se borra la ubicación',
      example: -28.7506,
    }),
    lng: longitudeSchema.nullable().optional().meta({
      description: 'Longitud del negocio, de -180 a 180. Va junto con lat',
      example: -58.6537,
    }),
  })
  .superRefine(requireCoordinatesTogether)
  .refine((body) => Object.values(body).some((value) => value !== undefined), {
    message: 'Mandá al menos un dato para editar',
  })
  .meta({ id: 'UpdateBusinessBody' });

export type UpdateBusinessBody = z.infer<typeof updateBusinessBodySchema>;

const ownerChannelSchema = z
  .object({ value: z.string(), isPublic: z.boolean() })
  .meta({ id: 'OwnerContactChannel' });

// Lo que ve el dueño en su panel: los dos canales, con el interruptor, y null si no cargó uno.
export const ownerBusinessSchema = z
  .object({
    slug: z.string().meta({ description: 'Nunca cambia, aunque se edite el nombre (RN-05)' }),
    name: z.string(),
    description: z.string().max(MAX_DESCRIPTION_LENGTH).nullable(),
    category: z.object({ slug: z.string(), name: z.string() }),
    locality: localityRefSchema,
    // Hasta US-19 no hay almacenamiento, así que viene siempre en null (D-14).
    photoUrl: z.url().nullable(),
    channels: z.object({
      whatsapp: ownerChannelSchema.nullable(),
      instagram: ownerChannelSchema.nullable(),
    }),
    paymentMethods: paymentMethodsSchema,
    offersDelivery: z.boolean(),
    isPaused: z.boolean(),
    approvalStatus: z.enum(BUSINESS_APPROVAL_STATUSES).meta({
      description:
        'Estado de moderación del negocio: pending (en revisión), approved (visible al público) o rejected (rechazado)',
    }),
    rejectionReason: z
      .string()
      .max(MAX_REJECTION_REASON_LENGTH)
      .nullable()
      .meta({ description: 'Motivo del rechazo cargado por el administrador, o null' }),
    // US-18: para que el selector del panel muestre el pin actual. null si todavía no lo marcó.
    lat: latitudeSchema.nullable(),
    lng: longitudeSchema.nullable(),
    ratingAverage: z.number().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING).nullable().meta({
      description: 'Promedio de calificaciones redondeado a 1 decimal, o null si no tiene reseñas',
    }),
    ratingCount: z
      .number()
      .int()
      .min(0)
      .meta({ description: 'Cantidad total de calificaciones recibidas' }),
  })
  .meta({
    id: 'OwnerBusiness',
    example: {
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: 'Pan casero, facturas y tortas por encargo.',
      category: { slug: 'panaderia', name: 'Panadería' },
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
      photoUrl: null,
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: true },
        // Cargado pero oculto: el dueño lo ve, los vecinos no.
        instagram: { value: 'laespiga', isPublic: false },
      },
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: true,
      isPaused: false,
      approvalStatus: 'approved',
      rejectionReason: null,
      lat: -28.7506,
      lng: -58.6537,
      ratingAverage: 4.5,
      ratingCount: 2,
    },
  });

export type OwnerBusiness = z.infer<typeof ownerBusinessSchema>;

// Lista paginada (D-25). Con la regla de un negocio por dueño (D-65) trae 0 o 1 elemento, pero
// tiene la forma de siempre para no cambiar el contrato si algún día son varios.
export const ownerBusinessListResponseSchema = z
  .object({
    data: z.array(ownerBusinessSchema),
    page: z.number().int().min(1),
    limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
    total: z.number().int().min(0),
  })
  .meta({ id: 'OwnerBusinessListResponse' });

export type OwnerBusinessListResponse = z.infer<typeof ownerBusinessListResponseSchema>;
