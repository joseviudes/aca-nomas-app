import type { PrismaClient } from '../../../generated/prisma/client.js';
import type { Shift } from '../../opening-hours/domain/opening-hours.types.js';
import type {
  OwnerHoursEntry,
  OwnerHoursRepository,
} from '../../../shared/ports/owner-hours.repository.js';
import { fromDate, fromTime, OPENING_HOURS_SELECT, toOpeningHours } from './business-mappers.js';

export class PrismaOwnerHoursRepository implements OwnerHoursRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findHoursBySlug(slug: string): Promise<OwnerHoursEntry | null> {
    const row = await this.prisma.business.findFirst({
      where: { slug, deletedAt: null },
      select: OPENING_HOURS_SELECT,
    });
    return row ? { openingHours: toOpeningHours(row), timezone: row.locality.timezone } : null;
  }

  // Borrar los turnos viejos y crear los nuevos es una sola escritura anidada: Prisma la corre en una
  // transacción, así que no queda un negocio con medio horario si algo falla.
  async replaceShifts(slug: string, shifts: Shift[]): Promise<void> {
    await this.prisma.business.update({
      where: { slug },
      data: {
        openingHours: {
          deleteMany: {},
          create: shifts.map(({ dayOfWeek, opensAt, closesAt }) => ({
            dayOfWeek,
            opensAt: fromTime(opensAt),
            closesAt: fromTime(closesAt),
          })),
        },
      },
      select: { id: true },
    });
  }

  async setClosedTodayDate(slug: string, date: string | null): Promise<void> {
    await this.prisma.business.update({
      where: { slug },
      data: { closedTodayDate: date === null ? null : fromDate(date) },
      select: { id: true },
    });
  }

  async setPaused(slug: string, isPaused: boolean): Promise<void> {
    await this.prisma.business.update({
      where: { slug },
      data: { isPaused },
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
