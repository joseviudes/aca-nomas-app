import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  adminBusinessActionResponseSchema,
  adminBusinessListResponseSchema,
} from '../../../src/modules/businesses/schemas/admin-business.schema.js';
import { AdminBusinessService } from '../../../src/modules/businesses/services/admin-business.service.js';
import { NotFoundError } from '../../../src/shared/errors/http-errors.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';
import { InMemoryEmailService } from '../../support/in-memory-email.service.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';

describe('AdminBusinessService', () => {
  let store: InMemoryBusinessStore;
  let storage: InMemoryStorageService;
  let emailService: InMemoryEmailService;
  let service: AdminBusinessService;

  beforeEach(() => {
    store = new InMemoryBusinessStore();
    storage = new InMemoryStorageService();
    emailService = new InMemoryEmailService();
    service = new AdminBusinessService(store, storage, emailService, {
      panelUrl: 'https://panel.acanomas.com',
    });
  });

  it('lists businesses filtered by approvalStatus ordered newest first', async () => {
    store.seed({
      ownerId: 'owner-1',
      ownerEmail: 'owner1@example.com',
      ownerName: 'Ana',
      slug: 'panaderia-vieja',
      name: 'Panadería Vieja',
      approvalStatus: 'pending',
      createdAt: new Date('2026-12-01T10:00:00Z'),
    });
    store.seed({
      ownerId: 'owner-2',
      ownerEmail: 'owner2@example.com',
      ownerName: 'Luis',
      slug: 'panaderia-nueva',
      name: 'Panadería Nueva',
      photoKey: 'businesses/panaderia-nueva/photo.webp',
      approvalStatus: 'pending',
      createdAt: new Date('2026-12-08T10:00:00Z'),
      latitude: -28.7506,
      longitude: -58.6537,
      offersDelivery: true,
      paymentMethods: ['cash', 'transfer'],
      channels: [
        { type: 'whatsapp', value: '+5493794123456', isPublic: true },
        { type: 'instagram', value: 'panaderia.nueva', isPublic: false },
      ],
    });
    store.seed({
      ownerId: 'owner-3',
      slug: 'kiosco-aprobado',
      approvalStatus: 'approved',
    });

    const result = await service.list('pending');

    expect(adminBusinessListResponseSchema.safeParse(result).success).toBe(true);
    expect(result.data.map((item) => item.slug)).toEqual(['panaderia-nueva', 'panaderia-vieja']);
    expect(result.data[0]?.photoUrl).toBe(storage.getUrl('businesses/panaderia-nueva/photo.webp'));
    expect(result.data[0]?.owner).toEqual({ email: 'owner2@example.com', name: 'Luis' });
    expect(result.data[0]).toMatchObject({
      lat: -28.7506,
      lng: -58.6537,
      offersDelivery: true,
      paymentMethods: ['cash', 'transfer'],
      contactChannels: [
        { type: 'whatsapp', value: '+5493794123456', isPublic: true },
        { type: 'instagram', value: 'panaderia.nueva', isPublic: false },
      ],
    });
    expect(result.data[1]).toMatchObject({
      lat: null,
      lng: null,
      offersDelivery: false,
      paymentMethods: [],
      contactChannels: [],
    });
  });

  it('approves a business, clears rejectionReason and sends confirmation email to owner', async () => {
    store.seed({
      ownerId: 'owner-1',
      ownerEmail: 'owner1@example.com',
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      approvalStatus: 'rejected',
      rejectionReason: 'Faltaban datos',
    });

    const result = await service.approve('panaderia-la-espiga');

    expect(adminBusinessActionResponseSchema.safeParse(result).success).toBe(true);
    expect(result.business.approvalStatus).toBe('approved');
    expect(result.business.rejectionReason).toBeNull();
    expect(emailService.sent).toHaveLength(1);
    expect(emailService.sent[0]).toMatchObject({
      to: 'owner1@example.com',
      subject: expect.stringContaining('Panadería La Espiga'),
    });
    expect(emailService.sent[0]?.text).toContain('https://panel.acanomas.com');
  });

  it('rejects a pending business with optional reason and sends rejection email', async () => {
    store.seed({
      ownerId: 'owner-1',
      ownerEmail: 'owner1@example.com',
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      approvalStatus: 'pending',
    });

    const result = await service.reject('panaderia-la-espiga', 'Falta completar el rubro.');

    expect(adminBusinessActionResponseSchema.safeParse(result).success).toBe(true);
    expect(result.business.approvalStatus).toBe('rejected');
    expect(result.business.rejectionReason).toBe('Falta completar el rubro.');
    expect(emailService.sent).toHaveLength(1);
    expect(emailService.sent[0]).toMatchObject({
      to: 'owner1@example.com',
      subject: 'Actualización sobre tu solicitud de "Panadería La Espiga" en AcáNomás',
    });
    expect(emailService.sent[0]?.text).toContain('no pudo ser aprobado');
    expect(emailService.sent[0]?.text).toContain('Falta completar el rubro.');
    expect(emailService.sent[0]?.html).toContain('Falta completar el rubro.');
  });

  it('deactivates an approved business and sends deactivation email with escaped reason and mi-ficha link', async () => {
    store.seed({
      ownerId: 'owner-1',
      ownerEmail: 'owner1@example.com',
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      approvalStatus: 'approved',
    });

    const result = await service.reject(
      'panaderia-la-espiga',
      'Datos desactualizados <verificar & corregir>.',
    );

    expect(adminBusinessActionResponseSchema.safeParse(result).success).toBe(true);
    expect(result.business.approvalStatus).toBe('rejected');
    expect(result.business.rejectionReason).toBe('Datos desactualizados <verificar & corregir>.');
    expect(emailService.sent).toHaveLength(1);
    expect(emailService.sent[0]).toMatchObject({
      to: 'owner1@example.com',
      subject: 'Tu negocio "Panadería La Espiga" fue dado de baja en AcáNomás',
    });
    expect(emailService.sent[0]?.text).toContain('dejó de mostrarse en el listado público');
    expect(emailService.sent[0]?.text).toContain('https://panel.acanomas.com/mi-ficha');
    expect(emailService.sent[0]?.text).toContain('Datos desactualizados <verificar & corregir>.');
    expect(emailService.sent[0]?.html).toContain(
      'Datos desactualizados &lt;verificar &amp; corregir&gt;.',
    );
    expect(emailService.sent[0]?.html).toContain('https://panel.acanomas.com/mi-ficha');
  });

  it('throws 404 BUSINESS_NOT_FOUND when approving or rejecting an unknown slug', async () => {
    await expect(service.approve('no-existe')).rejects.toMatchObject({
      statusCode: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
    await expect(service.reject('no-existe', null)).rejects.toBeInstanceOf(NotFoundError);
    expect(emailService.sent).toHaveLength(0);
  });

  it('still completes approval when email delivery fails (best-effort)', async () => {
    store.seed({
      ownerId: 'owner-1',
      ownerEmail: 'owner1@example.com',
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      approvalStatus: 'pending',
    });
    emailService.failure = new Error('Resend timeout');
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const result = await service.approve('panaderia-la-espiga');

    expect(result.business.approvalStatus).toBe('approved');
    expect(errorSpy).toHaveBeenCalledOnce();
    errorSpy.mockRestore();
  });
});
