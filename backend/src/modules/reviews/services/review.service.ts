import { ForbiddenError, NotFoundError } from '../../../shared/errors/http-errors.js';
import { toOffset, toPage, type PaginationQuery } from '../../../shared/pagination/pagination.js';
import type { ReviewEntry, ReviewRepository } from '../../../shared/ports/review.repository.js';
import { toAuthorLabel } from '../domain/author-label.js';
import type {
  OwnReviewResponse,
  ReviewItem,
  ReviewListResponse,
  UpsertReviewBody,
} from '../schemas/review.schema.js';

function normalizeComment(comment: string | null | undefined): string | null {
  if (comment === undefined || comment === null) return null;
  const trimmed = comment.trim();
  return trimmed === '' ? null : trimmed;
}

export class ReviewService {
  constructor(private readonly reviews: ReviewRepository) {}

  async listByBusinessSlug(slug: string, query: PaginationQuery): Promise<ReviewListResponse> {
    const business = await this.reviews.findBusinessBySlug(slug);
    if (!business) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }

    const page = await this.reviews.findPageByBusinessId(business.id, {
      skip: toOffset(query),
      take: query.limit,
    });

    return {
      ...toPage(
        page.items.map((entry) => this.toItem(entry)),
        page.total,
        query,
      ),
      ratingAverage: page.ratingAverage,
      ratingCount: page.ratingCount,
    };
  }

  async getOwn(slug: string, userId: string): Promise<OwnReviewResponse> {
    const business = await this.reviews.findBusinessBySlug(slug);
    if (!business) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }

    const entry = await this.reviews.findByBusinessAndUser(business.id, userId);
    return { review: entry ? this.toItem(entry) : null };
  }

  async upsert(slug: string, userId: string, input: UpsertReviewBody): Promise<ReviewItem> {
    const business = await this.reviews.findBusinessBySlug(slug);
    if (!business) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }

    if (business.ownerId === userId) {
      throw new ForbiddenError(
        'No podés calificar tu propio negocio',
        'CANNOT_REVIEW_OWN_BUSINESS',
      );
    }

    const saved = await this.reviews.upsert({
      businessId: business.id,
      userId,
      rating: input.rating,
      comment: normalizeComment(input.comment),
    });

    return this.toItem(saved);
  }

  async removeOwn(slug: string, userId: string): Promise<void> {
    const business = await this.reviews.findBusinessBySlug(slug);
    if (!business) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }

    await this.reviews.remove(business.id, userId);
  }

  private toItem(entry: ReviewEntry): ReviewItem {
    return {
      id: entry.id,
      rating: entry.rating,
      comment: entry.comment,
      authorLabel: toAuthorLabel(entry.authorEmail),
      createdAt: entry.createdAt.toISOString(),
      updatedAt: entry.updatedAt.toISOString(),
    };
  }
}
