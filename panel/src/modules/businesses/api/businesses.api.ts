import { ApiError } from '../../../shared/api/api-error';
import { MAX_PAGE_SIZE } from '../../../shared/api/contract/api-constants.generated';
import { http } from '../../../shared/api/http-client';
import {
  categoryListResponseSchema,
  ownerBusinessProfileSchema,
  type BusinessProfilePayload,
  type Category,
  type OwnerBusinessProfile,
} from '../schemas/business-profile.schema';
import { OWNER_BUSINESS_FIXTURE } from './businesses.fixtures';

// Endpoint real ya disponible en backend/openapi.json (US-03).
export async function listCategories(): Promise<Category[]> {
  const response = await http.get(`/categories?page=1&limit=${MAX_PAGE_SIZE}`, {
    schema: categoryListResponseSchema,
  });
  return response.data;
}

export interface BusinessProfileAdapter {
  getMyBusiness: () => Promise<OwnerBusinessProfile | null>;
  createBusiness: (payload: BusinessProfilePayload) => Promise<OwnerBusinessProfile>;
  updateBusiness: (slug: string, payload: BusinessProfilePayload) => Promise<OwnerBusinessProfile>;
  listCategories: () => Promise<Category[]>;
}

function slugifyBusinessName(name: string): string {
  const normalized = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'mi-negocio';
}

// Adaptador en memoria para Fase A (D-40): valida con el mismo esquema Zod que usará la API real.
export function createFixtureBusinessProfileAdapter(
  initialProfile: OwnerBusinessProfile | null = OWNER_BUSINESS_FIXTURE,
  fetchCategories: () => Promise<Category[]> = listCategories,
): BusinessProfileAdapter {
  let currentProfile = initialProfile ? ownerBusinessProfileSchema.parse(initialProfile) : null;

  return {
    async getMyBusiness() {
      return currentProfile ? ownerBusinessProfileSchema.parse(currentProfile) : null;
    },
    async createBusiness(payload) {
      const created = ownerBusinessProfileSchema.parse({
        ...payload,
        slug: slugifyBusinessName(payload.name),
      });
      currentProfile = created;
      return created;
    },
    async updateBusiness(slug, payload) {
      if (!currentProfile || currentProfile.slug !== slug) {
        throw new ApiError(404, 'BUSINESS_NOT_FOUND', 'No se encontró el negocio');
      }
      const updated = ownerBusinessProfileSchema.parse({
        ...payload,
        slug,
      });
      currentProfile = updated;
      return updated;
    },
    listCategories: fetchCategories,
  };
}

// En Fase B se reemplaza esta única línea por el adaptador HTTP contra los endpoints de ficha.
export const defaultBusinessProfileAdapter: BusinessProfileAdapter =
  createFixtureBusinessProfileAdapter(OWNER_BUSINESS_FIXTURE);
