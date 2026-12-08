import { CHANNEL_TYPES, type ChannelType } from '../../../shared/contract/constants.js';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../../shared/errors/http-errors.js';
import { toOffset, toPage, type PaginationQuery } from '../../../shared/pagination/pagination.js';
import type { EmailService } from '../../../shared/ports/email.service.js';
import type {
  BusinessChanges,
  OwnerBusinessEntry,
  OwnerBusinessRepository,
} from '../../../shared/ports/owner-business.repository.js';
import type { StorageService } from '../../../shared/ports/storage.service.js';
import { buildAdminReviewEmail } from '../domain/moderation-emails.js';
import { toSlug, toUniqueSlug } from '../domain/slug.js';
import type {
  CreateBusinessBody,
  OwnerBusiness,
  OwnerBusinessListResponse,
  UpdateBusinessBody,
} from '../schemas/owner-business.schema.js';

function toOwnerBusiness(entry: OwnerBusinessEntry, storage: StorageService): OwnerBusiness {
  // El panel recibe siempre los dos canales: el cargado, con su interruptor, o null.
  const channelOf = (type: ChannelType) => {
    const channel = entry.channels.find((candidate) => candidate.type === type);
    return channel ? { value: channel.value, isPublic: channel.isPublic } : null;
  };

  return {
    slug: entry.slug,
    name: entry.name,
    description: entry.description,
    category: entry.category,
    locality: entry.locality,
    // La base guarda la clave y el almacenamiento arma la URL según el entorno (D-14).
    photoUrl: entry.photoKey === null ? null : storage.getUrl(entry.photoKey),
    channels: { whatsapp: channelOf('whatsapp'), instagram: channelOf('instagram') },
    paymentMethods: entry.paymentMethods,
    offersDelivery: entry.offersDelivery,
    isPaused: entry.isPaused,
    approvalStatus: entry.approvalStatus,
    rejectionReason: entry.rejectionReason,
    lat: entry.latitude,
    lng: entry.longitude,
    ratingAverage: entry.ratingAverage,
    ratingCount: entry.ratingCount,
  };
}

export interface OwnerBusinessNotifications {
  emailService: EmailService;
  adminNotificationEmail?: string | undefined;
  panelUrl: string;
}

// Ficha del dueño: alta, edición y listado (US-15, US-16 y US-17). Que el negocio sea del usuario lo
// comprueba requireBusinessOwner antes de llegar acá (US-14, D-64).
export class OwnerBusinessService {
  constructor(
    private readonly repository: OwnerBusinessRepository,
    private readonly storage: StorageService,
    private readonly notifications?: OwnerBusinessNotifications,
  ) {}

  async listOwn(ownerId: string, query: PaginationQuery): Promise<OwnerBusinessListResponse> {
    const items = (await this.repository.findByOwnerId(ownerId)).map((entry) =>
      toOwnerBusiness(entry, this.storage),
    );
    const offset = toOffset(query);
    return toPage(items.slice(offset, offset + query.limit), items.length, query);
  }

  // D-65: un negocio por dueño en el MVP, en la única localidad que existe, con el slug sacado del
  // nombre.
  async create(ownerId: string, body: CreateBusinessBody): Promise<OwnerBusiness> {
    if ((await this.repository.findByOwnerId(ownerId)).length > 0) {
      throw new ConflictError('Ya tenés un negocio cargado', 'BUSINESS_ALREADY_EXISTS');
    }

    const categoryId = await this.resolveCategoryId(body.categorySlug);
    const localityId =
      body.localitySlug !== undefined
        ? await this.resolveLocalityId(body.localitySlug)
        : await this.repository.findDefaultLocalityId();
    if (localityId === null) {
      // No es un error del cliente: falta cargar la localidad (el seed la crea). Sale como 500 y
      // el detalle queda en el log.
      throw new Error('No hay ninguna localidad cargada: no se puede crear un negocio');
    }

    const takenSlugs = await this.repository.findSlugsStartingWith(toSlug(body.name));
    const created = await this.repository.create({
      ownerId,
      localityId,
      categoryId,
      name: body.name,
      slug: toUniqueSlug(body.name, new Set(takenSlugs)),
      description: body.description ?? null,
      // Un canal en null no se guarda: es lo mismo que no cargarlo.
      channels: CHANNEL_TYPES.flatMap((type) => {
        const channel = body.channels?.[type];
        return channel ? [{ type, ...channel }] : [];
      }),
      paymentMethods: body.paymentMethods,
      offersDelivery: body.offersDelivery,
      latitude: body.lat ?? null,
      longitude: body.lng ?? null,
    });
    await this.notifyAdmin(created, false);
    return toOwnerBusiness(created, this.storage);
  }

