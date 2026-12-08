import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../../src/app.js';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';
import { BusinessController } from '../../../src/modules/businesses/controllers/business.controller.js';
import { OwnerHoursController } from '../../../src/modules/businesses/controllers/owner-hours.controller.js';
import { BusinessService } from '../../../src/modules/businesses/services/business.service.js';
import { OwnerHoursService } from '../../../src/modules/businesses/services/owner-hours.service.js';
import { OpeningHoursService } from '../../../src/modules/opening-hours/services/opening-hours.service.js';
import { SessionCookie } from '../../../src/shared/http/session-cookie.js';
import { createRequireAuth } from '../../../src/shared/middlewares/require-auth.js';
import { createRequireBusinessOwner } from '../../../src/shared/middlewares/require-business-owner.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';

const storage = new InMemoryStorageService();

// Levanta la API real con una base en memoria compartida entre el panel y la ficha pública, y un
// reloj que la prueba mueve para cambiar de día.
const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';
// Martes 17/11/2026 a las 10:00 en Mantilla.
const TUESDAY_10 = '2026-11-17T13:00:00Z';

interface ErrorBody {
  error: { code: string; message: string; details: { path: string; message: string }[] };
}

type Shifts = { opensAt: string; closesAt: string }[];

function week(overrides: Record<number, Shifts> = {}) {
  return {
    days: [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => ({
      dayOfWeek,
      shifts: overrides[dayOfWeek] ?? [{ opensAt: '08:00', closesAt: '20:00' }],
    })),
  };
}

