import type { PrismaClient } from '../../../generated/prisma/client.js';
import { toOffset, type PaginationQuery } from '../../../shared/pagination/pagination.js';
import type {
  LocalityPage,
  LocalityRepository,
} from '../../../shared/ports/locality.repository.js';

export class PrismaLocalityRepository implements LocalityRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findPage(pagination: PaginationQuery): Promise<LocalityPage> {
    // En una transacción, para que el total y la página se lean de la misma foto de la base.
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.locality.findMany({
        select: {
          slug: true,
          name: true,
          province: true,
          latitude: true,
          longitude: true,
          _count: {
            select: {
              businesses: {
                where: { isPaused: false, approvalStatus: 'approved', deletedAt: null },
              },
            },
          },
        },
        // El nombre es único, así que el orden es estable entre páginas.
        orderBy: [{ province: 'asc' }, { name: 'asc' }],
        skip: toOffset(pagination),
        take: pagination.limit,
      }),
      this.prisma.locality.count(),
    ]);

    const items = rows.map(({ _count, ...row }) => ({
      ...row,
      businessCount: _count.businesses,
    }));

    return { items, total };
  }
}
