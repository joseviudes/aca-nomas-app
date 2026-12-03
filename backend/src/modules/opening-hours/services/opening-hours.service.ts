import { assertValidTimezone } from '../domain/invalid-timezone.error.js';
import { isOpenNow } from '../domain/is-open-now.js';
import { localDate } from '../domain/local-date.js';
import type { BusinessStatus, OpeningHours } from '../domain/opening-hours.types.js';
import { statusReason } from '../domain/status-reason.js';
import { weeklySchedule, type WeeklySchedule } from '../domain/weekly-schedule.js';
import type { StatusReason } from '../../../shared/contract/constants.js';

// Puerta de entrada de otros módulos al cálculo de "abierto ahora": lo usan por este servicio,
// no por el dominio. isOpenNow no lee el reloj (RN-10); acá se le pasa la hora actual.
export class OpeningHoursService {
  // El reloj se inyecta para que las pruebas fijen el momento.
  constructor(private readonly now: () => Date = () => new Date()) {}

  currentStatus(hours: OpeningHours, timezone: string): BusinessStatus {
    assertValidTimezone(timezone);
    return isOpenNow(hours, this.now(), timezone);
  }

  // El horario de los 7 días en hora local, con el día de hoy de la localidad (US-09).
  weeklySchedule(hours: OpeningHours, timezone: string): WeeklySchedule {
    assertValidTimezone(timezone);
    return weeklySchedule(hours.shifts, this.now(), timezone);
  }

  // Fecha de hoy en la localidad (`AAAA-MM-DD`), para guardar y comparar "hoy no abro" (US-23).
  localDate(timezone: string): string {
    assertValidTimezone(timezone);
    return localDate(this.now(), timezone);
  }

  // Por qué figura así el negocio (US-25).
  statusReason(hours: OpeningHours, status: BusinessStatus): StatusReason {
    return statusReason(hours, status);
  }
}