async function startApi() {
  const store = new InMemoryBusinessStore();
  store.seed({ ownerId: 'user-1', slug: 'panaderia' });
  store.seed({ ownerId: 'user-2', slug: 'kiosco' });

  const clock = { now: new Date(TUESDAY_10) };
  const openingHours = new OpeningHoursService(() => clock.now);
  const tokens = new JwtTokenService(SECRET, 60);
  const sessionCookie = new SessionCookie({ secure: false, sameSite: 'lax', maxAgeMs: 60_000 });
  const businessService = new BusinessService(store, openingHours, storage);
  const server: Server = createApp({
    businessController: new BusinessController(businessService),
    ownerHoursController: new OwnerHoursController(new OwnerHoursService(store, openingHours)),
    requireAuth: createRequireAuth(sessionCookie, tokens),
    requireBusinessOwner: createRequireBusinessOwner(businessService),
  }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;

  const owner = `session=${tokens.sign({ id: 'user-1', role: 'owner' })}`;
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
    clock,
    owner,
    send,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

type Api = Awaited<ReturnType<typeof startApi>>;

let api: Api;

beforeEach(async () => {
  api = await startApi();
});

afterEach(() => api.close());

// Las siete rutas piden sesión del dueño del negocio (US-14).
const ROUTES: [string, string, unknown?][] = [
  ['GET', '/businesses/panaderia/opening-hours'],
  ['PUT', '/businesses/panaderia/opening-hours', week()],
  ['GET', '/businesses/panaderia/status'],
  ['PUT', '/businesses/panaderia/closed-today'],
  ['DELETE', '/businesses/panaderia/closed-today'],
  ['PUT', '/businesses/panaderia/pause'],
  ['DELETE', '/businesses/panaderia/pause'],
];

describe('control de acceso', () => {
  it.each(ROUTES)('%s %s responde 401 UNAUTHORIZED sin sesión', async (method, path, body) => {
    const response = await api.send(method, path, { body });

    expect(response.status).toBe(401);
    expect(((await response.json()) as ErrorBody).error.code).toBe('UNAUTHORIZED');
  });

  it.each(ROUTES)(
    '%s %s responde 403 FORBIDDEN sobre el negocio de otro dueño',
    async (method, path, body) => {
      const other = path.replace('panaderia', 'kiosco');
      const response = await api.send(method, other, { cookie: api.owner, body });

      expect(response.status).toBe(403);
      expect(((await response.json()) as ErrorBody).error.code).toBe('FORBIDDEN');
      expect(api.store.bySlug('kiosco')).toMatchObject({
        isPaused: false,
        closedTodayDate: null,
        shifts: [],
      });
    },
  );

  it.each(ROUTES)(
    '%s %s responde 404 BUSINESS_NOT_FOUND si no existe',
    async (method, path, body) => {
      const response = await api.send(method, path.replace('panaderia', 'no-existe'), {
        cookie: api.owner,
        body,
      });

      expect(response.status).toBe(404);
      expect(((await response.json()) as ErrorBody).error.code).toBe('BUSINESS_NOT_FOUND');
    },
  );
});

describe('GET /api/businesses/:slug/opening-hours (US-21)', () => {
  it('returns the weekly schedule (200) for a pending or rejected business even though public detail returns 404', async () => {
    api.store.seed({
      ownerId: 'user-1',
      slug: 'pendiente',
      approvalStatus: 'pending',
      shifts: [{ dayOfWeek: 1, opensAt: '09:00', closesAt: '13:00' }],
    });
    api.store.seed({
      ownerId: 'user-1',
      slug: 'rechazado',
      approvalStatus: 'rejected',
      rejectionReason: 'Faltan horarios',
    });

    // La ficha pública oculta negocios pendientes y rechazados.
    expect((await api.send('GET', '/businesses/pendiente')).status).toBe(404);
    expect((await api.send('GET', '/businesses/rechazado')).status).toBe(404);

    const pendingRes = await api.send('GET', '/businesses/pendiente/opening-hours', {
      cookie: api.owner,
    });
    expect(pendingRes.status).toBe(200);
    expect(await pendingRes.json()).toMatchObject({
      timezone: 'America/Argentina/Buenos_Aires',
      today: 2,
      days: [
        { dayOfWeek: 1, shifts: [{ opensAt: '09:00', closesAt: '13:00' }] },
        { dayOfWeek: 2, shifts: [] },
        { dayOfWeek: 3, shifts: [] },
        { dayOfWeek: 4, shifts: [] },
        { dayOfWeek: 5, shifts: [] },
        { dayOfWeek: 6, shifts: [] },
        { dayOfWeek: 7, shifts: [] },
      ],
    });

    const rejectedRes = await api.send('GET', '/businesses/rechazado/opening-hours', {
      cookie: api.owner,
    });
    expect(rejectedRes.status).toBe(200);
    expect(await rejectedRes.json()).toMatchObject({
      timezone: 'America/Argentina/Buenos_Aires',
      today: 2,
      days: [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => ({ dayOfWeek, shifts: [] })),
    });
  });
});

describe('PUT /api/businesses/:slug/opening-hours (US-21)', () => {
  const save = (body: unknown) =>
    api.send('PUT', '/businesses/panaderia/opening-hours', { cookie: api.owner, body });

  it('guarda el horario (200) y lo devuelve como lo muestra la ficha', async () => {
    const response = await save(week({ 7: [] }));

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      timezone: 'America/Argentina/Buenos_Aires',
      today: 2,
      days: [
        { dayOfWeek: 1, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
        { dayOfWeek: 2, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
        { dayOfWeek: 3, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
        { dayOfWeek: 4, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
        { dayOfWeek: 5, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
        { dayOfWeek: 6, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
        { dayOfWeek: 7, shifts: [] },
      ],
    });
  });

  it('lo guardado se ve en la ficha pública: schedule y estado', async () => {
    await save(
      week({
        2: [
          { opensAt: '08:00', closesAt: '12:00' },
          { opensAt: '16:00', closesAt: '20:00' },
        ],
      }),
    );

    const detail = (await (await api.send('GET', '/businesses/panaderia')).json()) as {
      status: { state: string; closesAt: string };
      schedule: { days: { shifts: unknown[] }[] };
    };

    expect(detail.schedule.days[1]?.shifts).toHaveLength(2);
    // Martes 10:00: dentro del turno de la mañana, que cierra a las 12:00 (15:00 UTC).
    expect(detail.status).toMatchObject({ state: 'open', closesAt: '2026-11-17T15:00:00.000Z' });
  });

  it('reemplaza el horario anterior', async () => {
    await save(week());
    await save(week({ 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] }));

    expect(api.store.bySlug('panaderia')?.shifts).toEqual([]);
  });

  it.each([
    [
      'dos turnos que se superponen',
      week({
        3: [
          { opensAt: '08:00', closesAt: '13:00' },
          { opensAt: '12:00', closesAt: '20:00' },
        ],
      }),
      'body.days.2.shifts',
    ],
    [
      'tres turnos en un día',
      week({
        3: [
          { opensAt: '06:00', closesAt: '08:00' },
          { opensAt: '10:00', closesAt: '12:00' },
          { opensAt: '16:00', closesAt: '20:00' },
        ],
      }),
      'body.days.2.shifts',
    ],
    [
      'un nocturno que pisa a otro turno del mismo día',
      week({
        5: [
          { opensAt: '19:00', closesAt: '03:00' },
          { opensAt: '22:00', closesAt: '23:00' },
        ],
      }),
      'body.days.4.shifts',
    ],
    [
      'una hora que no es HH:mm',
      week({ 1: [{ opensAt: '8:00', closesAt: '12:00' }] }),
      'body.days.0.shifts.0.opensAt',
    ],
    ['solo 6 días', { days: week().days.slice(0, 6) }, 'body.days'],
  ])('responde 400 VALIDATION_ERROR con %s y no guarda nada', async (_name, body, path) => {
    const response = await save(body);
    const parsed = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(parsed.error.code).toBe('VALIDATION_ERROR');
    expect(parsed.error.details.map((detail) => detail.path)).toEqual([path]);
    expect(api.store.bySlug('panaderia')?.shifts).toEqual([]);
  });

  it('acepta un turno que cruza la medianoche', async () => {
    const response = await save(week({ 5: [{ opensAt: '19:00', closesAt: '03:00' }] }));

    expect(response.status).toBe(200);
  });
});

describe('GET /api/businesses/:slug/status (US-25)', () => {
  const status = async () =>
    (await api.send('GET', '/businesses/panaderia/status', { cookie: api.owner })).json();

  it('sin horario figura cerrado por no_hours', async () => {
    expect(await status()).toEqual({
      state: 'closed',
      reason: 'no_hours',
      closesAt: null,
      nextOpeningAt: null,
      isPaused: false,
      closedToday: false,
    });
  });

  it('con horario figura abierto, con la hora de cierre', async () => {
    api.store.seed({
      ownerId: 'user-1',
      slug: 'abierto',
      shifts: [{ dayOfWeek: 2, opensAt: '08:00', closesAt: '20:00' }],
    });
    const response = await api.send('GET', '/businesses/abierto/status', { cookie: api.owner });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      state: 'open',
      reason: 'within_hours',
      closesAt: '2026-11-17T23:00:00.000Z',
    });
  });
});

describe('"hoy no abro" (US-23)', () => {
  const closedToday = (method: 'PUT' | 'DELETE') =>
    api.send(method, '/businesses/panaderia/closed-today', { cookie: api.owner });

  beforeEach(async () => {
    await api.send('PUT', '/businesses/panaderia/opening-hours', {
      cookie: api.owner,
      body: week(),
    });
  });

  it('PUT marca hoy (200) y la ficha pública figura closed_today', async () => {
    const response = await closedToday('PUT');

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      state: 'closed_today',
      reason: 'closed_today',
      closedToday: true,
    });
    expect(api.store.bySlug('panaderia')?.closedTodayDate).toBe('2026-11-17');

    const detail = (await (await api.send('GET', '/businesses/panaderia')).json()) as {
      status: { state: string };
    };
    expect(detail.status.state).toBe('closed_today');
  });

  it('DELETE lo deshace (204, sin cuerpo)', async () => {
    await closedToday('PUT');
    const response = await closedToday('DELETE');

    expect(response.status).toBe(204);
    expect(await response.text()).toBe('');
    expect(api.store.bySlug('panaderia')?.closedTodayDate).toBeNull();
  });

  it('DELETE sin marca también responde 204', async () => {
    expect((await closedToday('DELETE')).status).toBe(204);
  });

  it('al día siguiente el negocio vuelve a su horario sin que el dueño haga nada', async () => {
    await closedToday('PUT');
    api.clock.now = new Date('2026-11-18T13:00:00Z');

    const response = await api.send('GET', '/businesses/panaderia/status', { cookie: api.owner });

    expect(await response.json()).toMatchObject({ state: 'open', closedToday: false });
  });
});

describe('pausa (US-24)', () => {
  const pause = (method: 'PUT' | 'DELETE') =>
    api.send(method, '/businesses/panaderia/pause', { cookie: api.owner });

  beforeEach(async () => {
    await api.send('PUT', '/businesses/panaderia/opening-hours', {
      cookie: api.owner,
      body: week(),
    });
  });

  it('PUT pausa (200) y nunca figura abierto, ni en la ficha ni en el listado', async () => {
    const response = await pause('PUT');

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      state: 'paused',
      reason: 'paused',
      isPaused: true,
    });

    const detail = (await (await api.send('GET', '/businesses/panaderia')).json()) as {
      status: { state: string };
    };
    expect(detail.status.state).toBe('paused');

    const list = (await (await api.send('GET', '/businesses?openNow=true')).json()) as {
      data: { slug: string }[];
    };
    expect(list.data.map((business) => business.slug)).not.toContain('panaderia');
  });

  it('DELETE reactiva (204) y vuelve al horario', async () => {
    await pause('PUT');
    const response = await pause('DELETE');

    expect(response.status).toBe(204);
    const status = await api.send('GET', '/businesses/panaderia/status', { cookie: api.owner });
    expect(await status.json()).toMatchObject({ state: 'open', isPaused: false });
  });

  it('la pausa no vence al cambiar el día', async () => {
    await pause('PUT');
    api.clock.now = new Date('2026-11-24T13:00:00Z');

    const status = await api.send('GET', '/businesses/panaderia/status', { cookie: api.owner });
    expect(await status.json()).toMatchObject({ state: 'paused' });
  });
});
