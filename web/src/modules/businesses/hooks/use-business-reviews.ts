'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/shared/api/api-error';
import {
  deleteOwnBusinessReview,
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

export function useBusinessReviews(slug: string, initialSummary?: InitialSummary) {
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
  const [hasOwnReview, setHasOwnReview] = useState(false);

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

  const saveReview = useCallback(
    async (input: UpsertReviewInput): Promise<boolean> => {
      setIsSubmitting(true);
      setSubmitError(null);
      setSubmitSuccess(null);
      try {
        await upsertBusinessReview(slug, input);
        setHasOwnReview(true);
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
    [fetchReviews, slug],
  );

  const removeReview = useCallback(async (): Promise<boolean> => {
    setIsDeleting(true);
    setSubmitError(null);
    setSubmitSuccess(null);
    try {
      await deleteOwnBusinessReview(slug);
      setHasOwnReview(false);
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
  }, [fetchReviews, slug]);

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
    hasOwnReview,
    goToPage: fetchReviews,
    saveReview,
    removeReview,
  };
}
