import type { PrismaClient } from '../../../generated/prisma/client.js';
import { toRatingSummary } from '../../../shared/domain/rating.js';
import type {
  ReviewBusinessRef,
  ReviewEntry,
  ReviewPage,
  ReviewRepository,
  UpsertReviewInput,
} from '../../../shared/ports/review.repository.js';

const REVIEW_SELECT = {
  id: true,
  rating: true,
  comment: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { name: true } },
} as const;

interface ReviewRow {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: { name: string | null };
}

function toReviewEntry(row: ReviewRow): ReviewEntry {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    authorName: row.user.name,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaReviewRepository implements ReviewRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findBusinessBySlug(slug: string): Promise<ReviewBusinessRef | null> {
    const business = await this.prisma.business.findFirst({
      where: { slug, approvalStatus: 'approved', deletedAt: null },
      select: { id: true, ownerId: true },
    });
    return business ?? null;
  }

  async findByBusinessAndUser(businessId: string, userId: string): Promise<ReviewEntry | null> {
    const row = await this.prisma.businessReview.findUnique({
      where: {
        businessId_userId: { businessId, userId },
      },
      select: REVIEW_SELECT,
    });
    return row ? toReviewEntry(row) : null;
  }

  async findPageByBusinessId(
    businessId: string,
    { skip, take }: { skip: number; take: number },
  ): Promise<ReviewPage> {
    const [rows, aggregate] = await Promise.all([
      this.prisma.businessReview.findMany({
        where: { businessId },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        select: REVIEW_SELECT,
      }),
      this.prisma.businessReview.aggregate({
        where: { businessId },
        _avg: { rating: true },
        _count: { _all: true },
      }),
    ]);

    const summary = toRatingSummary(aggregate._avg.rating, aggregate._count._all);
    return {
      items: rows.map(toReviewEntry),
      total: summary.ratingCount,
      ratingAverage: summary.ratingAverage,
      ratingCount: summary.ratingCount,
    };
  }

  async upsert(input: UpsertReviewInput): Promise<ReviewEntry> {
    const row = await this.prisma.businessReview.upsert({
      where: {
        businessId_userId: {
          businessId: input.businessId,
          userId: input.userId,
        },
      },
      create: {
        businessId: input.businessId,
        userId: input.userId,
        rating: input.rating,
        comment: input.comment,
      },
      update: {
        rating: input.rating,
        comment: input.comment,
      },
      select: REVIEW_SELECT,
    });
    return toReviewEntry(row);
  }

  async remove(businessId: string, userId: string): Promise<void> {
    await this.prisma.businessReview.deleteMany({
      where: { businessId, userId },
    });
  }
}
