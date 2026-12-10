import type { BusinessApprovalStatus, PaymentMethod } from '../contract/constants.js';
import type { ContactChannelEntry } from './business.repository.js';

// Lo que necesita el panel de administración para moderar solicitudes de comercios.
export interface AdminBusinessEntry {
  slug: string;
  name: string;
  description: string | null;
  photoKey: string | null;
  approvalStatus: BusinessApprovalStatus;
  rejectionReason: string | null;
  createdAt: Date;
  lat: number | null;
  lng: number | null;
  offersDelivery: boolean;
  paymentMethods: PaymentMethod[];
  contactChannels: ContactChannelEntry[];
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string };
  owner: { email: string; name: string | null };
}

export interface AdminBusinessRejectionResult {
  previousStatus: BusinessApprovalStatus;
  entry: AdminBusinessEntry;
}

export interface AdminBusinessRepository {
  // Lista comercios por estado de moderación, ordenados del más reciente al más antiguo.
  findByApprovalStatus(status: BusinessApprovalStatus): Promise<AdminBusinessEntry[]>;
  // Aprueba un comercio y limpia el motivo de rechazo. null si el slug no existe.
  approve(slug: string): Promise<AdminBusinessEntry | null>;
  // Rechaza o da de baja un comercio con motivo opcional y devuelve su estado previo. null si el slug no existe.
  reject(slug: string, reason: string | null): Promise<AdminBusinessRejectionResult | null>;
}
