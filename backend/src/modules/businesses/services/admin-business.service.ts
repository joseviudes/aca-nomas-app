import type { BusinessApprovalStatus } from '../../../shared/contract/constants.js';
import { NotFoundError } from '../../../shared/errors/http-errors.js';
import type {
  AdminBusinessEntry,
  AdminBusinessRepository,
} from '../../../shared/ports/admin-business.repository.js';
import type { EmailService } from '../../../shared/ports/email.service.js';
import type { StorageService } from '../../../shared/ports/storage.service.js';
import {
  buildBusinessApprovedEmail,
  buildBusinessDeactivatedEmail,
  buildBusinessRejectedEmail,
} from '../domain/moderation-emails.js';
import type {
  AdminBusinessActionResponse,
  AdminBusinessItem,
  AdminBusinessListResponse,
} from '../schemas/admin-business.schema.js';

function toAdminBusinessItem(
  entry: AdminBusinessEntry,
  storage: StorageService,
): AdminBusinessItem {
  return {
    slug: entry.slug,
    name: entry.name,
    description: entry.description,
    photoUrl: entry.photoKey === null ? null : storage.getUrl(entry.photoKey),
    approvalStatus: entry.approvalStatus,
    rejectionReason: entry.rejectionReason,
    createdAt: entry.createdAt.toISOString(),
    lat: entry.lat,
    lng: entry.lng,
    offersDelivery: entry.offersDelivery,
    paymentMethods: entry.paymentMethods,
    contactChannels: entry.contactChannels,
    category: entry.category,
    locality: entry.locality,
    owner: entry.owner,
  };
}

export interface AdminBusinessServiceOptions {
  panelUrl: string;
}

export class AdminBusinessService {
  constructor(
    private readonly repository: AdminBusinessRepository,
    private readonly storage: StorageService,
    private readonly emailService: EmailService,
    private readonly options: AdminBusinessServiceOptions,
  ) {}

  async list(status: BusinessApprovalStatus): Promise<AdminBusinessListResponse> {
    const entries = await this.repository.findByApprovalStatus(status);
    return {
      data: entries.map((entry) => toAdminBusinessItem(entry, this.storage)),
    };
  }

  async approve(slug: string): Promise<AdminBusinessActionResponse> {
    const updated = await this.repository.approve(slug);
    if (!updated) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }

    await this.sendBestEffort(() =>
      this.emailService.send(
        buildBusinessApprovedEmail({
          to: updated.owner.email,
          businessName: updated.name,
          panelUrl: this.options.panelUrl,
        }),
      ),
    );

    return { business: toAdminBusinessItem(updated, this.storage) };
  }

  async reject(slug: string, reason: string | null): Promise<AdminBusinessActionResponse> {
    const result = await this.repository.reject(slug, reason);
    if (!result) {
      throw new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');
    }

    const { previousStatus, entry: updated } = result;
    const emailInput = {
      to: updated.owner.email,
      businessName: updated.name,
      reason: updated.rejectionReason,
      panelUrl: this.options.panelUrl,
    };
    const email =
      previousStatus === 'approved'
        ? buildBusinessDeactivatedEmail(emailInput)
        : buildBusinessRejectedEmail(emailInput);

    await this.sendBestEffort(() => this.emailService.send(email));

    return { business: toAdminBusinessItem(updated, this.storage) };
  }

  // El correo al dueño es best-effort: la decisión de moderación ya se persistió.
  private async sendBestEffort(action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (error) {
      console.error('No se pudo enviar el correo de moderación al dueño:', error);
    }
  }
}
