import { http } from '../../../shared/api/http-client';
import {
  adminBusinessActionResponseSchema,
  adminBusinessListResponseSchema,
  type AdminBusinessItem,
  type ApprovalStatus,
} from '../schemas/admin-moderation.schema';

export async function listAdminBusinesses(status: ApprovalStatus): Promise<AdminBusinessItem[]> {
  const response = await http.get(`/admin/businesses?status=${encodeURIComponent(status)}`, {
    schema: adminBusinessListResponseSchema,
  });
  return response.data;
}

export async function approveBusiness(slug: string): Promise<AdminBusinessItem> {
  const response = await http.post(
    `/admin/businesses/${encodeURIComponent(slug)}/approve`,
    undefined,
    {
      schema: adminBusinessActionResponseSchema,
    },
  );
  return response.business;
}

export async function rejectBusiness(slug: string, reason?: string): Promise<AdminBusinessItem> {
  const trimmedReason = reason?.trim();
  const body = trimmedReason ? { reason: trimmedReason } : {};
  const response = await http.post(`/admin/businesses/${encodeURIComponent(slug)}/reject`, body, {
    schema: adminBusinessActionResponseSchema,
  });
  return response.business;
}
