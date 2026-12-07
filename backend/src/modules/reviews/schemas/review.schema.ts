import { z } from 'zod';
import {
  MAX_REVIEW_COMMENT_LENGTH,
  MAX_REVIEW_RATING,
  MIN_REVIEW_RATING,
} from '../../../shared/contract/constants.js';
import { MAX_PAGE_SIZE } from '../../../shared/pagination/pagination.js';

// Un comentario vacío equivale a no escribir comentario: se guarda null.
const reviewCommentSchema = z
  .string()
  .trim()
  .max(MAX_REVIEW_COMMENT_LENGTH)
  .nullable()
  .transform((value) => (value === '' ? null : value))
  .meta({
    description: `Comentario opcional de hasta ${MAX_REVIEW_COMMENT_LENGTH} caracteres. Vacío o null deja la reseña sin texto`,
    example: 'Excelente atención y productos frescos.',
  });

export const upsertReviewBodySchema = z
  .object({
    rating: z
      .number()
      .int()
      .min(MIN_REVIEW_RATING)
      .max(MAX_REVIEW_RATING)
      .meta({
        description: `Calificación entera entre ${MIN_REVIEW_RATING} y ${MAX_REVIEW_RATING} estrellas`,
        example: 5,
      }),
    comment: reviewCommentSchema.optional(),
  })
  .meta({ id: 'UpsertReviewBody' });

export const reviewItemSchema = z
  .object({
    id: z.string().meta({ example: '0195f1c2-0000-7000-8000-000000000001' }),
    rating: z.number().int().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING).meta({ example: 5 }),
    comment: z
      .string()
      .max(MAX_REVIEW_COMMENT_LENGTH)
      .nullable()
      .meta({ example: 'Excelente atención y productos frescos.' }),
    authorLabel: z.string().meta({
      description: 'Identificador anonimizado del autor (sin exponer su email completo)',
      example: 'cu***@example.com',
    }),
    createdAt: z.iso.datetime().meta({ example: '2026-11-17T13:00:00.000Z' }),
    updatedAt: z.iso.datetime().meta({ example: '2026-11-17T13:00:00.000Z' }),
  })
  .meta({ id: 'ReviewItem' });

export const reviewListResponseSchema = z
  .object({
    data: z.array(reviewItemSchema),
    page: z.number().int().min(1),
    limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
    total: z.number().int().min(0).meta({ description: 'Cantidad total de reseñas del negocio' }),
    ratingAverage: z
      .number()
      .min(MIN_REVIEW_RATING)
      .max(MAX_REVIEW_RATING)
      .nullable()
      .meta({ description: 'Promedio redondeado a 1 decimal, o null si no hay reseñas' }),
    ratingCount: z.number().int().min(0).meta({ description: 'Cantidad total de calificaciones' }),
  })
  .meta({
    id: 'ReviewListResponse',
    example: {
      data: [
        {
          id: '0195f1c2-0000-7000-8000-000000000001',
          rating: 5,
          comment: 'Excelente pan casero y muy buena atención.',
          authorLabel: 'cu***@example.com',
          createdAt: '2026-11-17T13:00:00.000Z',
          updatedAt: '2026-11-17T13:00:00.000Z',
        },
      ],
      page: 1,
      limit: 20,
      total: 1,
      ratingAverage: 5,
      ratingCount: 1,
    },
  });

export const ownReviewResponseSchema = z
  .object({
    review: reviewItemSchema.nullable(),
  })
  .meta({
    id: 'OwnReviewResponse',
    example: {
      review: {
        id: '0195f1c2-0000-7000-8000-000000000001',
        rating: 5,
        comment: 'Excelente atención y productos frescos.',
        authorLabel: 'cu***@example.com',
        createdAt: '2026-11-17T13:00:00.000Z',
        updatedAt: '2026-11-17T13:00:00.000Z',
      },
    },
  });

export type UpsertReviewBody = z.infer<typeof upsertReviewBodySchema>;
export type ReviewItem = z.infer<typeof reviewItemSchema>;
export type ReviewListResponse = z.infer<typeof reviewListResponseSchema>;
export type OwnReviewResponse = z.infer<typeof ownReviewResponseSchema>;
