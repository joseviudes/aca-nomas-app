import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  loadOwnerStatus,
  markClosedToday,
  pauseBusiness,
  reactivateBusiness,
  undoClosedToday,
} from '../../../../../src/modules/business-status/api/business-status.api';
import type { OwnerBusinessStatus } from '../../../../../src/modules/business-status/schemas/business-status.schema';
import { ApiError } from '../../../../../src/shared/api/api-error';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const openStatus: OwnerBusinessStatus = {
  state: 'open',
  reason: 'within_hours',
  closesAt: '2026-11-17T23:00:00.000Z',
  nextOpeningAt: null,
  isPaused: false,
  closedToday: false,
};

const closedTodayStatus: OwnerBusinessStatus = {
  state: 'closed_today',
  reason: 'closed_today',
  closesAt: null,
  nextOpeningAt: '2026-11-18T11:00:00.000Z',
  isPaused: false,
  closedToday: true,
};

const pausedStatus: OwnerBusinessStatus = {
  state: 'paused',
  reason: 'paused',
  closesAt: null,
  nextOpeningAt: null,
  isPaused: true,
  closedToday: false,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('business-status.api', () => {
  it('returns null without calling /status when owner has no business', async () => {
    const fetchMock = vi.fn<typeof fetch>(() =>
      Promise.resolve(json({ data: [], page: 1, limit: 20, total: 0 })),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await loadOwnerStatus();

    expect(result).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toMatch(/\/me\/businesses$/);
  });

  it('loads owner business summary and current status', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        json({
          data: [{ slug: 'panaderia-la-espiga', name: 'Panadería La Espiga' }],
          page: 1,
          limit: 20,
          total: 1,
        }),
      )
      .mockResolvedValueOnce(json(openStatus));
    vi.stubGlobal('fetch', fetchMock);

    const result = await loadOwnerStatus();

    expect(result).toEqual({
      business: {
        slug: 'panaderia-la-espiga',
        name: 'Panadería La Espiga',
        approvalStatus: 'approved',
        rejectionReason: null,
      },
      status: openStatus,
    });
    expect(String(fetchMock.mock.calls[1]?.[0])).toMatch(
      /\/businesses\/panaderia-la-espiga\/status$/,
    );
  });

  it('sends PUT /closed-today and returns updated status', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(json(closedTodayStatus)));
    vi.stubGlobal('fetch', fetchMock);

    const status = await markClosedToday('panaderia-la-espiga');

    expect(status).toEqual(closedTodayStatus);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/businesses\/panaderia-la-espiga\/closed-today$/),
      expect.objectContaining({ method: 'PUT' }),
    );
  });

  it('sends DELETE /closed-today (204) and re-fetches GET /status', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(json(openStatus));
    vi.stubGlobal('fetch', fetchMock);

    const status = await undoClosedToday('panaderia-la-espiga');

    expect(status).toEqual(openStatus);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: 'DELETE' });
    expect(String(fetchMock.mock.calls[1]?.[0])).toMatch(
      /\/businesses\/panaderia-la-espiga\/status$/,
    );
  });

  it('sends PUT /pause and returns paused status', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(json(pausedStatus)));
    vi.stubGlobal('fetch', fetchMock);

    const status = await pauseBusiness('panaderia-la-espiga');

    expect(status).toEqual(pausedStatus);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/businesses\/panaderia-la-espiga\/pause$/),
      expect.objectContaining({ method: 'PUT' }),
    );
  });

  it('sends DELETE /pause (204) and re-fetches GET /status', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(json(closedTodayStatus));
    vi.stubGlobal('fetch', fetchMock);

    const status = await reactivateBusiness('panaderia-la-espiga');

    expect(status).toEqual(closedTodayStatus);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: 'DELETE' });
    expect(String(fetchMock.mock.calls[1]?.[0])).toMatch(
      /\/businesses\/panaderia-la-espiga\/status$/,
    );
  });

  it('propagates ApiError when re-fetch after DELETE fails or response is invalid', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 204 }))
        .mockResolvedValueOnce(
          json({ error: { code: 'FORBIDDEN', message: 'Otro dueño', details: [] } }, 403),
        ),
    );

    await expect(reactivateBusiness('otro-negocio')).rejects.toMatchObject({
      name: 'ApiError',
      code: 'FORBIDDEN',
      status: 403,
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(json({ state: 'unknown' }, 200))),
    );
    await expect(pauseBusiness('panaderia-la-espiga')).rejects.toBeInstanceOf(ApiError);
  });
});
