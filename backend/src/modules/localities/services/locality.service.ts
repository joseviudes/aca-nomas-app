import { toPage } from '../../../shared/pagination/pagination.js';
import type { LocalityRepository } from '../../../shared/ports/locality.repository.js';
import type { LocalityListQuery, LocalityListResponse } from '../schemas/locality.schema.js';

export class LocalityService {
  constructor(private readonly localityRepository: LocalityRepository) {}

  async list(query: LocalityListQuery): Promise<LocalityListResponse> {
    const { items, total } = await this.localityRepository.findPage(query);
    return toPage(
      items.map((entry) => ({
        slug: entry.slug,
        name: entry.name,
        province: entry.province,
        lat: entry.latitude,
        lng: entry.longitude,
        businessCount: entry.businessCount,
      })),
      total,
      query,
    );
  }
}
