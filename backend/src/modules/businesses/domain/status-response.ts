import type { BusinessStatus as OpeningHoursStatus } from '../../opening-hours/domain/opening-hours.types.js';
import type { BusinessStatus } from '../schemas/business.schema.js';

// isOpenNow devuelve momentos como Date; la API los manda en ISO 8601 UTC (D-11).
export function toStatusResponse(status: OpeningHoursStatus): BusinessStatus {
  return {
    state: status.state,
    closesAt: status.closesAt?.toISOString() ?? null,
    nextOpeningAt: status.nextOpeningAt?.toISOString() ?? null,
  };
}
