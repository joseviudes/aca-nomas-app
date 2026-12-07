import { NotFoundError } from '../../../shared/errors/http-errors.js';
import { toOffset, toPage, type PaginationQuery } from '../../../shared/pagination/pagination.js';
import type {
  FavoriteBusinessEntry,
  FavoriteRepository,
} from '../../../shared/ports/favorite.repository.js';
import type { StorageService } from '../../../shared/ports/storage.service.js';
import { toStatusResponse } from '../../businesses/domain/status-response.js';
import type { OpeningHoursService } from '../../opening-hours/services/opening-hours.service.js';
import type {
  FavoriteItem,
  FavoriteListResponse,
  FavoriteMutationResponse,
} from '../schemas/favorite.schema.js';

export class FavoriteService {
  constructor(
    private readonly favorites: FavoriteRepository,
    private readonly openingHoursService: OpeningHoursService,
    private readonly storage: StorageService,
  ) {}

  async list(userId: string, query: PaginationQuery): Promise<FavoriteListResponse> {
    const page = await this.favorites.findPageByUserId(userId, {
      skip: toOffset(query),
      take: query.limit,
    });
    const items = page.items.map((entry) => this.toItem(entry));
    return toPage(items, page.total, query);
  }

  async add(userId: string, businessSlug: string): Promise<FavoriteMutationResponse> {
    const businessId = await this.favorites.findBusinessIdBySlug(businessSlug);
    if (!businessId) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }

    const saved = await this.favorites.upsert(userId, businessId, businessSlug);
    return {
      businessSlug: saved.businessSlug,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async remove(userId: string, businessSlug: string): Promise<void> {
    const businessId = await this.favorites.findBusinessIdBySlug(businessSlug);
    if (!businessId) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }

    await this.favorites.remove(userId, businessId);
  }

  private toItem(entry: FavoriteBusinessEntry): FavoriteItem {
    const status = this.openingHoursService.currentStatus(entry.openingHours, entry.timezone);
    return {
      slug: entry.slug,
      name: entry.name,
      category: entry.category,
      locality: entry.locality,
      photoUrl: entry.photoKey === null ? null : this.storage.getUrl(entry.photoKey),
      status: toStatusResponse(status),
      offersDelivery: entry.offersDelivery,
      ratingAverage: entry.ratingAverage,
      ratingCount: entry.ratingCount,
      savedAt: entry.savedAt.toISOString(),
    };
  }
}
