import {
  CHANNEL_TYPES,
  type ChannelType,
  type PaymentMethod,
} from '../../src/shared/contract/constants.js';
import type {
  BusinessDetailEntry,
  BusinessListEntry,
  BusinessRepository,
  ContactChannelEntry,
} from '../../src/shared/ports/business.repository.js';
import type {
  BusinessChanges,
  NewBusiness,
  OwnerBusinessEntry,
  OwnerBusinessRepository,
} from '../../src/shared/ports/owner-business.repository.js';

export const TIMEZONE = 'America/Argentina/Buenos_Aires';

interface StoredBusiness extends NewBusiness {
  isPaused: boolean;
}

// Una sola "base" en memoria para las pruebas de la ficha del dueño: la que escribe el panel es la
// misma que lee la ficha pública, así se prueba que lo guardado se ve y que lo oculto no.
export class InMemoryBusinessStore implements BusinessRepository, OwnerBusinessRepository {
  readonly categories = [
    { id: 'cat-panaderia', slug: 'panaderia', name: 'Panadería' },
    { id: 'cat-kiosco', slug: 'kiosco', name: 'Kiosco' },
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
      ...business,
    });
  }

  bySlug(slug: string): StoredBusiness | undefined {
    return this.businesses.find((business) => business.slug === slug);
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
      photoKey: null,
      category: this.categoryOf(business.categoryId),
      channels: business.channels.map((channel) => ({ ...channel })),
      paymentMethods: [...business.paymentMethods],
      offersDelivery: business.offersDelivery,
      isPaused: business.isPaused,
    };
  }

  // --- BusinessRepository (lectura pública) ---

  findAll(): Promise<BusinessListEntry[]> {
    return Promise.resolve(
      this.businesses.map((business) => ({
        slug: business.slug,
        name: business.name,
        photoKey: null,
        category: this.categoryOf(business.categoryId),
        openingHours: { isPaused: business.isPaused, closedTodayDate: null, shifts: [] },
        timezone: TIMEZONE,
        latitude: null,
        longitude: null,
      })),
    );
  }

  findBySlug(slug: string): Promise<BusinessDetailEntry | null> {
    const business = this.bySlug(slug);
    if (!business) return Promise.resolve(null);
    return Promise.resolve({
      slug: business.slug,
      name: business.name,
      description: business.description,
      photoKey: null,
      category: this.categoryOf(business.categoryId),
      openingHours: { isPaused: business.isPaused, closedTodayDate: null, shifts: [] },
      timezone: TIMEZONE,
      // Como el repositorio real: todos los canales, también los ocultos. Filtra el servicio.
      channels: business.channels.map((channel) => ({ ...channel })),
      paymentMethods: [...business.paymentMethods],
      offersDelivery: business.offersDelivery,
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

  findDefaultLocalityId(): Promise<string | null> {
    return Promise.resolve(this.localityId);
  }

  create(data: NewBusiness): Promise<OwnerBusinessEntry> {
    const business: StoredBusiness = { ...data, isPaused: false };
    this.businesses.push(business);
    return Promise.resolve(this.toOwnerEntry(business));
  }

  update(slug: string, changes: BusinessChanges): Promise<OwnerBusinessEntry> {
    const business = this.bySlug(slug);
    if (!business) return Promise.reject(new Error(`No existe ${slug}`));

    if (changes.name !== undefined) business.name = changes.name;
    if (changes.categoryId !== undefined) business.categoryId = changes.categoryId;
    if (changes.description !== undefined) business.description = changes.description;
    if (changes.paymentMethods !== undefined) {
      business.paymentMethods = changes.paymentMethods as PaymentMethod[];
    }
    if (changes.offersDelivery !== undefined) business.offersDelivery = changes.offersDelivery;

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
}
