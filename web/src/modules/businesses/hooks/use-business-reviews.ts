'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/shared/api/api-error';
import {
  deleteOwnBusinessReview,
  getOwnBusinessReview,
  listBusinessReviews,
  upsertBusinessReview,
} from '../api/reviews.api';
import { getReviewErrorMessage } from '../domain/rating-format';
import type { ReviewItem, UpsertReviewInput } from '../schemas/review.schema';

const REVIEWS_PER_PAGE = 10;

type InitialSummary = {
  ratingAverage: number | null;
  ratingCount: number;
};

type LoadedOwnReview = {
  userId: string;
  slug: string;
  review: ReviewItem | null;
};

export function useBusinessReviews(
  slug: string,
  initialSummary?: InitialSummary,
  userId: string | null = null,
) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(initialSummary?.ratingCount ?? 0);
  const [ratingAverage, setRatingAverage] = useState<number | null>(
    initialSummary?.ratingAverage ?? null,
  );
  const [ratingCount, setRatingCount] = useState(initialSummary?.ratingCount ?? 0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [ownReviewState, setOwnReviewState] = useState<LoadedOwnReview | null>(null);

  const fetchReviews = useCallback(
    async (targetPage: number) => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await listBusinessReviews(slug, {
          page: targetPage,
          limit: REVIEWS_PER_PAGE,
        });
        setReviews(response.data);
        setPage(response.page);
        setTotal(response.total);
        setRatingAverage(response.ratingAverage);
        setRatingCount(response.ratingCount);
      } catch (err) {
        const code = err instanceof ApiError ? err.code : null;
        setLoadError(
          code === 'NETWORK_ERROR'
            ? 'No se pudo conectar para cargar las reseñas.'
            : 'No pudimos cargar las reseñas en este momento.',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [slug],
  );

  useEffect(() => {
    let cancelled = false;

    listBusinessReviews(slug, { page: 1, limit: REVIEWS_PER_PAGE })
      .then((response) => {
        if (cancelled) return;
        setReviews(response.data);
        setPage(response.page);
        setTotal(response.total);
        setRatingAverage(response.ratingAverage);
        setRatingCount(response.ratingCount);
        setLoadError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        const code = err instanceof ApiError ? err.code : null;
        setLoadError(
          code === 'NETWORK_ERROR'
            ? 'No se pudo conectar para cargar las reseñas.'
            : 'No pudimos cargar las reseñas en este momento.',
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    // Pre-carga la calificación previa del usuario; ante cualquier error (incluido 401), la ficha sigue usable.
    getOwnBusinessReview(slug)
      .then((response) => {
        if (!cancelled) {
          setOwnReviewState({ userId, slug, review: response.review });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOwnReviewState({ userId, slug, review: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug, userId]);

  const ownReview =
    userId !== null && ownReviewState?.userId === userId && ownReviewState.slug === slug
      ? ownReviewState.review
      : null;
  const hasOwnReview = ownReview !== null;

  const saveReview = useCallback(
    async (input: UpsertReviewInput): Promise<boolean> => {
      setIsSubmitting(true);
      setSubmitError(null);
      setSubmitSuccess(null);
      try {
        const saved = await upsertBusinessReview(slug, input);
        if (userId) {
          setOwnReviewState({ userId, slug, review: saved });
        }
        setSubmitSuccess('Guardamos tu calificación.');
        await fetchReviews(1);
        return true;
      } catch (err) {
        const code = err instanceof ApiError ? err.code : null;
        setSubmitError(getReviewErrorMessage(code));
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchReviews, slug, userId],
  );

  const removeReview = useCallback(async (): Promise<boolean> => {
    setIsDeleting(true);
    setSubmitError(null);
    setSubmitSuccess(null);
    try {
      await deleteOwnBusinessReview(slug);
      if (userId) {
        setOwnReviewState({ userId, slug, review: null });
      }
      setSubmitSuccess('Eliminamos tu calificación.');
      await fetchReviews(1);
      return true;
    } catch (err) {
      const code = err instanceof ApiError ? err.code : null;
      setSubmitError(getReviewErrorMessage(code));
      return false;
    } finally {
      setIsDeleting(false);
    }
  }, [fetchReviews, slug, userId]);

  const totalPages = Math.max(1, Math.ceil(total / REVIEWS_PER_PAGE));

  return {
    reviews,
    page,
    total,
    totalPages,
    ratingAverage,
    ratingCount,
    isLoading,
    loadError,
    isSubmitting,
    isDeleting,
    submitError,
    submitSuccess,
    ownReview,
    hasOwnReview,
    goToPage: fetchReviews,
    saveReview,
    removeReview,
  };
}
