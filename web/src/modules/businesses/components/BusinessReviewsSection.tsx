'use client';

import { useState, type FormEvent } from 'react';
import { useAuth } from '@/modules/auth';
import { Button } from '@/shared/ui/Button';
import { cx } from '@/shared/ui/class-names';
import { formatReviewCount } from '../domain/rating-format';
import { useBusinessReviews } from '../hooks/use-business-reviews';
import {
  MAX_REVIEW_COMMENT_LENGTH,
  MAX_REVIEW_RATING,
  MIN_REVIEW_RATING,
} from '../schemas/review.schema';
import { RatingBadge } from './RatingBadge';

type BusinessReviewsSectionProps = {
  slug: string;
  initialRatingAverage: number | null;
  initialRatingCount: number;
};

type ReviewDraft = {
  rating: number;
  comment: string;
};

const RATING_VALUES = Array.from(
  { length: MAX_REVIEW_RATING - MIN_REVIEW_RATING + 1 },
  (_, index) => MIN_REVIEW_RATING + index,
);

const RATING_LABELS: Record<number, string> = {
  0: 'Tocá una estrella para elegir tu puntaje',
  1: '1 · Malo',
  2: '2 · Regular',
  3: '3 · Bueno',
  4: '4 · Muy bueno',
  5: '5 · Excelente',
};

function formatReviewDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Bloque de calificaciones y reseñas en /negocios/[slug]. Las reseñas usan <ul>/<li> (nunca <article>).
export function BusinessReviewsSection({
  slug,
  initialRatingAverage,
  initialRatingCount,
}: BusinessReviewsSectionProps) {
  const { status: authStatus, user, openAuthModal } = useAuth();
  const isAuthenticated = authStatus === 'authenticated' && user !== null;
  const userId = isAuthenticated ? user.id : null;

  const {
    reviews,
    page,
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
    goToPage,
    saveReview,
    removeReview,
  } = useBusinessReviews(
    slug,
    {
      ratingAverage: initialRatingAverage,
      ratingCount: initialRatingCount,
    },
    userId,
  );

  // Borrador local solo cuando el usuario edita; si es null, refleja la calificación pre-cargada.
  const [draft, setDraft] = useState<ReviewDraft | null>(null);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const rating = draft ? draft.rating : (ownReview?.rating ?? 0);
  const displayRating = hoveredRating ?? rating;
  const comment = draft ? draft.comment : (ownReview?.comment ?? '');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating < MIN_REVIEW_RATING || rating > MAX_REVIEW_RATING) {
      setValidationError('Elegí una calificación de 1 a 5 estrellas.');
      return;
    }
    if (comment.trim().length > MAX_REVIEW_COMMENT_LENGTH) {
      setValidationError(
        `El comentario no puede superar los ${MAX_REVIEW_COMMENT_LENGTH} caracteres.`,
      );
      return;
    }

    setValidationError(null);
    const saved = await saveReview({
      rating,
      comment: comment.trim() === '' ? null : comment.trim(),
    });
    if (saved) {
      setDraft(null);
    }
  }

  async function handleDelete() {
    setValidationError(null);
    const removed = await removeReview();
    if (removed) {
      setDraft(null);
    }
  }

  const formError = validationError ?? submitError;

  return (
    <section
      id="calificaciones"
      aria-labelledby="business-reviews-heading"
      className="flex min-w-0 scroll-mt-24 flex-col gap-5 rounded-card border border-line/20 bg-surface p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="business-reviews-heading"
          className="font-display text-xl font-bold tracking-tight text-ink"
        >
          Calificaciones
        </h2>
        {ratingAverage !== null && ratingCount > 0 ? (
          <RatingBadge ratingAverage={ratingAverage} ratingCount={ratingCount} />
        ) : (
          <span className="text-xs font-semibold text-muted">Sin calificaciones todavía</span>
        )}
      </div>

      {isAuthenticated ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-3 rounded-card border border-line/15 bg-paper p-4"
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-ink">
              {hasOwnReview ? 'Tu calificación actual' : 'Tu calificación'}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Elegir estrellas"
                onMouseLeave={() => setHoveredRating(null)}
              >
                {RATING_VALUES.map((value) => {
                  const active = value <= displayRating;
                  return (
                    <button
                      key={value}
                      type="button"
                      onMouseEnter={() => setHoveredRating(value)}
                      onClick={() => {
                        setDraft({ rating: value, comment });
                        setValidationError(null);
                      }}
                      aria-pressed={rating === value}
                      aria-label={`${value} ${value === 1 ? 'estrella' : 'estrellas'}`}
                      className={cx(
                        'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-field border text-xl transition-colors duration-150 motion-safe:transition-transform motion-safe:duration-150 motion-safe:hover:scale-110 motion-safe:active:scale-95',
                        active
                          ? 'border-brand bg-brand text-accent'
                          : 'border-line/35 bg-surface text-muted hover:border-brand/45 hover:bg-mint hover:text-brand dark:hover:border-brand-light/45 dark:hover:text-brand-light',
                      )}
                    >
                      ★
                    </button>
                  );
                })}
              </div>
              <span
                aria-live="polite"
                className={cx(
                  'text-sm',
                  displayRating > 0
                    ? 'font-bold text-brand dark:text-brand-light'
                    : 'font-medium text-muted',
                )}
              >
                {RATING_LABELS[displayRating]}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="review-comment" className="text-sm font-bold text-ink">
              Comentario <span className="font-normal text-muted">(opcional)</span>
            </label>
            <textarea
              id="review-comment"
              rows={3}
              maxLength={MAX_REVIEW_COMMENT_LENGTH}
              value={comment}
              onChange={(event) => setDraft({ rating, comment: event.target.value })}
              placeholder="Contá qué te pareció la atención, los horarios o los productos…"
              disabled={isSubmitting || isDeleting}
              className="w-full rounded-field border border-line bg-surface px-3.5 py-2.5 text-base text-ink transition-colors duration-150 placeholder:text-muted focus:border-brand"
            />
            <p className="text-right text-xs text-muted tabular-nums">
              {comment.length}/{MAX_REVIEW_COMMENT_LENGTH}
            </p>
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-field bg-alert px-3.5 py-2 text-sm font-medium text-ink"
            >
              {formError}
            </p>
          )}

          {submitSuccess && (
            <p
              role="status"
              className="rounded-field bg-mint px-3.5 py-2 text-sm font-semibold text-brand motion-safe:animate-fade-up dark:text-mint-light"
            >
              {submitSuccess}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button type="submit" variant="brand" disabled={isSubmitting || isDeleting}>
              {isSubmitting ? 'Guardando…' : 'Guardar calificación'}
            </Button>
            {hasOwnReview && (
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting || isDeleting}
                onClick={handleDelete}
              >
                {isDeleting ? 'Eliminando…' : 'Eliminar mi calificación'}
              </Button>
            )}
          </div>
        </form>
      ) : (
        <div className="flex flex-col items-start justify-between gap-3 rounded-card border border-line/15 bg-paper p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-muted-strong">
            Iniciá sesión para dejar tu calificación y ayudar a otros vecinos.
          </p>
          <button
            type="button"
            onClick={() =>
              openAuthModal('login', {
                hint: 'Ingresá o creá tu cuenta para dejar tu calificación.',
              })
            }
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand px-4 text-sm font-bold text-on-brand transition-opacity duration-150 hover:opacity-90 dark:bg-accent dark:text-accent-ink"
          >
            Iniciar sesión para calificar
          </button>
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-muted">Cargando reseñas…</p>
      ) : loadError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-field bg-alert/50 p-3.5">
          <p className="text-sm font-medium text-ink">{loadError}</p>
          <Button type="button" variant="secondary" onClick={() => void goToPage(page)}>
            Reintentar
          </Button>
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-strong">Todavía no hay reseñas para este negocio.</p>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-xs font-semibold text-muted tabular-nums">
            {formatReviewCount(ratingCount)}
          </p>
          <ul className="flex flex-col gap-3">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="flex flex-col gap-1.5 rounded-field border border-line/15 bg-paper/60 p-3.5 motion-safe:animate-fade-up"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-label={`${review.rating} de 5 estrellas`}
                      className="text-sm font-bold text-brand dark:text-accent"
                    >
                      {'★'.repeat(review.rating)}
                      <span className="text-line/50">
                        {'★'.repeat(MAX_REVIEW_RATING - review.rating)}
                      </span>
                    </span>
                    <span className="text-xs font-bold text-ink">{review.authorLabel}</span>
                  </div>
                  <time dateTime={review.updatedAt} className="text-xs text-muted">
                    {formatReviewDate(review.updatedAt)}
                  </time>
                </div>
                {review.comment && (
                  <p className="text-sm leading-relaxed break-words whitespace-pre-line text-muted-strong">
                    {review.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-2 border-t border-line/15 pt-3">
              <Button
                type="button"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => void goToPage(page - 1)}
              >
                Anterior
              </Button>
              <span className="text-xs font-semibold text-muted tabular-nums">
                Página {page} de {totalPages}
              </span>
              <Button
                type="button"
                variant="secondary"
                disabled={page >= totalPages}
                onClick={() => void goToPage(page + 1)}
              >
                Siguiente
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
