import { z } from 'zod';
import {
  MAX_PAGE_SIZE,
  MAX_REVIEW_COMMENT_LENGTH,
  MAX_REVIEW_RATING,
  MIN_REVIEW_RATING,
} from '@/shared/api/contract/api-constants.generated';

export { MAX_REVIEW_COMMENT_LENGTH, MAX_REVIEW_RATING, MIN_REVIEW_RATING };

export const reviewItemSchema = z.object({
  id: z.string(),
  rating: z.number().int().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING),
  comment: z.string().max(MAX_REVIEW_COMMENT_LENGTH).nullable(),
  authorLabel: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const reviewListResponseSchema = z.object({
  data: z.array(reviewItemSchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
  total: z.number().int().min(0),
  ratingAverage: z.number().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING).nullable(),
  ratingCount: z.number().int().min(0),
});

export const upsertReviewInputSchema = z.object({
  rating: z.number().int().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING),
  comment: z
    .string()
    .trim()
    .max(
      MAX_REVIEW_COMMENT_LENGTH,
      `El comentario no puede superar los ${MAX_REVIEW_COMMENT_LENGTH} caracteres`,
    )
    .nullable()
    .optional(),
});

export const ownReviewResponseSchema = z.object({
  review: reviewItemSchema.nullable(),
});

export type ReviewItem = z.infer<typeof reviewItemSchema>;
export type ReviewListResponse = z.infer<typeof reviewListResponseSchema>;
export type UpsertReviewInput = z.infer<typeof upsertReviewInputSchema>;
export type OwnReviewResponse = z.infer<typeof ownReviewResponseSchema>;
