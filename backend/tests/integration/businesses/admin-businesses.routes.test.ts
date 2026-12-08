import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../../src/app.js';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';
import { AdminBusinessController } from '../../../src/modules/businesses/controllers/admin-business.controller.js';
import { BusinessController } from '../../../src/modules/businesses/controllers/business.controller.js';
import { OwnerBusinessController } from '../../../src/modules/businesses/controllers/owner-business.controller.js';
import {
  adminBusinessActionResponseSchema,
  adminBusinessListResponseSchema,
} from '../../../src/modules/businesses/schemas/admin-business.schema.js';
import { AdminBusinessService } from '../../../src/modules/businesses/services/admin-business.service.js';
import { BusinessService } from '../../../src/modules/businesses/services/business.service.js';
import { OwnerBusinessService } from '../../../src/modules/businesses/services/owner-business.service.js';
import { OpeningHoursService } from '../../../src/modules/opening-hours/services/opening-hours.service.js';
import { SessionCookie } from '../../../src/shared/http/session-cookie.js';
import { createRequireAuth } from '../../../src/shared/middlewares/require-auth.js';
import { createRequireBusinessOwner } from '../../../src/shared/middlewares/require-business-owner.js';
import { createRequireRole } from '../../../src/shared/middlewares/require-role.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';
import { InMemoryEmailService } from '../../support/in-memory-email.service.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';

const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';
const PANEL_URL = 'http://localhost:3002';

interface ErrorBody {
  error: { code: string; message: string; details: { path: string; message: string }[] };
}

