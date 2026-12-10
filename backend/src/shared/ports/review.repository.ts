export interface ReviewBusinessRef {
  id: string;
  ownerId: string;
}

export interface ReviewEntry {
  id: string;
  rating: number;
  comment: string | null;
  authorName: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewPage {
  items: ReviewEntry[];
  total: number;
  ratingAverage: number | null;
  ratingCount: number;
}

export interface UpsertReviewInput {
  businessId: string;
  userId: string;
  rating: number;
  comment: string | null;
}

// Contrato de acceso a las reseñas de negocios. Lo implementa PrismaReviewRepository (D-06).
export interface ReviewRepository {
  findBusinessBySlug(slug: string): Promise<ReviewBusinessRef | null>;
  findByBusinessAndUser(businessId: string, userId: string): Promise<ReviewEntry | null>;
  findPageByBusinessId(
    businessId: string,
    pagination: { skip: number; take: number },
  ): Promise<ReviewPage>;
  upsert(input: UpsertReviewInput): Promise<ReviewEntry>;
  remove(businessId: string, userId: string): Promise<void>;
}
