import { z } from 'zod';
import {
  BUSINESS_STATES,
  STATUS_REASONS,
} from '../../../shared/api/contract/api-constants.generated';

export const businessStateSchema = z.enum(BUSINESS_STATES);
export const statusReasonSchema = z.enum(STATUS_REASONS);
export const businessApprovalStatusSchema = z.enum(['pending', 'approved', 'rejected']);

export const ownerBusinessStatusSchema = z.object({
  state: businessStateSchema,
  closesAt: z.string().nullable(),
  nextOpeningAt: z.string().nullable(),
  reason: statusReasonSchema,
  isPaused: z.boolean(),
  closedToday: z.boolean(),
});

export const ownerBusinessSummarySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  photoUrl: z.string().nullable().optional(),
  offersDelivery: z.boolean().optional(),
  approvalStatus: businessApprovalStatusSchema.default('approved'),
  rejectionReason: z.string().nullable().default(null),
  category: z
    .object({
      slug: z.string().min(1).optional(),
      name: z.string().min(1),
    })
    .optional(),
  locality: z
    .object({
      slug: z.string().min(1),
      name: z.string().min(1),
      province: z.string().min(1),
    })
    .optional(),
  ratingAverage: z.number().nullable().optional(),
  ratingCount: z.number().int().min(0).optional(),
});

export const ownerBusinessListResponseSchema = z.object({
  data: z.array(ownerBusinessSummarySchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
});

export type BusinessState = z.infer<typeof businessStateSchema>;
export type StatusReason = z.infer<typeof statusReasonSchema>;
export type BusinessApprovalStatus = z.infer<typeof businessApprovalStatusSchema>;
export type OwnerBusinessStatus = z.infer<typeof ownerBusinessStatusSchema>;
export type OwnerBusinessSummary = z.infer<typeof ownerBusinessSummarySchema>;
export type OwnerBusinessListResponse = z.infer<typeof ownerBusinessListResponseSchema>;

export interface OwnerStatusSnapshot {
  business: OwnerBusinessSummary;
  status: OwnerBusinessStatus;
}
