import type { BusinessApprovalStatus } from '../contract/constants.js';

// Lo que necesita el panel de administración para moderar solicitudes de comercios.
export interface AdminBusinessEntry {
  slug: string;
  name: string;
  description: string | null;
  photoKey: string | null;
  approvalStatus: BusinessApprovalStatus;
  rejectionReason: string | null;
  createdAt: Date;
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string };
  owner: { email: string; name: string | null };
}

export interface AdminBusinessRepository {
  // Lista comercios por estado de moderación, ordenados del más reciente al más antiguo.
  findByApprovalStatus(status: BusinessApprovalStatus): Promise<AdminBusinessEntry[]>;
  // Aprueba un comercio y limpia el motivo de rechazo. null si el slug no existe.
  approve(slug: string): Promise<AdminBusinessEntry | null>;
  // Rechaza un comercio con motivo opcional. null si el slug no existe.
  reject(slug: string, reason: string | null): Promise<AdminBusinessEntry | null>;
}
