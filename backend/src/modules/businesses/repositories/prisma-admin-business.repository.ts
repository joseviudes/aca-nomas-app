import type { PrismaClient } from '../../../generated/prisma/client.js';
import type { BusinessApprovalStatus } from '../../../shared/contract/constants.js';
import type {
  AdminBusinessEntry,
  AdminBusinessRejectionResult,
  AdminBusinessRepository,
} from '../../../shared/ports/admin-business.repository.js';
import { CHANNELS_SELECT, toChannelEntries, toPaymentMethods } from './business-mappers.js';

const ADMIN_BUSINESS_SELECT = {
  slug: true,
  name: true,
  description: true,
  photoKey: true,
  approvalStatus: true,
  rejectionReason: true,
  createdAt: true,
  latitude: true,
  longitude: true,
  offersDelivery: true,
  paymentMethods: true,
  contactChannels: CHANNELS_SELECT,
  category: { select: { slug: true, name: true } },
  locality: { select: { slug: true, name: true, province: true } },
  owner: { select: { email: true, name: true } },
} as const;

interface AdminBusinessRow {
  slug: string;
  name: string;
  description: string | null;
  photoKey: string | null;
  approvalStatus: BusinessApprovalStatus;
  rejectionReason: string | null;
  createdAt: Date;
  latitude: number | null;
  longitude: number | null;
  offersDelivery: boolean;
  paymentMethods: unknown;
  contactChannels: Parameters<typeof toChannelEntries>[0];
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string };
  owner: { email: string; name: string | null };
}

function toAdminEntry(row: AdminBusinessRow): AdminBusinessEntry {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    photoKey: row.photoKey,
    approvalStatus: row.approvalStatus,
    rejectionReason: row.rejectionReason,
    createdAt: row.createdAt,
    lat: row.latitude,
    lng: row.longitude,
    offersDelivery: row.offersDelivery,
    paymentMethods: toPaymentMethods(row.paymentMethods),
    // Incluye todos los canales, incluso los ocultos, para que el administrador pueda verificarlos.
    contactChannels: toChannelEntries(row.contactChannels),
    category: row.category,
    locality: row.locality,
    owner: row.owner,
  };
}

export class PrismaAdminBusinessRepository implements AdminBusinessRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByApprovalStatus(status: BusinessApprovalStatus): Promise<AdminBusinessEntry[]> {
    const rows = await this.prisma.business.findMany({
      where: { approvalStatus: status, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      select: ADMIN_BUSINESS_SELECT,
    });
    return rows.map(toAdminEntry);
  }

  async approve(slug: string): Promise<AdminBusinessEntry | null> {
    const existing = await this.prisma.business.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!existing) return null;

    const updated = await this.prisma.business.update({
      where: { id: existing.id },
      data: {
        approvalStatus: 'approved',
        rejectionReason: null,
      },
      select: ADMIN_BUSINESS_SELECT,
    });
    return toAdminEntry(updated);
  }

  async reject(slug: string, reason: string | null): Promise<AdminBusinessRejectionResult | null> {
    const existing = await this.prisma.business.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true, approvalStatus: true },
    });
    if (!existing) return null;

    const updated = await this.prisma.business.update({
      where: { id: existing.id },
      data: {
        approvalStatus: 'rejected',
        rejectionReason: reason,
      },
      select: ADMIN_BUSINESS_SELECT,
    });
    return {
      previousStatus: existing.approvalStatus,
      entry: toAdminEntry(updated),
    };
  }
}
