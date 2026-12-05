import { http } from '../../../shared/api/http-client';
import {
  ownerBusinessListResponseSchema,
  ownerBusinessStatusSchema,
  type OwnerBusinessStatus,
  type OwnerBusinessSummary,
  type OwnerStatusSnapshot,
} from '../schemas/business-status.schema';

export interface BusinessStatusAdapter {
  loadOwnerStatus(): Promise<OwnerStatusSnapshot | null>;
  markClosedToday(slug: string): Promise<OwnerBusinessStatus>;
  undoClosedToday(slug: string): Promise<OwnerBusinessStatus>;
  pauseBusiness(slug: string): Promise<OwnerBusinessStatus>;
  reactivateBusiness(slug: string): Promise<OwnerBusinessStatus>;
}

const businessPath = (slug: string, suffix: string) =>
  `/businesses/${encodeURIComponent(slug)}/${suffix}`;

export async function getOwnerBusiness(): Promise<OwnerBusinessSummary | null> {
  const response = await http.get('/me/businesses', { schema: ownerBusinessListResponseSchema });
  return response.data[0] ?? null;
}

export function getBusinessStatus(slug: string): Promise<OwnerBusinessStatus> {
  return http.get(businessPath(slug, 'status'), { schema: ownerBusinessStatusSchema });
}

export async function loadOwnerStatus(): Promise<OwnerStatusSnapshot | null> {
  const business = await getOwnerBusiness();
  if (!business) return null;
  const status = await getBusinessStatus(business.slug);
  return { business, status };
}

export function markClosedToday(slug: string): Promise<OwnerBusinessStatus> {
  return http.put(businessPath(slug, 'closed-today'), undefined, {
    schema: ownerBusinessStatusSchema,
  });
}

// DELETE devuelve 204 No Content; se reconsulta el estado para que el servidor resuelva RN-01.
export async function undoClosedToday(slug: string): Promise<OwnerBusinessStatus> {
  await http.delete(businessPath(slug, 'closed-today'));
  return getBusinessStatus(slug);
}

export function pauseBusiness(slug: string): Promise<OwnerBusinessStatus> {
  return http.put(businessPath(slug, 'pause'), undefined, {
    schema: ownerBusinessStatusSchema,
  });
}

export async function reactivateBusiness(slug: string): Promise<OwnerBusinessStatus> {
  await http.delete(businessPath(slug, 'pause'));
  return getBusinessStatus(slug);
}

export const defaultBusinessStatusAdapter: BusinessStatusAdapter = {
  loadOwnerStatus,
  markClosedToday,
  undoClosedToday,
  pauseBusiness,
  reactivateBusiness,
};
