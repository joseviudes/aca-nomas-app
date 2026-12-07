import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../../src/app.js';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';
import { FavoriteController } from '../../../src/modules/favorites/controllers/favorite.controller.js';
import { favoriteListResponseSchema } from '../../../src/modules/favorites/schemas/favorite.schema.js';
import { FavoriteService } from '../../../src/modules/favorites/services/favorite.service.js';
import { OpeningHoursService } from '../../../src/modules/opening-hours/services/opening-hours.service.js';
import { SessionCookie } from '../../../src/shared/http/session-cookie.js';
import { createRequireAuth } from '../../../src/shared/middlewares/require-auth.js';
import type {
  FavoriteBusinessEntry,
  FavoritePage,
  FavoriteRecord,
  FavoriteRepository,
} from '../../../src/shared/ports/favorite.repository.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';

const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';
const TIMEZONE = 'America/Argentina/Buenos_Aires';
const TUESDAY_10_AM = new Date('2026-11-17T13:00:00Z');

interface ErrorBody {
  error: { code: string; message: string; details: unknown[] };
}

class InMemoryFavoriteRepository implements FavoriteRepository {
  private readonly saved = new Map<
    string,
    { businessId: string; businessSlug: string; createdAt: Date }
  >();
  private tick = 0;

  constructor(
    private readonly businesses: ReadonlyMap<string, { id: string; entry: FavoriteBusinessEntry }>,
  ) {}

  findPageByUserId(
    userId: string,
    { skip, take }: { skip: number; take: number },
  ): Promise<FavoritePage> {
    const items = [...this.saved.entries()]
      .filter(([key]) => key.startsWith(`${userId}:`))
      .map(([, value]) => value)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(({ businessSlug, createdAt }) => {
        const found = this.businesses.get(businessSlug);
        if (!found) throw new Error(`Unknown business ${businessSlug}`);
        return { ...found.entry, savedAt: createdAt };
      });
    return Promise.resolve({ items: items.slice(skip, skip + take), total: items.length });
  }

  findBusinessIdBySlug(slug: string): Promise<string | null> {
    return Promise.resolve(this.businesses.get(slug)?.id ?? null);
  }

  upsert(userId: string, businessId: string, businessSlug: string): Promise<FavoriteRecord> {
    const key = `${userId}:${businessId}`;
    const existing = this.saved.get(key);
    if (existing) {
      return Promise.resolve({
        businessSlug: existing.businessSlug,
        createdAt: existing.createdAt,
      });
    }
    const createdAt = new Date(Date.UTC(2026, 10, 17, 13, 0, this.tick++));
    this.saved.set(key, { businessId, businessSlug, createdAt });
    return Promise.resolve({ businessSlug, createdAt });
  }

  remove(userId: string, businessId: string): Promise<void> {
    this.saved.delete(`${userId}:${businessId}`);
    return Promise.resolve();
  }
}

function makeEntry(slug: string, name: string): FavoriteBusinessEntry {
  return {
    slug,
    name,
    photoKey: null,
    category: { slug: 'panaderia', name: 'Panadería' },
    locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
    openingHours: {
      isPaused: false,
      closedTodayDate: null,
      shifts: [{ dayOfWeek: 2, opensAt: '07:00', closesAt: '13:00' }],
    },
    timezone: TIMEZONE,
    offersDelivery: true,
    ratingAverage: 4.5,
    ratingCount: 2,
    savedAt: TUESDAY_10_AM,
  };
}