async function startApi() {
  const store = new InMemoryBusinessStore();
  const storage = new InMemoryStorageService();
  const emailService = new InMemoryEmailService();
  const tokens = new JwtTokenService(SECRET, 60);
  const sessionCookie = new SessionCookie({ secure: false, sameSite: 'lax', maxAgeMs: 60_000 });
  const businessService = new BusinessService(store, new OpeningHoursService(), storage);
  const ownerBusinessService = new OwnerBusinessService(store, storage, {
    emailService,
    adminNotificationEmail: 'admin@example.com',
    panelUrl: PANEL_URL,
  });
  const adminBusinessService = new AdminBusinessService(store, storage, emailService, {
    panelUrl: PANEL_URL,
  });

  const server: Server = createApp({
    apiDocs: false,
    adminBusinessController: new AdminBusinessController(adminBusinessService),
    businessController: new BusinessController(businessService),
    ownerBusinessController: new OwnerBusinessController(ownerBusinessService),
    requireAuth: createRequireAuth(sessionCookie, tokens),
    requireOwnerRole: createRequireRole('owner', 'admin'),
    requireAdminRole: createRequireRole('admin'),
    requireBusinessOwner: createRequireBusinessOwner(businessService),
  }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;

  const asUser = (id: string, role: 'owner' | 'admin' | 'customer') =>
    `session=${tokens.sign({ id, role })}`;

  const send = (method: string, path: string, options: { cookie?: string; body?: unknown } = {}) =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(options.cookie ? { Cookie: options.cookie } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

  return {
    store,
    emailService,
    asUser,
    send,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

type Api = Awaited<ReturnType<typeof startApi>>;

describe('/api/admin/businesses', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
  });

  afterEach(() => api.close());

  it('returns 401 UNAUTHORIZED when unauthenticated', async () => {
    const list = await api.send('GET', '/admin/businesses');
    const approve = await api.send('POST', '/admin/businesses/panaderia/approve');
    const reject = await api.send('POST', '/admin/businesses/panaderia/reject', { body: {} });

    expect(list.status).toBe(401);
    expect(approve.status).toBe(401);
    expect(reject.status).toBe(401);
    expect(((await list.json()) as ErrorBody).error.code).toBe('UNAUTHORIZED');
  });

  it.each(['owner', 'customer'] as const)(
    'returns 403 FORBIDDEN when authenticated as %s',
    async (role) => {
      const cookie = api.asUser(`${role}-1`, role);
      const list = await api.send('GET', '/admin/businesses', { cookie });
      const approve = await api.send('POST', '/admin/businesses/panaderia/approve', { cookie });
      const reject = await api.send('POST', '/admin/businesses/panaderia/reject', {
        cookie,
        body: { reason: 'No autorizado' },
      });

      expect(list.status).toBe(403);
      expect(approve.status).toBe(403);
      expect(reject.status).toBe(403);
      expect(((await list.json()) as ErrorBody).error.code).toBe('FORBIDDEN');
    },
  );

  it('lists pending businesses by default and filters by status for admin', async () => {
    api.store.seed({
      ownerId: 'owner-1',
      slug: 'pendiente-1',
      name: 'Pendiente 1',
      approvalStatus: 'pending',
      createdAt: new Date('2026-12-08T09:00:00Z'),
      latitude: -28.7506,
      longitude: -58.6537,
      offersDelivery: true,
      paymentMethods: ['cash', 'card'],
      channels: [
        { type: 'whatsapp', value: '+5493794123456', isPublic: true },
        { type: 'instagram', value: 'pendiente.uno', isPublic: false },
      ],
    });
    api.store.seed({
      ownerId: 'owner-2',
      slug: 'aprobado-1',
      name: 'Aprobado 1',
      approvalStatus: 'approved',
      createdAt: new Date('2026-12-08T10:00:00Z'),
    });
    api.store.seed({
      ownerId: 'owner-3',
      slug: 'rechazado-1',
      name: 'Rechazado 1',
      approvalStatus: 'rejected',
      rejectionReason: 'Datos incompletos',
      createdAt: new Date('2026-12-08T11:00:00Z'),
    });

    const adminCookie = api.asUser('admin-1', 'admin');

    const pendingRes = await api.send('GET', '/admin/businesses', { cookie: adminCookie });
    const pendingBody = adminBusinessListResponseSchema.parse(await pendingRes.json());
    expect(pendingRes.status).toBe(200);
    expect(pendingBody.data.map((item) => item.slug)).toEqual(['pendiente-1']);
    expect(pendingBody.data[0]).toMatchObject({
      lat: -28.7506,
      lng: -58.6537,
      offersDelivery: true,
      paymentMethods: ['cash', 'card'],
      contactChannels: [
        { type: 'whatsapp', value: '+5493794123456', isPublic: true },
        { type: 'instagram', value: 'pendiente.uno', isPublic: false },
      ],
    });

    const approvedRes = await api.send('GET', '/admin/businesses?status=approved', {
      cookie: adminCookie,
    });
    const approvedBody = adminBusinessListResponseSchema.parse(await approvedRes.json());
    expect(approvedBody.data.map((item) => item.slug)).toEqual(['aprobado-1']);

    const rejectedRes = await api.send('GET', '/admin/businesses?status=rejected', {
      cookie: adminCookie,
    });
    const rejectedBody = adminBusinessListResponseSchema.parse(await rejectedRes.json());
    expect(rejectedBody.data.map((item) => item.slug)).toEqual(['rechazado-1']);
    expect(rejectedBody.data[0]?.rejectionReason).toBe('Datos incompletos');
  });

  it('hides newly created business from public API until admin approves it', async () => {
    const ownerCookie = api.asUser('owner-1', 'owner');
    const adminCookie = api.asUser('admin-1', 'admin');

    const created = await api.send('POST', '/businesses', {
      cookie: ownerCookie,
      body: { name: 'Panadería La Espiga', categorySlug: 'panaderia' },
    });
    expect(created.status).toBe(201);
    expect(await created.json()).toMatchObject({
      slug: 'panaderia-la-espiga',
      approvalStatus: 'pending',
      rejectionReason: null,
    });

    // Not visible publicly before approval
    const publicListBefore = await api.send('GET', '/businesses');
    expect(((await publicListBefore.json()) as { data: unknown[] }).data).toHaveLength(0);
    const publicDetailBefore = await api.send('GET', '/businesses/panaderia-la-espiga');
    expect(publicDetailBefore.status).toBe(404);

    // Admin approves
    const approveRes = await api.send('POST', '/admin/businesses/panaderia-la-espiga/approve', {
      cookie: adminCookie,
    });
    const approvedBody = adminBusinessActionResponseSchema.parse(await approveRes.json());
    expect(approveRes.status).toBe(200);
    expect(approvedBody.business.approvalStatus).toBe('approved');
    expect(approvedBody.business.rejectionReason).toBeNull();

    // Visible publicly after approval
    const publicListAfter = await api.send('GET', '/businesses');
    expect(((await publicListAfter.json()) as { data: { slug: string }[] }).data).toMatchObject([
      { slug: 'panaderia-la-espiga' },
    ]);
    const publicDetailAfter = await api.send('GET', '/businesses/panaderia-la-espiga');
    expect(publicDetailAfter.status).toBe(200);

    // 1 email to admin on create + 1 email to owner on approve
    expect(api.emailService.sent).toHaveLength(2);
    expect(api.emailService.sent[0]?.to).toBe('admin@example.com');
    expect(api.emailService.sent[1]?.to).toBe('owner-1@example.com');
  });

  it('rejects a business with trimmed reason, normalizes empty reason to null, and allows owner resubmission', async () => {
    const ownerCookie = api.asUser('owner-1', 'owner');
    const adminCookie = api.asUser('admin-1', 'admin');

    await api.send('POST', '/businesses', {
      cookie: ownerCookie,
      body: { name: 'Kiosco Central', categorySlug: 'kiosco' },
    });

    const rejectRes = await api.send('POST', '/admin/businesses/kiosco-central/reject', {
      cookie: adminCookie,
      body: { reason: '  Falta dirección aproximada  ' },
    });
    const rejectedBody = adminBusinessActionResponseSchema.parse(await rejectRes.json());
    expect(rejectRes.status).toBe(200);
    expect(rejectedBody.business.approvalStatus).toBe('rejected');
    expect(rejectedBody.business.rejectionReason).toBe('Falta dirección aproximada');

    // Empty reason string normalizes to null
    const rejectEmptyRes = await api.send('POST', '/admin/businesses/kiosco-central/reject', {
      cookie: adminCookie,
      body: { reason: '   ' },
    });
    const rejectedEmptyBody = adminBusinessActionResponseSchema.parse(await rejectEmptyRes.json());
    expect(rejectedEmptyBody.business.rejectionReason).toBeNull();

    // Owner edits rejected business -> resets to pending and clears rejectionReason
    const patchRes = await api.send('PATCH', '/businesses/kiosco-central', {
      cookie: ownerCookie,
      body: { description: 'Kiosco en esquina principal.' },
    });
    expect(patchRes.status).toBe(200);
    expect(await patchRes.json()).toMatchObject({
      approvalStatus: 'pending',
      rejectionReason: null,
    });
  });

  it('returns 404 BUSINESS_NOT_FOUND for unknown slug and 400 VALIDATION_ERROR for reason > 200 chars', async () => {
    const adminCookie = api.asUser('admin-1', 'admin');

    const approveNotFound = await api.send('POST', '/admin/businesses/no-existe/approve', {
      cookie: adminCookie,
    });
    expect(approveNotFound.status).toBe(404);
    expect(((await approveNotFound.json()) as ErrorBody).error.code).toBe('BUSINESS_NOT_FOUND');

    const rejectNotFound = await api.send('POST', '/admin/businesses/no-existe/reject', {
      cookie: adminCookie,
      body: {},
    });
    expect(rejectNotFound.status).toBe(404);
    expect(((await rejectNotFound.json()) as ErrorBody).error.code).toBe('BUSINESS_NOT_FOUND');

    api.store.seed({ ownerId: 'owner-1', slug: 'panaderia', approvalStatus: 'pending' });
    const tooLong = await api.send('POST', '/admin/businesses/panaderia/reject', {
      cookie: adminCookie,
      body: { reason: 'a'.repeat(201) },
    });
    expect(tooLong.status).toBe(400);
    expect(((await tooLong.json()) as ErrorBody).error.code).toBe('VALIDATION_ERROR');
  });
});
