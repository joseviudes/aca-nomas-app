import type { PrismaClient } from '../../../generated/prisma/client.js';
import type { OwnerPhotoRepository } from '../../../shared/ports/owner-photo.repository.js';

export class PrismaOwnerPhotoRepository implements OwnerPhotoRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findPhotoKey(slug: string): Promise<string | null> {
    const row = await this.prisma.business.findFirst({
      where: { slug, deletedAt: null },
      select: { photoKey: true },
    });
    return row?.photoKey ?? null;
  }

  async setPhotoKey(slug: string, photoKey: string | null): Promise<void> {
    await this.prisma.business.update({
      where: { slug },
      data: { photoKey },
      select: { id: true },
    });
  }

  async resubmitIfRejected(slug: string): Promise<boolean> {
    const result = await this.prisma.business.updateMany({
      where: { slug, deletedAt: null, approvalStatus: 'rejected' },
      data: { approvalStatus: 'pending', rejectionReason: null },
    });
    return result.count > 0;
  }
}
