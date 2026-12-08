import type { PrismaClient } from '../../../generated/prisma/client.js';
import { CHANNEL_TYPES, type BusinessApprovalStatus } from '../../../shared/contract/constants.js';
import { toRatingSummary, type RatingSummary } from '../../../shared/domain/rating.js';
import type {
  BusinessChanges,
  NewBusiness,
  OwnerBusinessEntry,
  OwnerBusinessRepository,
} from '../../../shared/ports/owner-business.repository.js';
import { CHANNELS_SELECT, toChannelEntries, toPaymentMethods } from './business-mappers.js';

// Todo lo que muestra el panel de un negocio. Lo comparten el listado, el alta y la edición.
const OWNER_BUSINESS_SELECT = {
  id: true,
  slug: true,
  name: true,
  description: true,
  photoKey: true,
  paymentMethods: true,
  offersDelivery: true,
  isPaused: true,
  approvalStatus: true,
  rejectionReason: true,
  latitude: true,
  longitude: true,
  category: { select: { slug: true, name: true } },
  locality: { select: { slug: true, name: true, province: true } },
  contactChannels: CHANNELS_SELECT,
} as const;

interface OwnerBusinessRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  photoKey: string | null;
  paymentMethods: unknown;
  offersDelivery: boolean;
  isPaused: boolean;
  approvalStatus: BusinessApprovalStatus;
  rejectionReason: string | null;
  latitude: number | null;
  longitude: number | null;
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string };
  contactChannels: Parameters<typeof toChannelEntries>[0];
}

const EMPTY_RATING: RatingSummary = { ratingAverage: null, ratingCount: 0 };

function toEntry(row: OwnerBusinessRow, rating: RatingSummary): OwnerBusinessEntry {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    photoKey: row.photoKey,
    category: row.category,
    locality: row.locality,
    channels: toChannelEntries(row.contactChannels),
    paymentMethods: toPaymentMethods(row.paymentMethods),
    offersDelivery: row.offersDelivery,
    isPaused: row.isPaused,
    approvalStatus: row.approvalStatus,
    rejectionReason: row.rejectionReason,
    latitude: row.latitude,
    longitude: row.longitude,
    ratingAverage: rating.ratingAverage,
    ratingCount: rating.ratingCount,
  };
}

export class PrismaOwnerBusinessRepository implements OwnerBusinessRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByOwnerId(ownerId: string): Promise<OwnerBusinessEntry[]> {
    const rows = await this.prisma.business.findMany({
      where: { ownerId, deletedAt: null },
      select: OWNER_BUSINESS_SELECT,
    });
    if (rows.length === 0) return [];

    const aggregates = await this.prisma.businessReview.groupBy({
      by: ['businessId'],
      where: { businessId: { in: rows.map((row) => row.id) } },
      _avg: { rating: true },
      _count: { _all: true },
    });
    const ratingsByBusinessId = new Map<string, RatingSummary>(
      aggregates.map((item) => [
        item.businessId,
        toRatingSummary(item._avg.rating, item._count._all),
      ]),
    );

    return rows.map((row) => toEntry(row, ratingsByBusinessId.get(row.id) ?? EMPTY_RATING));
  }

  async findSlugsStartingWith(prefix: string): Promise<string[]> {
    const rows = await this.prisma.business.findMany({
      where: { slug: { startsWith: prefix } },
      select: { slug: true },
    });
    return rows.map((row) => row.slug);
  }

  async findCategoryIdBySlug(slug: string): Promise<string | null> {
    const row = await this.prisma.category.findUnique({ where: { slug }, select: { id: true } });
    return row?.id ?? null;
  }

  async findLocalityIdBySlug(slug: string): Promise<string | null> {
    const row = await this.prisma.locality.findUnique({ where: { slug }, select: { id: true } });
    return row?.id ?? null;
  }

  async findDefaultLocalityId(): Promise<string | null> {
    const row = await this.prisma.locality.findFirst({
      orderBy: { createdAt: 'asc' },
      select: { id: true },
    });
    return row?.id ?? null;
  }

  async findApprovalStatusBySlug(slug: string): Promise<BusinessApprovalStatus | null> {
    const row = await this.prisma.business.findFirst({
      where: { slug, deletedAt: null },
      select: { approvalStatus: true },
    });
    return row?.approvalStatus ?? null;
  }

  // El negocio y sus canales se guardan juntos: o queda todo o no queda nada.
  async create(data: NewBusiness): Promise<OwnerBusinessEntry> {
    const row = await this.prisma.business.create({
      data: {
        ownerId: data.ownerId,
        localityId: data.localityId,
        categoryId: data.categoryId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        paymentMethods: data.paymentMethods,
        offersDelivery: data.offersDelivery,
        latitude: data.latitude,
        longitude: data.longitude,
        approvalStatus: 'pending',
        contactChannels: { create: data.channels },
      },
      select: OWNER_BUSINESS_SELECT,
    });
    return toEntry(row, EMPTY_RATING);
  }

  // Un campo undefined no se toca: Prisma lo ignora. Los canales se resuelven uno por uno, dentro de
  // la misma transacción que el resto de los datos.
  async update(slug: string, changes: BusinessChanges): Promise<OwnerBusinessEntry> {
    const row = await this.prisma.$transaction(async (tx) => {
      const { id } = await tx.business.update({
        where: { slug },
        data: {
          name: changes.name,
          categoryId: changes.categoryId,
          localityId: changes.localityId,
          description: changes.description,
          paymentMethods: changes.paymentMethods,
          offersDelivery: changes.offersDelivery,
          approvalStatus: changes.approvalStatus,
          rejectionReason: changes.rejectionReason,
          // Las dos coordenadas se escriben juntas o se borran juntas: el check de la base lo exige.
          ...(changes.location !== undefined && {
            latitude: changes.location?.latitude ?? null,
            longitude: changes.location?.longitude ?? null,
          }),
        },
        select: { id: true },
      });

      for (const type of CHANNEL_TYPES) {
        const channel = changes.channels?.[type];
        if (channel === undefined) continue;

        if (channel === null) {
          await tx.contactChannel.deleteMany({ where: { businessId: id, type } });
        } else {
          await tx.contactChannel.upsert({
            where: { businessId_type: { businessId: id, type } },
            create: { businessId: id, type, ...channel },
            update: channel,
          });
        }
      }

      return tx.business.findUniqueOrThrow({ where: { id }, select: OWNER_BUSINESS_SELECT });
    });

    const aggregate = await this.prisma.businessReview.aggregate({
      where: { businessId: row.id },
      _avg: { rating: true },
      _count: { _all: true },
    });
    const rating = toRatingSummary(aggregate._avg.rating, aggregate._count._all);
    return toEntry(row, rating);
  }

  async softDelete(slug: string, deletedAt: Date): Promise<boolean> {
    const result = await this.prisma.business.updateMany({
      where: { slug, deletedAt: null },
      data: { deletedAt },
    });
    return result.count > 0;
  }
}
