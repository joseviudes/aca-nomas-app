import type { PrismaClient } from '../../../generated/prisma/client.js';
import { toRatingSummary, type RatingSummary } from '../../../shared/domain/rating.js';
import type {
  FavoritePage,
  FavoriteRecord,
  FavoriteRepository,
} from '../../../shared/ports/favorite.repository.js';
import {
  OPENING_HOURS_SELECT,
  toOpeningHours,
} from '../../businesses/repositories/business-mappers.js';

const EMPTY_RATING: RatingSummary = { ratingAverage: null, ratingCount: 0 };

export class PrismaFavoriteRepository implements FavoriteRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findPageByUserId(
    userId: string,
    { skip, take }: { skip: number; take: number },
  ): Promise<FavoritePage> {
    const [rows, total] = await Promise.all([
      this.prisma.favorite.findMany({
        where: { userId, business: { approvalStatus: 'approved', deletedAt: null } },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        select: {
          createdAt: true,
          business: {
            select: {
              id: true,
              slug: true,
              name: true,
              photoKey: true,
              offersDelivery: true,
              category: { select: { slug: true, name: true } },
              ...OPENING_HOURS_SELECT,
              locality: { select: { slug: true, name: true, province: true, timezone: true } },
            },
          },
        },
      }),
      this.prisma.favorite.count({
        where: { userId, business: { approvalStatus: 'approved', deletedAt: null } },
      }),
    ]);

    if (rows.length === 0) {
      return { items: [], total };
    }

    const businessIds = rows.map((row) => row.business.id);
    const aggregates = await this.prisma.businessReview.groupBy({
      by: ['businessId'],
      where: { businessId: { in: businessIds } },
      _avg: { rating: true },
      _count: { _all: true },
    });
    const ratingsByBusinessId = new Map<string, RatingSummary>(
      aggregates.map((item) => [
        item.businessId,
        toRatingSummary(item._avg.rating, item._count._all),
      ]),
    );

    const items = rows.map(({ createdAt, business }) => {
      const rating = ratingsByBusinessId.get(business.id) ?? EMPTY_RATING;
      return {
        slug: business.slug,
        name: business.name,
        photoKey: business.photoKey,
        category: business.category,
        locality: {
          slug: business.locality.slug,
          name: business.locality.name,
          province: business.locality.province,
        },
        openingHours: toOpeningHours(business),
        timezone: business.locality.timezone,
        offersDelivery: business.offersDelivery,
        ratingAverage: rating.ratingAverage,
        ratingCount: rating.ratingCount,
        savedAt: createdAt,
      };
    });

    return { items, total };
  }

  async findBusinessIdBySlug(slug: string): Promise<string | null> {
    const business = await this.prisma.business.findFirst({
      where: { slug, approvalStatus: 'approved', deletedAt: null },
      select: { id: true },
    });
    return business?.id ?? null;
  }

  async upsert(userId: string, businessId: string, businessSlug: string): Promise<FavoriteRecord> {
    const favorite = await this.prisma.favorite.upsert({
      where: { userId_businessId: { userId, businessId } },
      create: { userId, businessId },
      update: {},
      select: { createdAt: true },
    });
    return { businessSlug, createdAt: favorite.createdAt };
  }

  async remove(userId: string, businessId: string): Promise<void> {
    await this.prisma.favorite.deleteMany({
      where: { userId, businessId },
    });
  }
}
