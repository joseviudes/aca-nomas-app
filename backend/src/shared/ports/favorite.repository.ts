import type { OpeningHours } from '../../modules/opening-hours/domain/opening-hours.types.js';

export interface FavoriteBusinessEntry {
  slug: string;
  name: string;
  photoKey: string | null;
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string };
  openingHours: OpeningHours;
  timezone: string;
  offersDelivery: boolean;
  ratingAverage: number | null;
  ratingCount: number;
  savedAt: Date;
}

export interface FavoritePage {
  items: FavoriteBusinessEntry[];
  total: number;
}

export interface FavoriteRecord {
  businessSlug: string;
  createdAt: Date;
}

// Contrato de acceso a los favoritos de cada usuario. Lo implementa PrismaFavoriteRepository (D-06).
export interface FavoriteRepository {
  findPageByUserId(
    userId: string,
    pagination: { skip: number; take: number },
  ): Promise<FavoritePage>;
  findBusinessIdBySlug(slug: string): Promise<string | null>;
  upsert(userId: string, businessId: string, businessSlug: string): Promise<FavoriteRecord>;
  remove(userId: string, businessId: string): Promise<void>;
}
