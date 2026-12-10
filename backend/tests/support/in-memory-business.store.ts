import {
  CHANNEL_TYPES,
  type BusinessApprovalStatus,
  type ChannelType,
  type PaymentMethod,
} from '../../src/shared/contract/constants.js';
import type {
  AdminBusinessEntry,
  AdminBusinessRejectionResult,
  AdminBusinessRepository,
} from '../../src/shared/ports/admin-business.repository.js';
import type {
  BusinessDetailEntry,
  BusinessListEntry,
  BusinessListFilters,
  BusinessRepository,
  ContactChannelEntry,
} from '../../src/shared/ports/business.repository.js';
import type {
  OpeningHours,
  Shift,
} from '../../src/modules/opening-hours/domain/opening-hours.types.js';
import type {
  OwnerHoursEntry,
  OwnerHoursRepository,
} from '../../src/shared/ports/owner-hours.repository.js';
import type { OwnerPhotoRepository } from '../../src/shared/ports/owner-photo.repository.js';
import type {
  BusinessChanges,
  NewBusiness,
  OwnerBusinessEntry,
  OwnerBusinessRepository,
} from '../../src/shared/ports/owner-business.repository.js';

export const TIMEZONE = 'America/Argentina/Buenos_Aires';

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

interface StoredBusiness extends NewBusiness {
  isPaused: boolean;
  approvalStatus: BusinessApprovalStatus;
  rejectionReason: string | null;
  createdAt: Date;
  deletedAt: Date | null;
  ownerEmail: string;
  ownerName: string | null;
  closedTodayDate: string | null;
  shifts: Shift[];
  photoKey: string | null;
  // Las dos o ninguna, como el check de la base. Se cargan con seed(), create() o update (US-18).
  latitude: number | null;
  longitude: number | null;
  ratingAverage: number | null;
  ratingCount: number;
}

