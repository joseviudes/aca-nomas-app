import type { Prisma, PrismaClient } from '../../../generated/prisma/client.js';
import { toRatingSummary, type RatingSummary } from '../../../shared/domain/rating.js';
import type {
  BusinessDetailEntry,
  BusinessListEntry,
  BusinessListFilters,
  BusinessRepository,
} from '../../../shared/ports/business.repository.js';
import {
  CHANNELS_SELECT,
  OPENING_HOURS_SELECT,
  toChannelEntries,
  toOpeningHours,
  toPaymentMethods,
  type OpeningHoursRow,
} from './business-mappers.js';

// Lo que lee el listado de cada negocio.
const LIST_SELECT = {
  id: true,
  slug: true,
  name: true,
  photoKey: true,
  latitude: true,
  longitude: true,
  offersDelivery: true,
  category: { select: { slug: true, name: true } },
  ...OPENING_HOURS_SELECT,
  locality: { select: { slug: true, name: true, province: true, timezone: true } },
} as const;

interface ListRow extends OpeningHoursRow {
  id: string;
  slug: string;
  name: string;
  photoKey: string | null;
  latitude: number | null;
  longitude: number | null;
  offersDelivery: boolean;
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string; timezone: string };
}

const EMPTY_RATING: RatingSummary = { ratingAverage: null, ratingCount: 0 };

function toListEntry(row: ListRow, rating: RatingSummary): BusinessListEntry {
  return {
    slug: row.slug,
    name: row.name,
    photoKey: row.photoKey,
    latitude: row.latitude,
    longitude: row.longitude,
    offersDelivery: row.offersDelivery,
    ratingAverage: rating.ratingAverage,
    ratingCount: rating.ratingCount,
    category: row.category,
    locality: {
      slug: row.locality.slug,
      name: row.locality.name,
      province: row.locality.province,
    },
    timezone: row.locality.timezone,
    openingHours: toOpeningHours(row),
  };
}

export class PrismaBusinessRepository implements BusinessRepository {
  constructor(private readonly prisma: PrismaClient) {}

  // US-02: ids de los negocios que tienen el texto en el nombre, en la descripción o en el nombre
  // del rubro, sin importar mayúsculas ni tildes (D-55). Prisma no tiene unaccent, por eso va en
  // SQL. strpos busca el texto tal cual: con ILIKE, un q con % o _ funcionaría como comodín.
  // unaccent no es inmutable, así que no usa índices: alcanza para los negocios de una localidad.
  private async findIdsMatching(text: string): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT b.id FROM businesses b
      JOIN categories c ON c.id = b.category_id
      WHERE b.deleted_at IS NULL
        AND (
          strpos(lower(unaccent(b.name)), lower(unaccent(${text}::text))) > 0
          OR strpos(lower(unaccent(coalesce(b.description, ''))), lower(unaccent(${text}::text))) > 0
          OR strpos(lower(unaccent(c.name)), lower(unaccent(${text}::text))) > 0
        )`;
    return rows.map((row) => row.id);
  }

  // Cada filtro suma una condición y el negocio tiene que cumplirlas todas.
  // Solo los negocios aprobados y activos son visibles en el directorio público.
  private async toWhere(filters: BusinessListFilters): Promise<Prisma.BusinessWhereInput> {
    const conditions: Prisma.BusinessWhereInput[] = [
      { approvalStatus: 'approved', deletedAt: null },
    ];
    if (filters.category) conditions.push({ category: { slug: filters.category } });
    if (filters.locality) conditions.push({ locality: { slug: filters.locality } });
    if (filters.q !== undefined) {
      conditions.push({ id: { in: await this.findIdsMatching(filters.q) } });
    }
    return { AND: conditions };
  }

  // Sin paginar y sin orden: el servicio tiene que calcular el estado y la distancia de cada negocio
  // antes de ordenar y elegir la página (D-59, D-61). Alcanza para los negocios de una localidad (D-22).
  async findAll(filters: BusinessListFilters): Promise<BusinessListEntry[]> {
    const rows = await this.prisma.business.findMany({
      where: await this.toWhere(filters),
      select: LIST_SELECT,
    });
    if (rows.length === 0) return [];

    // Una sola agregación para todos los negocios listados, evitando N+1.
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

    return rows.map((row) => toListEntry(row, ratingsByBusinessId.get(row.id) ?? EMPTY_RATING));
  }

  async findBySlug(slug: string): Promise<BusinessDetailEntry | null> {
    const row = await this.prisma.business.findFirst({
      where: { slug, approvalStatus: 'approved', deletedAt: null },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        photoKey: true,
        latitude: true,
        longitude: true,
        paymentMethods: true,
        offersDelivery: true,
        category: { select: { slug: true, name: true } },
        contactChannels: CHANNELS_SELECT,
        ...OPENING_HOURS_SELECT,
        locality: { select: { slug: true, name: true, province: true, timezone: true } },
      },
    });
    if (!row) return null;

    const aggregate = await this.prisma.businessReview.aggregate({
      where: { businessId: row.id },
      _avg: { rating: true },
      _count: { _all: true },
    });
    const rating = toRatingSummary(aggregate._avg.rating, aggregate._count._all);

    return {
      slug: row.slug,
      name: row.name,
      description: row.description,
      photoKey: row.photoKey,
      latitude: row.latitude,
      longitude: row.longitude,
      category: row.category,
      locality: {
        slug: row.locality.slug,
        name: row.locality.name,
        province: row.locality.province,
      },
      timezone: row.locality.timezone,
      openingHours: toOpeningHours(row),
      channels: toChannelEntries(row.contactChannels),
      paymentMethods: toPaymentMethods(row.paymentMethods),
      offersDelivery: row.offersDelivery,
      ratingAverage: rating.ratingAverage,
      ratingCount: rating.ratingCount,
    };
  }

  async findOwnerIdBySlug(slug: string): Promise<string | null> {
    const row = await this.prisma.business.findFirst({
      where: { slug, deletedAt: null },
      select: { ownerId: true },
    });
    return row?.ownerId ?? null;
  }
}
