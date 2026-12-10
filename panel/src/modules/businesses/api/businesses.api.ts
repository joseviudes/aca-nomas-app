import { MAX_PAGE_SIZE } from '../../../shared/api/contract/api-constants.generated';
import { http } from '../../../shared/api/http-client';
import {
  categoryListResponseSchema,
  localityListResponseSchema,
  ownerBusinessListResponseSchema,
  ownerBusinessSchema,
  type Category,
  type CreateBusinessBody,
  type LocalityOption,
  type OwnerBusiness,
  type UpdateBusinessBody,
} from '../schemas/business-profile.schema';

export async function listCategories(): Promise<Category[]> {
  const response = await http.get(`/categories?page=1&limit=${MAX_PAGE_SIZE}`, {
    schema: categoryListResponseSchema,
  });
  return response.data;
}

export async function listLocalities(): Promise<LocalityOption[]> {
  const response = await http.get(`/localities?page=1&limit=${MAX_PAGE_SIZE}`, {
    schema: localityListResponseSchema,
  });
  return response.data;
}

export async function getMyBusiness(): Promise<OwnerBusiness | null> {
  const response = await http.get('/me/businesses', {
    schema: ownerBusinessListResponseSchema,
  });
  return response.data[0] ?? null;
}

export function createBusiness(body: CreateBusinessBody): Promise<OwnerBusiness> {
  return http.post('/businesses', body, {
    schema: ownerBusinessSchema,
  });
}

export function updateBusiness(slug: string, body: UpdateBusinessBody): Promise<OwnerBusiness> {
  return http.patch(`/businesses/${encodeURIComponent(slug)}`, body, {
    schema: ownerBusinessSchema,
  });
}

export async function deleteBusiness(slug: string): Promise<void> {
  await http.delete(`/businesses/${encodeURIComponent(slug)}`);
}

export interface BusinessProfileAdapter {
  getMyBusiness: () => Promise<OwnerBusiness | null>;
  createBusiness: (body: CreateBusinessBody) => Promise<OwnerBusiness>;
  updateBusiness: (slug: string, body: UpdateBusinessBody) => Promise<OwnerBusiness>;
  deleteBusiness: (slug: string) => Promise<void>;
  listCategories: () => Promise<Category[]>;
  listLocalities: () => Promise<LocalityOption[]>;
}

export const defaultBusinessProfileAdapter: BusinessProfileAdapter = {
  getMyBusiness,
  createBusiness,
  updateBusiness,
  deleteBusiness,
  listCategories,
  listLocalities,
};
