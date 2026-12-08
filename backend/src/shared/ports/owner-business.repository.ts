import type { BusinessApprovalStatus, ChannelType, PaymentMethod } from '../contract/constants.js';
import type { ContactChannelEntry } from './business.repository.js';

// Lo que el panel necesita de la ficha del dueño (US-15 a US-17): el negocio tal como está guardado,
// con todos sus canales, también los ocultos. La clave de la foto, no la URL (D-14).
export interface OwnerBusinessEntry {
  slug: string;
  name: string;
  description: string | null;
  photoKey: string | null;
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string };
  channels: ContactChannelEntry[];
  paymentMethods: PaymentMethod[];
  offersDelivery: boolean;
  isPaused: boolean;
  approvalStatus: BusinessApprovalStatus;
  rejectionReason: string | null;
  // Las dos o ninguna (US-18): la base lo exige con un check.
  latitude: number | null;
  longitude: number | null;
  ratingAverage: number | null;
  ratingCount: number;
}

// Lo que hace falta para guardar un negocio nuevo. El slug ya viene resuelto (RN-05).
export interface NewBusiness {
  ownerId: string;
  localityId: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string | null;
  channels: ContactChannelEntry[];
  paymentMethods: PaymentMethod[];
  offersDelivery: boolean;
  latitude: number | null;
  longitude: number | null;
}

// Lo que cambia al editar. Lo que no está (undefined) no se toca. El slug no está: nunca cambia (RN-05).
export interface BusinessChanges {
  name?: string | undefined;
  categoryId?: string | undefined;
  localityId?: string | undefined;
  // null deja el negocio sin descripción.
  description?: string | null | undefined;
  // Por canal: null lo borra, un valor lo crea o lo reemplaza. Un canal ausente queda como está.
  channels?: Partial<Record<ChannelType, { value: string; isPublic: boolean } | null>> | undefined;
  // Reemplaza la lista entera.
  paymentMethods?: PaymentMethod[] | undefined;
  offersDelivery?: boolean | undefined;
  // US-18: un objeto guarda las dos coordenadas juntas y null las borra (D-69).
  location?: { latitude: number; longitude: number } | null | undefined;
  // Reenvío a moderación cuando un comercio rechazado se edita.
  approvalStatus?: BusinessApprovalStatus | undefined;
  rejectionReason?: string | null | undefined;
}

export interface OwnerBusinessRepository {
  // Los negocios del dueño, sin un orden en particular.
  findByOwnerId(ownerId: string): Promise<OwnerBusinessEntry[]>;
  // Los slugs que empiezan con ese texto, para sumar un número si el del nombre ya existe (RN-05).
  findSlugsStartingWith(prefix: string): Promise<string[]>;
  // null si ningún rubro tiene ese slug.
  findCategoryIdBySlug(slug: string): Promise<string | null>;
  // null si ninguna localidad tiene ese slug.
  findLocalityIdBySlug(slug: string): Promise<string | null>;
  // El MVP tiene una sola localidad (D-20): la más antigua. null si no hay ninguna.
  findDefaultLocalityId(): Promise<string | null>;
  // Estado de moderación actual de un negocio, o null si no existe.
  findApprovalStatusBySlug(slug: string): Promise<BusinessApprovalStatus | null>;
  create(data: NewBusiness): Promise<OwnerBusinessEntry>;
  // El negocio tiene que existir: lo comprueba requireBusinessOwner antes (US-14).
  update(slug: string, changes: BusinessChanges): Promise<OwnerBusinessEntry>;
  // Baja lógica del negocio. Devuelve false si no existe o ya estaba eliminado.
  softDelete(slug: string, deletedAt: Date): Promise<boolean>;
}