async function startApi() {
  const repository = new InMemoryFavoriteRepository(
    new Map([
      [
        'panaderia-la-espiga',
        { id: 'biz-1', entry: makeEntry('panaderia-la-espiga', 'Panadería La Espiga') },
      ],
      [
        'almacen-don-pedro',
        { id: 'biz-2', entry: makeEntry('almacen-don-pedro', 'Almacén Don Pedro') },
      ],
    ]),
  );
  const tokens = new JwtTokenService(SECRET, 60);
  const sessionCookie = new SessionCookie({ secure: false, sameSite: 'lax', maxAgeMs: 60_000 });
  const favoriteController = new FavoriteController(
    new FavoriteService(
      repository,
      new OpeningHoursService(() => TUESDAY_10_AM),
      new InMemoryStorageService(),
    ),
  );
  const server: Server = createApp({
    apiDocs: false,
    favoriteController,
    requireAuth: createRequireAuth(sessionCookie, tokens),
  }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;

  const asCustomer = (id = 'customer-1') => `session=${tokens.sign({ id, role: 'customer' })}`;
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
    asCustomer,
    send,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

describe('/api/favorites routes', () => {
  let api: Awaited<ReturnType<typeof startApi>>;

  beforeEach(async () => {
    api = await startApi();
  });

  afterEach(() => api.close());

  it('requires authentication on GET, POST and DELETE', async () => {
    expect((await api.send('GET', '/favorites')).status).toBe(401);
    expect(
      (await api.send('POST', '/favorites', { body: { businessSlug: 'panaderia-la-espiga' } }))
        .status,
    ).toBe(401);
    expect((await api.send('DELETE', '/favorites/panaderia-la-espiga')).status).toBe(401);
  });

  it('adds favorites idempotently, lists newest first, and removes idempotently', async () => {
    const cookie = api.asCustomer();

    const firstAdd = await api.send('POST', '/favorites', {
      cookie,
      body: { businessSlug: 'panaderia-la-espiga' },
    });
    expect(firstAdd.status).toBe(201);
    const firstBody = (await firstAdd.json()) as { businessSlug: string; createdAt: string };
    expect(firstBody.businessSlug).toBe('panaderia-la-espiga');

    const repeatAdd = await api.send('POST', '/favorites', {
      cookie,
      body: { businessSlug: 'panaderia-la-espiga' },
    });
    expect(repeatAdd.status).toBe(201);
    expect(await repeatAdd.json()).toEqual(firstBody);

    const secondAdd = await api.send('POST', '/favorites', {
      cookie,
      body: { businessSlug: 'almacen-don-pedro' },
    });
    expect(secondAdd.status).toBe(201);

    const listResponse = await api.send('GET', '/favorites?page=1&limit=10', { cookie });
    expect(listResponse.status).toBe(200);
    const list = favoriteListResponseSchema.parse(await listResponse.json());
    expect(list.total).toBe(2);
    expect(list.data.map((item) => item.slug)).toEqual([
      'almacen-don-pedro',
      'panaderia-la-espiga',
    ]);

    const removeFirst = await api.send('DELETE', '/favorites/almacen-don-pedro', { cookie });
    expect(removeFirst.status).toBe(204);

    const removeAgain = await api.send('DELETE', '/favorites/almacen-don-pedro', { cookie });
    expect(removeAgain.status).toBe(204);

    const afterRemove = favoriteListResponseSchema.parse(
      await (await api.send('GET', '/favorites', { cookie })).json(),
    );
    expect(afterRemove.data.map((item) => item.slug)).toEqual(['panaderia-la-espiga']);
  });

  it('returns 404 BUSINESS_NOT_FOUND when business slug does not exist', async () => {
    const cookie = api.asCustomer();

    const addResponse = await api.send('POST', '/favorites', {
      cookie,
      body: { businessSlug: 'no-existe' },
    });
    expect(addResponse.status).toBe(404);
    expect(((await addResponse.json()) as ErrorBody).error.code).toBe('BUSINESS_NOT_FOUND');

    const deleteResponse = await api.send('DELETE', '/favorites/no-existe', { cookie });
    expect(deleteResponse.status).toBe(404);
    expect(((await deleteResponse.json()) as ErrorBody).error.code).toBe('BUSINESS_NOT_FOUND');
  });

  it('returns 400 VALIDATION_ERROR for invalid body or pagination query', async () => {
    const cookie = api.asCustomer();

    const badBody = await api.send('POST', '/favorites', {
      cookie,
      body: { businessSlug: '   ' },
    });
    expect(badBody.status).toBe(400);
    expect(((await badBody.json()) as ErrorBody).error.code).toBe('VALIDATION_ERROR');

    const badQuery = await api.send('GET', '/favorites?limit=500', { cookie });
    expect(badQuery.status).toBe(400);
    expect(((await badQuery.json()) as ErrorBody).error.code).toBe('VALIDATION_ERROR');
  });
});
