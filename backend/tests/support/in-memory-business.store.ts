import {
  CHANNEL_TYPES,
  type ChannelType,
  type PaymentMethod,
} from '../../src/shared/contract/constants.js';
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

interface StoredBusiness extends NewBusiness {
  isPaused: boolean;
  closedTodayDate: string | null;
  shifts: Shift[];
  photoKey: string | null;
  // Las dos o ninguna, como el check de la base. Se cargan con seed() o con update (US-18).
  latitude: number | null;
  longitude: number | null;
  ratingAverage: number | null;
  ratingCount: number;
}

// Una sola "base" en memoria para las pruebas de la ficha del dueño: la que escribe el panel es la
// misma que lee la ficha pública, así se prueba que lo guardado se ve y que lo oculto no.
export class InMemoryBusinessStore
  implements BusinessRepository, OwnerBusinessRepository, OwnerHoursRepository, OwnerPhotoRepository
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

  // Un negocio que ya existía, de ese dueño.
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
      latitude: business.latitude,
      longitude: business.longitude,
      ratingAverage: business.ratingAverage,
      ratingCount: business.ratingCount,
    };
  }

  private localityOf(localityId: string): { slug: string; name: string; province: string } {
    const locality = this.localities.find((candidate) => candidate.id === localityId);
    if (!locality) return { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' };
    return { slug: locality.slug, name: locality.name, province: locality.province };
  }

  // --- BusinessRepository (lectura pública) ---

  findAll(filters: BusinessListFilters = {}): Promise<BusinessListEntry[]> {
    return Promise.resolve(
      this.businesses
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
        }))
        .filter(
          (entry) =>
            (!filters.category || entry.category.slug === filters.category) &&
            (!filters.locality || entry.locality.slug === filters.locality) &&
            (!filters.q || entry.name.toLowerCase().includes(filters.q.toLowerCase())),
        ),
    );
  }

  findBySlug(slug: string): Promise<BusinessDetailEntry | null> {
    const business = this.bySlug(slug);
    if (!business) return Promise.resolve(null);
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
    return Promise.resolve(this.bySlug(slug)?.ownerId ?? null);
  }

  // --- OwnerBusinessRepository ---

  findByOwnerId(ownerId: string): Promise<OwnerBusinessEntry[]> {
    return Promise.resolve(
      this.businesses
        .filter((business) => business.ownerId === ownerId)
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

  create(data: NewBusiness): Promise<OwnerBusinessEntry> {
    const business: StoredBusiness = {
      ...data,
      isPaused: false,
      closedTodayDate: null,
      shifts: [],
      photoKey: null,
      latitude: null,
      longitude: null,
      ratingAverage: null,
      ratingCount: 0,
    };
    this.businesses.push(business);
    return Promise.resolve(this.toOwnerEntry(business));
  }

  update(slug: string, changes: BusinessChanges): Promise<OwnerBusinessEntry> {
    const business = this.bySlug(slug);
    if (!business) return Promise.reject(new Error(`No existe ${slug}`));

    if (changes.name !== undefined) business.name = changes.name;
    if (changes.categoryId !== undefined) business.categoryId = changes.categoryId;
    if (changes.localityId !== undefined) business.localityId = changes.localityId;
    if (changes.description !== undefined) business.description = changes.description;
    if (changes.paymentMethods !== undefined) {
      business.paymentMethods = changes.paymentMethods as PaymentMethod[];
    }
    if (changes.offersDelivery !== undefined) business.offersDelivery = changes.offersDelivery;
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

  // --- OwnerHoursRepository ---

  findHoursBySlug(slug: string): Promise<OwnerHoursEntry | null> {
    const business = this.bySlug(slug);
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

  private existing(slug: string): StoredBusiness {
    const business = this.bySlug(slug);
    if (!business) throw new Error(`No existe ${slug}`);
    return business;
  }
}
