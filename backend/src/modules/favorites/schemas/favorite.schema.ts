import { z } from 'zod';
import { MAX_REVIEW_RATING, MIN_REVIEW_RATING } from '../../../shared/contract/constants.js';
import { MAX_PAGE_SIZE } from '../../../shared/pagination/pagination.js';
import {
  businessStatusSchema,
  localityRefSchema,
} from '../../businesses/schemas/business.schema.js';

export const addFavoriteBodySchema = z
  .object({
    businessSlug: z.string().trim().min(1).meta({ example: 'panaderia-la-espiga' }),
  })
  .meta({ id: 'AddFavoriteBody' });

export const favoriteMutationResponseSchema = z
  .object({
    businessSlug: z.string().meta({ example: 'panaderia-la-espiga' }),
    createdAt: z.iso.datetime().meta({ example: '2026-11-17T13:00:00.000Z' }),
  })
  .meta({ id: 'FavoriteMutationResponse' });

export const favoriteItemSchema = z
  .object({
    slug: z.string(),
    name: z.string(),
    category: z.object({ slug: z.string(), name: z.string() }),
    locality: localityRefSchema,
    photoUrl: z.url().nullable(),
    status: businessStatusSchema,
    offersDelivery: z.boolean(),
    ratingAverage: z.number().min(MIN_REVIEW_RATING).max(MAX_REVIEW_RATING).nullable(),
    ratingCount: z.number().int().min(0),
    savedAt: z.iso.datetime().meta({
      description: 'Momento en que el usuario guardó el negocio en favoritos (ISO 8601 UTC)',
    }),
  })
  .meta({ id: 'FavoriteItem' });

export const favoriteListResponseSchema = z
  .object({
    data: z.array(favoriteItemSchema),
    page: z.number().int().min(1),
    limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
    total: z.number().int().min(0).meta({ description: 'Cantidad total de favoritos del usuario' }),
  })
  .meta({
    id: 'FavoriteListResponse',
    example: {
      data: [
        {
          slug: 'panaderia-la-espiga',
          name: 'Panadería La Espiga',
          category: { slug: 'panaderia', name: 'Panadería' },
          locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
          photoUrl: null,
          status: { state: 'open', closesAt: '2026-11-17T16:00:00.000Z', nextOpeningAt: null },
          offersDelivery: false,
          ratingAverage: 4.5,
          ratingCount: 2,
          savedAt: '2026-11-17T13:00:00.000Z',
        },
      ],
      page: 1,
      limit: 20,
      total: 1,
    },
  });

export type AddFavoriteBody = z.infer<typeof addFavoriteBodySchema>;
export type FavoriteMutationResponse = z.infer<typeof favoriteMutationResponseSchema>;
export type FavoriteItem = z.infer<typeof favoriteItemSchema>;
export type FavoriteListResponse = z.infer<typeof favoriteListResponseSchema>;
