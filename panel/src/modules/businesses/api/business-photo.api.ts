import { http } from '../../../shared/api/http-client';
import {
  uploadPhotoResponseSchema,
  type UploadPhotoResponse,
} from '../schemas/business-profile.schema';

export type UploadBusinessPhotoResult = UploadPhotoResponse;

export interface BusinessPhotoAdapter {
  uploadPhoto: (slug: string, file: File) => Promise<UploadBusinessPhotoResult>;
}

// Sube o reemplaza la foto de un negocio en PUT /api/businesses/:slug/photo (US-19, D-68).
export function uploadBusinessPhoto(slug: string, file: File): Promise<UploadBusinessPhotoResult> {
  const formData = new FormData();
  formData.append('photo', file);
  return http.put(`/businesses/${encodeURIComponent(slug)}/photo`, formData, {
    schema: uploadPhotoResponseSchema,
  });
}

export const defaultBusinessPhotoAdapter: BusinessPhotoAdapter = {
  uploadPhoto: uploadBusinessPhoto,
};
