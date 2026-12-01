import type { BusinessStatus as OpeningHoursStatus } from '../../opening-hours/domain/opening-hours.types.js';
import type { OpeningHoursService } from '../../opening-hours/services/opening-hours.service.js';
import { NotFoundError } from '../../../shared/errors/http-errors.js';
import { toOffset, toPage } from '../../../shared/pagination/pagination.js';
import type {
  BusinessListEntry,
  BusinessListFilters,
  BusinessRepository,
} from '../../../shared/ports/business.repository.js';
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

export class BusinessService {
  constructor(
    private readonly businessRepository: BusinessRepository,
    private readonly openingHoursService: OpeningHoursService,
  ) {}

  async list(query: BusinessListQuery): Promise<BusinessListResponse> {
    const { q, category } = query;
    if (query.openNow) return this.listOpenNow(query, { q, category });

    const { items, total } = await this.businessRepository.findPage({
      page: query.page,
      limit: query.limit,
      q,
      category,
    });
    return toPage(
      items.map((entry) => this.toListItem(entry)),
      total,
      query,
    );
  }

  // US-04 (D-59): el estado no se guarda (D-22), así que no se puede paginar en la base. Se piden
  // todos los negocios que cumplen q y category, se calcula el estado de cada uno y se pagina lo que
  // queda abierto. Así el total y las páginas cuentan solo los abiertos, y la lista dice lo mismo
  // que cada tarjeta (RN-01).
  private async listOpenNow(
    query: BusinessListQuery,
    filters: BusinessListFilters,
  ): Promise<BusinessListResponse> {
    const entries = await this.businessRepository.findAll(filters);
    const open = entries
      .map((entry) => this.toListItem(entry))
      .filter((item) => item.status.state === 'open');
    const offset = toOffset(query);
    return toPage(open.slice(offset, offset + query.limit), open.length, query);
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
    };
  }

  private toListItem(entry: BusinessListEntry): BusinessListItem {
    const status = this.openingHoursService.currentStatus(entry.openingHours, entry.timezone);
    return {
      slug: entry.slug,
      name: entry.name,
      category: entry.category,
      // Hasta US-19 no hay adaptador de almacenamiento que convierta photoKey en una URL (D-14).
      photoUrl: null,
      status: toStatusResponse(status),
      // US-06 calcula la distancia; hasta entonces, el contrato ya la declara y viene en null.
      distanceMeters: null,
      distanceFormatted: null,
    };
  }
}
