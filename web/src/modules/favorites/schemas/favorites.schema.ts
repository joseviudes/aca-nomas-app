import { z } from 'zod';
import {
  BUSINESS_STATES,
  MAX_PAGE_SIZE,
  MAX_REVIEW_RATING,
  MIN_REVIEW_RATING,
} from '@/shared/api/contract/api-constants.generated';

const favoriteBusinessStatusSchema = z.object({
  state: z.enum(BUSINESS_STATES),
  closesAt: z.iso.datetime().nullable(),
  nextOpeningAt: z.iso.datetime().nullable(),
});

// Ítem devuelto por GET /api/favorites.
export const favoriteItemSchema = z.object({
  slug: z.string(),
  name: z.string(),
  category: z.object({ slug: z.string(), name: z.string() }),
  locality: z.object({ slug: z.string(), name: z.string(), province: z.string() }),
  photoUrl: z.url().nullable(),
  status: favoriteBusinessStatusSchema,
  offersDelivery: z.boolean(),
  ratingAverage: z.number().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING).nullable(),
  ratingCount: z.number().int().min(0),
  savedAt: z.iso.datetime(),
});

// Lista paginada de favoritos (GET /api/favorites).
export const favoriteListResponseSchema = z.object({
  data: z.array(favoriteItemSchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
  total: z.number().int().min(0),
});

// Respuesta de POST /api/favorites.
export const favoriteMutationResponseSchema = z.object({
  businessSlug: z.string(),
  createdAt: z.iso.datetime(),
});

export type FavoriteItem = z.infer<typeof favoriteItemSchema>;
export type FavoriteListResponse = z.infer<typeof favoriteListResponseSchema>;
export type FavoriteMutationResponse = z.infer<typeof favoriteMutationResponseSchema>;
