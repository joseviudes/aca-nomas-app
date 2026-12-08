import { z } from 'zod';

export const BUSINESS_APPROVAL_STATUSES = ['pending', 'approved', 'rejected'] as const;
export const MAX_REJECTION_REASON_LENGTH = 200 as const;

export const approvalStatusSchema = z.enum(BUSINESS_APPROVAL_STATUSES);

export const adminBusinessItemSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().nullable(),
  photoUrl: z.string().nullable(),
  approvalStatus: approvalStatusSchema,
  rejectionReason: z.string().nullable(),
  createdAt: z.string().min(1),
  category: z.object({
    slug: z.string().min(1),
    name: z.string().min(1),
  }),
  locality: z.object({
    slug: z.string().min(1),
    name: z.string().min(1),
    province: z.string().min(1),
  }),
  owner: z.object({
    email: z.string().min(1),
    name: z.string().nullable(),
  }),
});

export const adminBusinessListResponseSchema = z.object({
  data: z.array(adminBusinessItemSchema),
});

export const adminBusinessActionResponseSchema = z.object({
  business: adminBusinessItemSchema,
});

export const rejectBusinessBodySchema = z.object({
  reason: z.string().trim().max(MAX_REJECTION_REASON_LENGTH).optional(),
});

export type ApprovalStatus = z.infer<typeof approvalStatusSchema>;
export type AdminBusinessItem = z.infer<typeof adminBusinessItemSchema>;
export type AdminBusinessListResponse = z.infer<typeof adminBusinessListResponseSchema>;
export type AdminBusinessActionResponse = z.infer<typeof adminBusinessActionResponseSchema>;
export type RejectBusinessBody = z.infer<typeof rejectBusinessBodySchema>;
