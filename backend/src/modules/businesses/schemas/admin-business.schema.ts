import { z } from 'zod';
import {
  BUSINESS_APPROVAL_STATUSES,
  CHANNEL_TYPES,
  MAX_DESCRIPTION_LENGTH,
  MAX_REJECTION_REASON_LENGTH,
} from '../../../shared/contract/constants.js';
import {
  latitudeSchema,
  localityRefSchema,
  longitudeSchema,
  paymentMethodsSchema,
} from './business.schema.js';

export const adminBusinessListQuerySchema = z.object({
  status: z.enum(BUSINESS_APPROVAL_STATUSES).default('pending').meta({
    description: 'Estado de moderación a listar (por defecto pending)',
    example: 'pending',
  }),
});

export type AdminBusinessListQuery = z.infer<typeof adminBusinessListQuerySchema>;

const rejectionReasonSchema = z
  .string()
  .trim()
  .max(MAX_REJECTION_REASON_LENGTH)
  .nullable()
  .optional()
  .transform((value) => (value === undefined || value === '' ? null : value))
  .meta({
    description: `Motivo opcional del rechazo, hasta ${MAX_REJECTION_REASON_LENGTH} caracteres. Vacío o null se guarda como null`,
    example: 'Falta completar los datos de contacto.',
  });

export const rejectBusinessBodySchema = z
  .object({
    reason: rejectionReasonSchema,
  })
  .default({ reason: null })
  .meta({ id: 'RejectBusinessBody' });

export type RejectBusinessBody = z.infer<typeof rejectBusinessBodySchema>;

export const adminContactChannelSchema = z.object({
  type: z.enum(CHANNEL_TYPES),
  value: z.string(),
  isPublic: z.boolean(),
});

export const adminBusinessItemSchema = z
  .object({
    slug: z.string(),
    name: z.string(),
    description: z.string().max(MAX_DESCRIPTION_LENGTH).nullable(),
    photoUrl: z.url().nullable(),
    approvalStatus: z.enum(BUSINESS_APPROVAL_STATUSES),
    rejectionReason: z.string().max(MAX_REJECTION_REASON_LENGTH).nullable(),
    createdAt: z.iso.datetime(),
    lat: latitudeSchema.nullable(),
    lng: longitudeSchema.nullable(),
    offersDelivery: z.boolean(),
    paymentMethods: paymentMethodsSchema,
    contactChannels: z.array(adminContactChannelSchema),
    category: z.object({ slug: z.string(), name: z.string() }),
    locality: localityRefSchema,
    owner: z.object({
      email: z.email(),
      name: z.string().nullable(),
    }),
  })
  .meta({
    id: 'AdminBusinessItem',
    example: {
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: 'Pan casero, facturas y tortas por encargo.',
      photoUrl: null,
      approvalStatus: 'pending',
      rejectionReason: null,
      createdAt: '2026-12-08T11:00:00.000Z',
      lat: -28.7506,
      lng: -58.6537,
      offersDelivery: true,
      paymentMethods: ['cash', 'transfer'],
      contactChannels: [
        { type: 'whatsapp', value: '+5493794123456', isPublic: true },
        { type: 'instagram', value: 'laespiga.ctes', isPublic: false },
      ],
      category: { slug: 'panaderia', name: 'Panadería' },
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
      owner: { email: 'owner1@example.com', name: 'Juan Pérez' },
    },
  });

export type AdminBusinessItem = z.infer<typeof adminBusinessItemSchema>;

export const adminBusinessListResponseSchema = z
  .object({
    data: z.array(adminBusinessItemSchema),
  })
  .meta({ id: 'AdminBusinessListResponse' });

export type AdminBusinessListResponse = z.infer<typeof adminBusinessListResponseSchema>;

export const adminBusinessActionResponseSchema = z
  .object({
    business: adminBusinessItemSchema,
  })
  .meta({ id: 'AdminBusinessActionResponse' });

export type AdminBusinessActionResponse = z.infer<typeof adminBusinessActionResponseSchema>;
