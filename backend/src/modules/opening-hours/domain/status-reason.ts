import type { StatusReason } from '../../../shared/contract/constants.js';
import type { BusinessStatus, OpeningHours } from './opening-hours.types.js';

// Por qué figura así el negocio (US-25). Es un código estable: los textos los escribe el panel.
// Pausa y "hoy no abro" ya vienen resueltos en el estado (RN-01); lo único que el estado no dice es
// por qué está cerrado: si fuera de sus turnos o porque no tiene ninguno cargado.
export function statusReason(hours: OpeningHours, status: BusinessStatus): StatusReason {
  switch (status.state) {
    case 'paused':
      return 'paused';
    case 'closed_today':
      return 'closed_today';
    case 'open':
      return 'within_hours';
    case 'closed':
      return hours.shifts.length === 0 ? 'no_hours' : 'outside_hours';
  }
}
