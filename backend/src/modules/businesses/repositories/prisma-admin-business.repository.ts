import type { PrismaClient } from '../../../generated/prisma/client.js';
import type { BusinessApprovalStatus } from '../../../shared/contract/constants.js';
import type {
  AdminBusinessEntry,
  AdminBusinessRepository,
} from '../../../shared/ports/admin-business.repository.js';

const ADMIN_BUSINESS_SELECT = {
  slug: true,
  name: true,
  description: true,
  photoKey: true,
  approvalStatus: true,
  rejectionReason: true,
  createdAt: true,
  category: { select: { slug: true, name: true } },
  locality: { select: { slug: true, name: true, province: true } },
  owner: { select: { email: true, name: true } },
} as const;

export class PrismaAdminBusinessRepository implements AdminBusinessRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByApprovalStatus(status: BusinessApprovalStatus): Promise<AdminBusinessEntry[]> {
    return this.prisma.business.findMany({
      where: { approvalStatus: status, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      select: ADMIN_BUSINESS_SELECT,
    });
  }

  async approve(slug: string): Promise<AdminBusinessEntry | null> {
    const existing = await this.prisma.business.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!existing) return null;

    return this.prisma.business.update({
      where: { id: existing.id },
      data: {
        approvalStatus: 'approved',
        rejectionReason: null,
      },
      select: ADMIN_BUSINESS_SELECT,
    });
  }

  async reject(slug: string, reason: string | null): Promise<AdminBusinessEntry | null> {
    const existing = await this.prisma.business.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true },
    });
    if (!existing) return null;

    return this.prisma.business.update({
      where: { id: existing.id },
      data: {
        approvalStatus: 'rejected',
        rejectionReason: reason,
      },
      select: ADMIN_BUSINESS_SELECT,
    });
  }
}
