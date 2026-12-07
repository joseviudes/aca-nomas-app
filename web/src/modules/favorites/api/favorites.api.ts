import { http } from '@/shared/api/http-client';
import {
  favoriteListResponseSchema,
  favoriteMutationResponseSchema,
  type FavoriteListResponse,
  type FavoriteMutationResponse,
} from '../schemas/favorites.schema';

export function listFavorites({
  page = 1,
  limit = 20,
}: {
  page?: number;
  limit?: number;
} = {}): Promise<FavoriteListResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return http.get(`/favorites?${params.toString()}`, {
    schema: favoriteListResponseSchema,
    cache: 'no-store',
  });
}

export function addFavorite(businessSlug: string): Promise<FavoriteMutationResponse> {
  return http.post('/favorites', { businessSlug }, { schema: favoriteMutationResponseSchema });
}

export function removeFavorite(businessSlug: string): Promise<void> {
  return http.delete<void>(`/favorites/${encodeURIComponent(businessSlug)}`);
}