  // El slug no entra en los cambios: no cambia aunque se edite el nombre (RN-05).
  async update(slug: string, body: UpdateBusinessBody): Promise<OwnerBusiness> {
    const previousStatus = await this.repository.findApprovalStatusBySlug(slug);
    const changes: BusinessChanges = {
      name: body.name,
      description: body.description,
      paymentMethods: body.paymentMethods,
      offersDelivery: body.offersDelivery,
    };
    // Si el negocio había sido rechazado, al editar vuelve a pendiente para una nueva revisión.
    const resubmitted = previousStatus === 'rejected';
    if (resubmitted) {
      changes.approvalStatus = 'pending';
      changes.rejectionReason = null;
    }
    // El esquema ya garantiza que lat y lng llegan juntas, las dos con valor o las dos en null.
    if (body.lat !== undefined && body.lng !== undefined) {
      changes.location =
        body.lat === null || body.lng === null ? null : { latitude: body.lat, longitude: body.lng };
    }
    if (body.categorySlug !== undefined) {
      changes.categoryId = await this.resolveCategoryId(body.categorySlug);
    }
    if (body.localitySlug !== undefined) {
      changes.localityId = await this.resolveLocalityId(body.localitySlug);
    }
    if (body.channels !== undefined) {
      changes.channels = {};
      for (const type of CHANNEL_TYPES) {
        const channel = body.channels[type];
        if (channel !== undefined) changes.channels[type] = channel;
      }
    }

    const updated = await this.repository.update(slug, changes);
    if (resubmitted) {
      await this.notifyAdmin(updated, true);
    }
    return toOwnerBusiness(updated, this.storage);
  }

  async delete(slug: string): Promise<void> {
    const deleted = await this.repository.softDelete(slug, new Date());
    if (!deleted) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }
  }

  // El envío de correo es best-effort: si falla el proveedor, no se revierte el guardado.
  private async notifyAdmin(entry: OwnerBusinessEntry, resubmitted: boolean): Promise<void> {
    const adminEmail = this.notifications?.adminNotificationEmail;
    if (!this.notifications || !adminEmail) return;

    try {
      await this.notifications.emailService.send(
        buildAdminReviewEmail({
          to: adminEmail,
          businessName: entry.name,
          categoryName: entry.category.name,
          localityName: entry.locality.name,
          localityProvince: entry.locality.province,
          description: entry.description,
          panelUrl: this.notifications.panelUrl,
          resubmitted,
        }),
      );
    } catch (error) {
      console.error('No se pudo enviar la notificación de moderación al administrador:', error);
    }
  }

  // Un rubro que no existe es un dato mal enviado: sale como cualquier otro error de validación.
  private async resolveCategoryId(categorySlug: string): Promise<string> {
    const categoryId = await this.repository.findCategoryIdBySlug(categorySlug);
    if (categoryId === null) {
      throw new ValidationError([{ path: 'body.categorySlug', message: 'No existe ese rubro' }]);
    }
    return categoryId;
  }

  private async resolveLocalityId(localitySlug: string): Promise<string> {
    const localityId = await this.repository.findLocalityIdBySlug(localitySlug);
    if (localityId === null) {
      throw new ValidationError([
        { path: 'body.localitySlug', message: 'No existe esa localidad' },
      ]);
    }
    return localityId;
  }
}
