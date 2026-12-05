import type { Prisma, PrismaClient } from '../../../generated/prisma/client.js';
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
  slug: true,
  name: true,
  photoKey: true,
  latitude: true,
  longitude: true,
  category: { select: { slug: true, name: true } },
  ...OPENING_HOURS_SELECT,
  locality: { select: { slug: true, name: true, province: true, timezone: true } },
} as const;

interface ListRow extends OpeningHoursRow {
  slug: string;
  name: string;
  photoKey: string | null;
  latitude: number | null;
  longitude: number | null;
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string; timezone: string };
}

function toListEntry(row: ListRow): BusinessListEntry {
  return {
    slug: row.slug,
    name: row.name,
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
  };
}

export class PrismaBusinessRepository implements BusinessRepository {
  constructor(private readonly prisma: PrismaClient) {}

  // US-02: ids de los negocios que tienen el texto en el nombre o en la descripción, sin importar
  // mayúsculas ni tildes (D-55). Prisma no tiene unaccent, por eso va en SQL. strpos busca el texto
  // tal cual: con ILIKE, un q con % o _ funcionaría como comodín. unaccent no es inmutable, así que
  // no usa índices: alcanza para los negocios de una localidad.
  private async findIdsMatching(text: string): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM businesses
      WHERE strpos(lower(unaccent(name)), lower(unaccent(${text}::text))) > 0
         OR strpos(lower(unaccent(coalesce(description, ''))), lower(unaccent(${text}::text))) > 0`;
    return rows.map((row) => row.id);
  }

  // Cada filtro suma una condición y el negocio tiene que cumplirlas todas.
  private async toWhere(filters: BusinessListFilters): Promise<Prisma.BusinessWhereInput> {
    const conditions: Prisma.BusinessWhereInput[] = [];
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
    return rows.map(toListEntry);
  }

  async findBySlug(slug: string): Promise<BusinessDetailEntry | null> {
    const row = await this.prisma.business.findUnique({
      where: { slug },
      select: {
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
    };
  }

  async findOwnerIdBySlug(slug: string): Promise<string | null> {
    const row = await this.prisma.business.findUnique({
      where: { slug },
      select: { ownerId: true },
    });
    return row?.ownerId ?? null;
  }
}
