import type { PrismaClient } from '../../../generated/prisma/client.js';
import { CHANNEL_TYPES } from '../../../shared/contract/constants.js';
import type {
  BusinessChanges,
  NewBusiness,
  OwnerBusinessEntry,
  OwnerBusinessRepository,
} from '../../../shared/ports/owner-business.repository.js';
import { CHANNELS_SELECT, toChannelEntries, toPaymentMethods } from './business-mappers.js';

// Todo lo que muestra el panel de un negocio. Lo comparten el listado, el alta y la edición.
const OWNER_BUSINESS_SELECT = {
  slug: true,
  name: true,
  description: true,
  photoKey: true,
  paymentMethods: true,
  offersDelivery: true,
  isPaused: true,
  latitude: true,
  longitude: true,
  category: { select: { slug: true, name: true } },
  contactChannels: CHANNELS_SELECT,
} as const;

interface OwnerBusinessRow {
  slug: string;
  name: string;
  description: string | null;
  photoKey: string | null;
  paymentMethods: unknown;
  offersDelivery: boolean;
  isPaused: boolean;
  latitude: number | null;
  longitude: number | null;
  category: { slug: string; name: string };
  contactChannels: Parameters<typeof toChannelEntries>[0];
}

function toEntry(row: OwnerBusinessRow): OwnerBusinessEntry {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    photoKey: row.photoKey,
    category: row.category,
    channels: toChannelEntries(row.contactChannels),
    paymentMethods: toPaymentMethods(row.paymentMethods),
    offersDelivery: row.offersDelivery,
    isPaused: row.isPaused,
    latitude: row.latitude,
    longitude: row.longitude,
  };
}

export class PrismaOwnerBusinessRepository implements OwnerBusinessRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByOwnerId(ownerId: string): Promise<OwnerBusinessEntry[]> {
    const rows = await this.prisma.business.findMany({
      where: { ownerId },
      select: OWNER_BUSINESS_SELECT,
    });
    return rows.map(toEntry);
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

  async findDefaultLocalityId(): Promise<string | null> {
    const row = await this.prisma.locality.findFirst({
      orderBy: { createdAt: 'asc' },
      select: { id: true },
    });
    return row?.id ?? null;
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
        contactChannels: { create: data.channels },
      },
      select: OWNER_BUSINESS_SELECT,
    });
    return toEntry(row);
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
          description: changes.description,
          paymentMethods: changes.paymentMethods,
          offersDelivery: changes.offersDelivery,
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
    return toEntry(row);
  }
}
