import { NotFoundError } from '../../../shared/errors/http-errors.js';
import type {
  OwnerHoursEntry,
  OwnerHoursRepository,
} from '../../../shared/ports/owner-hours.repository.js';
import type { OpeningHours, Shift } from '../../opening-hours/domain/opening-hours.types.js';
import type { WeeklySchedule } from '../../opening-hours/domain/weekly-schedule.js';
import type { OpeningHoursService } from '../../opening-hours/services/opening-hours.service.js';
import { toStatusResponse } from '../domain/status-response.js';
import type { OwnerBusinessStatus, UpdateOpeningHoursBody } from '../schemas/owner-hours.schema.js';

// Horario, "hoy no abro", pausa y estado del dueño (US-21, US-23, US-24 y US-25). Que el negocio sea
// del usuario lo comprueba requireBusinessOwner antes de llegar acá (US-14, D-64).
export class OwnerHoursService {
  constructor(
    private readonly repository: OwnerHoursRepository,
    private readonly openingHoursService: OpeningHoursService,
  ) {}

  async getSchedule(slug: string): Promise<WeeklySchedule> {
    const entry = await this.load(slug);
    return this.openingHoursService.weeklySchedule(entry.openingHours, entry.timezone);
  }

  // Reemplaza el horario entero (D-66). La superposición y el tope de turnos ya los validó Zod.
  async saveSchedule(slug: string, body: UpdateOpeningHoursBody): Promise<WeeklySchedule> {
    const entry = await this.load(slug);
    const shifts: Shift[] = body.days.flatMap(({ dayOfWeek, shifts }) =>
      shifts.map((shift) => ({ dayOfWeek: dayOfWeek as Shift['dayOfWeek'], ...shift })),
    );
    await this.repository.replaceShifts(slug, shifts);
    // Si el negocio había sido rechazado, al actualizar horarios vuelve a revisión.
    await this.repository.resubmitIfRejected(slug);

    // Se responde con lo recién guardado: weeklySchedule ordena los turnos de cada día.
    return this.openingHoursService.weeklySchedule(
      { ...entry.openingHours, shifts },
      entry.timezone,
    );
  }

  async getStatus(slug: string): Promise<OwnerBusinessStatus> {
    return this.toOwnerStatus(await this.load(slug));
  }

  // La fecha es la de hoy en la localidad, no la del navegador (D-66).
  async markClosedToday(slug: string): Promise<OwnerBusinessStatus> {
    const entry = await this.load(slug);
    const today = this.openingHoursService.localDate(entry.timezone);
    await this.repository.setClosedTodayDate(slug, today);
    return this.toOwnerStatus(withHours(entry, { closedTodayDate: today }));
  }

  // Siempre se limpia, haya o no marca de hoy: una marca de otro día no hace nada, y quitarla es inofensivo.
  async clearClosedToday(slug: string): Promise<void> {
    await this.load(slug);
    await this.repository.setClosedTodayDate(slug, null);
  }

  async pause(slug: string): Promise<OwnerBusinessStatus> {
    const entry = await this.load(slug);
    await this.repository.setPaused(slug, true);
    return this.toOwnerStatus(withHours(entry, { isPaused: true }));
  }

  async resume(slug: string): Promise<void> {
    await this.load(slug);
    await this.repository.setPaused(slug, false);
  }

  private async load(slug: string): Promise<OwnerHoursEntry> {
    const entry = await this.repository.findHoursBySlug(slug);
    // requireBusinessOwner ya comprobó que existe: es por si lo borran entre medio.
    if (!entry) throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    return entry;
  }

  private toOwnerStatus({ openingHours, timezone }: OwnerHoursEntry): OwnerBusinessStatus {
    const status = this.openingHoursService.currentStatus(openingHours, timezone);
    return {
      ...toStatusResponse(status),
      reason: this.openingHoursService.statusReason(openingHours, status),
      isPaused: openingHours.isPaused,
      // La marca de un día anterior no cuenta: "hoy no abro" vence sola al cambiar la fecha local.
      closedToday: openingHours.closedTodayDate === this.openingHoursService.localDate(timezone),
    };
  }
}

function withHours(entry: OwnerHoursEntry, changes: Partial<OpeningHours>): OwnerHoursEntry {
  return { ...entry, openingHours: { ...entry.openingHours, ...changes } };
}
