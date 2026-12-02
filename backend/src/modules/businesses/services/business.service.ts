import type { BusinessStatus as OpeningHoursStatus } from '../../opening-hours/domain/opening-hours.types.js';
import type { OpeningHoursService } from '../../opening-hours/services/opening-hours.service.js';
import { ForbiddenError, NotFoundError } from '../../../shared/errors/http-errors.js';
import { toOffset, toPage } from '../../../shared/pagination/pagination.js';
import type { BusinessOwnership } from '../../../shared/ports/business-ownership.js';
import type {
  BusinessListEntry,
  BusinessRepository,
} from '../../../shared/ports/business.repository.js';
import { openFirstThenDistance } from '../domain/business-sorting.js';
import { formatDistance, haversineMeters, type Coordinates } from '../domain/distance.js';
import type {
  BusinessDetail,
  BusinessListItem,
  BusinessListQuery,
  BusinessListResponse,
  BusinessStatus,
} from '../schemas/business.schema.js';

// isOpenNow devuelve momentos como Date; la API los manda en ISO 8601 UTC (D-11).
function toStatusResponse(status: OpeningHoursStatus): BusinessStatus {
  return {
    state: status.state,
    closesAt: status.closesAt?.toISOString() ?? null,
    nextOpeningAt: status.nextOpeningAt?.toISOString() ?? null,
  };
}

export class BusinessService implements BusinessOwnership {
  constructor(
    private readonly businessRepository: BusinessRepository,
    private readonly openingHoursService: OpeningHoursService,
  ) {}

  // US-05 y US-06 (D-61): el estado y la distancia no se guardan (D-22), y el orden depende de los
  // dos, así que no se puede paginar en la base. Se piden todos los negocios que cumplen q y
  // category, se calcula el estado y la distancia de cada uno, se filtra si pidió openNow (D-59),
  // se ordena (abiertos primero y, dentro de cada grupo, por cercanía) y recién ahí se pagina. Así
  // las páginas son consecutivas del mismo orden, sin huecos ni repetidos, y la lista dice lo
  // mismo que cada tarjeta (RN-01).
  async list(query: BusinessListQuery): Promise<BusinessListResponse> {
    const { q, category, lat, lng } = query;
    const entries = await this.businessRepository.findAll({ q, category });
    const visitor = lat !== undefined && lng !== undefined ? { lat, lng } : null;

    const items = entries
      .map((entry) => this.toListItem(entry, visitor))
      .filter((item) => !query.openNow || item.status.state === 'open')
      .sort(openFirstThenDistance);

    const offset = toOffset(query);
    return toPage(items.slice(offset, offset + query.limit), items.length, query);
  }

  async getBySlug(slug: string): Promise<BusinessDetail> {
    const entry = await this.businessRepository.findBySlug(slug);
    if (!entry) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }
    return {
      slug: entry.slug,
      name: entry.name,
      description: entry.description,
      category: entry.category,
      // Como en el listado: hasta US-19 no hay adaptador que convierta photoKey en una URL (D-14).
      photoUrl: null,
      status: toStatusResponse(
        this.openingHoursService.currentStatus(entry.openingHours, entry.timezone),
      ),
      schedule: this.openingHoursService.weeklySchedule(entry.openingHours, entry.timezone),
      // RN-06: un canal oculto no sale de la API pública. Se filtra acá, en el único lugar que arma
      // la ficha, y no se manda el interruptor: lo que llega es visible por definición.
      channels: entry.channels
        .filter((channel) => channel.isPublic)
        .map(({ type, value }) => ({ type, value })),
      paymentMethods: entry.paymentMethods,
      offersDelivery: entry.offersDelivery,
    };
  }

  // US-14: los endpoints del panel que tocan un negocio piden que sea del usuario de la sesión.
  async assertOwner(slug: string, userId: string): Promise<void> {
    const ownerId = await this.businessRepository.findOwnerIdBySlug(slug);
    if (ownerId === null) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }
    if (ownerId !== userId) {
      throw new ForbiddenError('El negocio es de otro dueño');
    }
  }

  private toListItem(entry: BusinessListEntry, visitor: Coordinates | null): BusinessListItem {
    const status = this.openingHoursService.currentStatus(entry.openingHours, entry.timezone);
    // Sin la ubicación del visitante, o sin las coordenadas del negocio, no hay distancia.
    const distanceMeters =
      visitor && entry.latitude !== null && entry.longitude !== null
        ? haversineMeters(visitor, { lat: entry.latitude, lng: entry.longitude })
        : null;
    return {
      slug: entry.slug,
      name: entry.name,
      category: entry.category,
      // Hasta US-19 no hay adaptador de almacenamiento que convierta photoKey en una URL (D-14).
      photoUrl: null,
      status: toStatusResponse(status),
      distanceMeters,
      distanceFormatted: distanceMeters === null ? null : formatDistance(distanceMeters),
    };
  }
}
