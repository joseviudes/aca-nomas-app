import { http } from '@/shared/api/http-client';
import {
  ownReviewResponseSchema,
  reviewItemSchema,
  reviewListResponseSchema,
  type OwnReviewResponse,
  type ReviewItem,
  type ReviewListResponse,
  type UpsertReviewInput,
} from '../schemas/review.schema';

export function listBusinessReviews(
  slug: string,
  { page = 1, limit = 10 }: { page?: number; limit?: number } = {},
): Promise<ReviewListResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return http.get(`/businesses/${encodeURIComponent(slug)}/reviews?${params.toString()}`, {
    schema: reviewListResponseSchema,
    cache: 'no-store',
  });
}

export function getOwnBusinessReview(slug: string): Promise<OwnReviewResponse> {
  return http.get(`/businesses/${encodeURIComponent(slug)}/reviews/me`, {
    schema: ownReviewResponseSchema,
    cache: 'no-store',
  });
}

export function upsertBusinessReview(slug: string, input: UpsertReviewInput): Promise<ReviewItem> {
  return http.put(`/businesses/${encodeURIComponent(slug)}/reviews`, input, {
    schema: reviewItemSchema,
  });
}

export function deleteOwnBusinessReview(slug: string): Promise<void> {
  return http.delete<void>(`/businesses/${encodeURIComponent(slug)}/reviews/me`);
}