// Una sola "base" en memoria para las pruebas de la ficha del dueño: la que escribe el panel es la
// misma que lee la ficha pública, así se prueba que lo guardado se ve y que lo oculto no.
export class InMemoryBusinessStore
  implements
    BusinessRepository,
    OwnerBusinessRepository,
    OwnerHoursRepository,
    OwnerPhotoRepository,
    AdminBusinessRepository
{
  readonly categories = [
    { id: 'cat-panaderia', slug: 'panaderia', name: 'Panadería' },
    { id: 'cat-kiosco', slug: 'kiosco', name: 'Kiosco' },
  ];
  readonly localities = [
    { id: 'loc-mantilla', slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
    { id: 'loc-goya', slug: 'goya', name: 'Goya', province: 'Corrientes' },
  ];
  // null simula una base sin localidades.
  localityId: string | null = 'loc-mantilla';
  readonly businesses: StoredBusiness[] = [];

  // Un negocio que ya existía, de ese dueño. Por defecto arranca aprobado para las pruebas públicas.
  seed(business: Partial<StoredBusiness> & Pick<StoredBusiness, 'ownerId' | 'slug'>): void {
    this.businesses.push({
      localityId: 'loc-mantilla',
      categoryId: 'cat-panaderia',
      name: business.slug,
      description: null,
      channels: [],
      paymentMethods: [],
      offersDelivery: false,
      isPaused: false,
      approvalStatus: 'approved',
      rejectionReason: null,
      createdAt: new Date(),
      deletedAt: null,
      ownerEmail: `${business.ownerId}@example.com`,
      ownerName: null,
      closedTodayDate: null,
      shifts: [],
      photoKey: null,
      latitude: null,
      longitude: null,
      ratingAverage: null,
      ratingCount: 0,
      ...business,
    });
  }

  bySlug(slug: string): StoredBusiness | undefined {
    return this.businesses.find((business) => business.slug === slug);
  }

  private activeBySlug(slug: string): StoredBusiness | undefined {
    return this.businesses.find(
      (business) => business.slug === slug && business.deletedAt === null,
    );
  }

  private hoursOf(business: StoredBusiness): OpeningHours {
    return {
      isPaused: business.isPaused,
      closedTodayDate: business.closedTodayDate,
      shifts: business.shifts.map((shift) => ({ ...shift })),
    };
  }

  private categoryOf(categoryId: string): { slug: string; name: string } {
    const category = this.categories.find((candidate) => candidate.id === categoryId);
    if (!category) throw new Error(`Rubro desconocido: ${categoryId}`);
    return { slug: category.slug, name: category.name };
  }

  private toOwnerEntry(business: StoredBusiness): OwnerBusinessEntry {
    return {
      slug: business.slug,
      name: business.name,
      description: business.description,
      photoKey: business.photoKey,
      category: this.categoryOf(business.categoryId),
      locality: this.localityOf(business.localityId),
      channels: business.channels.map((channel) => ({ ...channel })),
      paymentMethods: [...business.paymentMethods],
      offersDelivery: business.offersDelivery,
      isPaused: business.isPaused,
      approvalStatus: business.approvalStatus,
      rejectionReason: business.rejectionReason,
      latitude: business.latitude,
      longitude: business.longitude,
      ratingAverage: business.ratingAverage,
      ratingCount: business.ratingCount,
    };
  }

  private toAdminEntry(business: StoredBusiness): AdminBusinessEntry {
    return {
      slug: business.slug,
      name: business.name,
      description: business.description,
      photoKey: business.photoKey,
      approvalStatus: business.approvalStatus,
      rejectionReason: business.rejectionReason,
      createdAt: business.createdAt,
      lat: business.latitude,
      lng: business.longitude,
      offersDelivery: business.offersDelivery,
      paymentMethods: [...business.paymentMethods],
      contactChannels: business.channels.map((channel) => ({ ...channel })),
      category: this.categoryOf(business.categoryId),
      locality: this.localityOf(business.localityId),
      owner: { email: business.ownerEmail, name: business.ownerName },
    };
  }

  private localityOf(localityId: string): { slug: string; name: string; province: string } {
    const locality = this.localities.find((candidate) => candidate.id === localityId);
    if (!locality) return { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' };
    return { slug: locality.slug, name: locality.name, province: locality.province };
  }

  // --- BusinessRepository (lectura pública: solo aprobados) ---

  findAll(filters: BusinessListFilters = {}): Promise<BusinessListEntry[]> {
    const query = filters.q ? normalizeSearchText(filters.q) : null;
    return Promise.resolve(
      this.businesses
        .filter((business) => {
          if (business.approvalStatus !== 'approved' || business.deletedAt !== null) return false;
          const category = this.categoryOf(business.categoryId);
          const locality = this.localityOf(business.localityId);
          if (filters.category && category.slug !== filters.category) return false;
          if (filters.locality && locality.slug !== filters.locality) return false;
          if (query) {
            const matches =
              normalizeSearchText(business.name).includes(query) ||
              normalizeSearchText(business.description ?? '').includes(query) ||
              normalizeSearchText(category.name).includes(query);
            if (!matches) return false;
          }
          return true;
        })
        .map((business) => ({
          slug: business.slug,
          name: business.name,
          photoKey: business.photoKey,
          category: this.categoryOf(business.categoryId),
          locality: this.localityOf(business.localityId),
          openingHours: this.hoursOf(business),
          timezone: TIMEZONE,
          latitude: business.latitude,
          longitude: business.longitude,
          offersDelivery: business.offersDelivery,
          ratingAverage: null,
          ratingCount: 0,
        })),
    );
  }

  findBySlug(slug: string): Promise<BusinessDetailEntry | null> {
    const business = this.activeBySlug(slug);
    if (!business || business.approvalStatus !== 'approved') return Promise.resolve(null);
    return Promise.resolve({
      slug: business.slug,
      name: business.name,
      description: business.description,
      photoKey: business.photoKey,
      category: this.categoryOf(business.categoryId),
      locality: this.localityOf(business.localityId),
      openingHours: this.hoursOf(business),
      timezone: TIMEZONE,
      latitude: business.latitude,
      longitude: business.longitude,
      // Como el repositorio real: todos los canales, también los ocultos. Filtra el servicio.
      channels: business.channels.map((channel) => ({ ...channel })),
      paymentMethods: [...business.paymentMethods],
      offersDelivery: business.offersDelivery,
      ratingAverage: null,
      ratingCount: 0,
    });
  }

  findOwnerIdBySlug(slug: string): Promise<string | null> {
    return Promise.resolve(this.activeBySlug(slug)?.ownerId ?? null);
  }

  // --- OwnerBusinessRepository ---

  findByOwnerId(ownerId: string): Promise<OwnerBusinessEntry[]> {
    return Promise.resolve(
      this.businesses
        .filter((business) => business.ownerId === ownerId && business.deletedAt === null)
        .map((business) => this.toOwnerEntry(business)),
    );
  }

  findSlugsStartingWith(prefix: string): Promise<string[]> {
    return Promise.resolve(
      this.businesses.map(({ slug }) => slug).filter((slug) => slug.startsWith(prefix)),
    );
  }

  findCategoryIdBySlug(slug: string): Promise<string | null> {
    return Promise.resolve(this.categories.find((category) => category.slug === slug)?.id ?? null);
  }

  findLocalityIdBySlug(slug: string): Promise<string | null> {
    return Promise.resolve(this.localities.find((locality) => locality.slug === slug)?.id ?? null);
  }

  findDefaultLocalityId(): Promise<string | null> {
    return Promise.resolve(this.localityId);
  }

  findApprovalStatusBySlug(slug: string): Promise<BusinessApprovalStatus | null> {
    return Promise.resolve(this.activeBySlug(slug)?.approvalStatus ?? null);
  }

  create(data: NewBusiness): Promise<OwnerBusinessEntry> {
    const business: StoredBusiness = {
      ...data,
      isPaused: false,
      approvalStatus: 'pending',
      rejectionReason: null,
      createdAt: new Date(),
      deletedAt: null,
      ownerEmail: `${data.ownerId}@example.com`,
      ownerName: null,
      closedTodayDate: null,
      shifts: [],
      photoKey: null,
      latitude: data.latitude,
      longitude: data.longitude,
      ratingAverage: null,
      ratingCount: 0,
    };
    this.businesses.push(business);
    return Promise.resolve(this.toOwnerEntry(business));
  }

  update(slug: string, changes: BusinessChanges): Promise<OwnerBusinessEntry> {
    const business = this.activeBySlug(slug);
    if (!business) return Promise.reject(new Error(`No existe ${slug}`));

    if (changes.name !== undefined) business.name = changes.name;
    if (changes.categoryId !== undefined) business.categoryId = changes.categoryId;
    if (changes.localityId !== undefined) business.localityId = changes.localityId;
    if (changes.description !== undefined) business.description = changes.description;
    if (changes.paymentMethods !== undefined) {
      business.paymentMethods = changes.paymentMethods as PaymentMethod[];
    }
    if (changes.offersDelivery !== undefined) business.offersDelivery = changes.offersDelivery;
    if (changes.approvalStatus !== undefined) business.approvalStatus = changes.approvalStatus;
    if (changes.rejectionReason !== undefined) business.rejectionReason = changes.rejectionReason;
    if (changes.location !== undefined) {
      business.latitude = changes.location?.latitude ?? null;
      business.longitude = changes.location?.longitude ?? null;
    }

    for (const [type, channel] of Object.entries(changes.channels ?? {}) as [
      ChannelType,
      { value: string; isPublic: boolean } | null | undefined,
    ][]) {
      if (channel === undefined) continue;
      const others: ContactChannelEntry[] = business.channels.filter((c) => c.type !== type);
      business.channels = channel === null ? others : [...others, { type, ...channel }];
      // Siempre en el mismo orden que la base (el del enum): whatsapp primero.
      business.channels.sort(
        (a, b) => CHANNEL_TYPES.indexOf(a.type) - CHANNEL_TYPES.indexOf(b.type),
      );
    }
    return Promise.resolve(this.toOwnerEntry(business));
  }

  softDelete(slug: string, deletedAt: Date): Promise<boolean> {
    const business = this.activeBySlug(slug);
    if (!business) return Promise.resolve(false);
    business.deletedAt = deletedAt;
    return Promise.resolve(true);
  }

  // --- OwnerHoursRepository ---

  findHoursBySlug(slug: string): Promise<OwnerHoursEntry | null> {
    const business = this.activeBySlug(slug);
    return Promise.resolve(
      business ? { openingHours: this.hoursOf(business), timezone: TIMEZONE } : null,
    );
  }

  replaceShifts(slug: string, shifts: Shift[]): Promise<void> {
    this.existing(slug).shifts = shifts.map((shift) => ({ ...shift }));
    return Promise.resolve();
  }

  setClosedTodayDate(slug: string, date: string | null): Promise<void> {
    this.existing(slug).closedTodayDate = date;
    return Promise.resolve();
  }

  setPaused(slug: string, isPaused: boolean): Promise<void> {
    this.existing(slug).isPaused = isPaused;
    return Promise.resolve();
  }

  // --- OwnerPhotoRepository ---

  findPhotoKey(slug: string): Promise<string | null> {
    return Promise.resolve(this.existing(slug).photoKey);
  }

  setPhotoKey(slug: string, photoKey: string | null): Promise<void> {
    this.existing(slug).photoKey = photoKey;
    return Promise.resolve();
  }

  resubmitIfRejected(slug: string): Promise<boolean> {
    const business = this.activeBySlug(slug);
    if (!business || business.approvalStatus !== 'rejected') return Promise.resolve(false);
    business.approvalStatus = 'pending';
    business.rejectionReason = null;
    return Promise.resolve(true);
  }

  // --- AdminBusinessRepository ---

  findByApprovalStatus(status: BusinessApprovalStatus): Promise<AdminBusinessEntry[]> {
    return Promise.resolve(
      this.businesses
        .filter((business) => business.approvalStatus === status && business.deletedAt === null)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map((business) => this.toAdminEntry(business)),
    );
  }

  approve(slug: string): Promise<AdminBusinessEntry | null> {
    const business = this.activeBySlug(slug);
    if (!business) return Promise.resolve(null);
    business.approvalStatus = 'approved';
    business.rejectionReason = null;
    return Promise.resolve(this.toAdminEntry(business));
  }

  reject(slug: string, reason: string | null): Promise<AdminBusinessRejectionResult | null> {
    const business = this.activeBySlug(slug);
    if (!business) return Promise.resolve(null);
    const previousStatus = business.approvalStatus;
    business.approvalStatus = 'rejected';
    business.rejectionReason = reason;
    return Promise.resolve({
      previousStatus,
      entry: this.toAdminEntry(business),
    });
  }

  private existing(slug: string): StoredBusiness {
    const business = this.activeBySlug(slug);
    if (!business) throw new Error(`No existe ${slug}`);
    return business;
  }
}
