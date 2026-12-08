import type {
  OpeningHours,
  Shift,
} from '../../modules/opening-hours/domain/opening-hours.types.js';

// Lo que hace falta para armar el horario y el estado de un negocio del dueño: pausa, "hoy no abro" y
// turnos tal como están guardados, y la zona horaria de la localidad (D-12).
export interface OwnerHoursEntry {
  openingHours: OpeningHours;
  timezone: string;
}

// Horario, "hoy no abro" y pausa del dueño (US-21, US-23 y US-24). Quién es el dueño lo comprueba
// requireBusinessOwner antes (US-14): acá el negocio tiene que existir.
export interface OwnerHoursRepository {
  // null si ningún negocio tiene ese slug.
  findHoursBySlug(slug: string): Promise<OwnerHoursEntry | null>;
  // Reemplaza todos los turnos: los de antes se descartan. Con una lista vacía el negocio queda sin horario.
  replaceShifts(slug: string, shifts: Shift[]): Promise<void>;
  // Fecha local `AAAA-MM-DD` en que no abre, o null para quitar la marca.
  setClosedTodayDate(slug: string, date: string | null): Promise<void>;
  setPaused(slug: string, isPaused: boolean): Promise<void>;
  // Si el negocio estaba rechazado, vuelve a pendiente y limpia el motivo de rechazo.
  resubmitIfRejected(slug: string): Promise<boolean>;
}
