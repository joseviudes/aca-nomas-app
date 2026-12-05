import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getWeeklyHours,
  saveWeeklyHours,
} from '../../../../../src/modules/opening-hours/api/opening-hours.api';
import { ApiError } from '../../../../../src/shared/api/api-error';
import {
  BUSINESS_DETAIL_RESPONSE_FIXTURE,
  OWNER_BUSINESSES_RESPONSE_FIXTURE,
  WEEKLY_HOURS_DATA_FIXTURE,
  WEEKLY_SCHEDULE_RESPONSE_FIXTURE,
} from '../opening-hours.test-fixtures';

const API_URL = 'http://localhost:3000/api';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function mockFetchSequence(responses: Array<Response | Error>) {
  const queue = [...responses];
  const fetchMock = vi.fn(() => {
    const next = queue.shift();
    if (!next) {
      return Promise.reject(new Error('Unexpected extra fetch call'));
    }
    return next instanceof Error ? Promise.reject(next) : Promise.resolve(next);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getWeeklyHours', () => {
  it('fetches GET /me/businesses then GET /businesses/:slug and returns normalized weekly hours', async () => {
    const fetchMock = mockFetchSequence([
      json(OWNER_BUSINESSES_RESPONSE_FIXTURE, 200),
      json(BUSINESS_DETAIL_RESPONSE_FIXTURE, 200),
    ]);

    const result = await getWeeklyHours();

    expect(result).toEqual(WEEKLY_HOURS_DATA_FIXTURE);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      `${API_URL}/me/businesses`,
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      `${API_URL}/businesses/${encodeURIComponent(WEEKLY_HOURS_DATA_FIXTURE.businessSlug)}`,
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      }),
    );
  });

  it('returns null without calling /businesses/:slug when the owner has no business yet', async () => {
    const fetchMock = mockFetchSequence([json({ data: [], page: 1, limit: 20, total: 0 }, 200)]);

    const result = await getWeeklyHours();

    expect(result).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/me/businesses`,
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('throws ApiError with BUSINESS_NOT_FOUND when /businesses/:slug responds 404', async () => {
    mockFetchSequence([
      json(OWNER_BUSINESSES_RESPONSE_FIXTURE, 200),
      json(
        {
          error: {
            code: 'BUSINESS_NOT_FOUND',
            message: 'No se encontró el negocio',
            details: [],
          },
        },
        404,
      ),
    ]);

    const error = await getWeeklyHours().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
  });

  it('throws ApiError with NETWORK_ERROR when fetch rejects', async () => {
    mockFetchSequence([new TypeError('Failed to fetch')]);

    const error = await getWeeklyHours().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  it('throws ApiError with INVALID_RESPONSE when the schedule payload does not match schema', async () => {
    mockFetchSequence([
      json(OWNER_BUSINESSES_RESPONSE_FIXTURE, 200),
      json(
        { slug: 'panaderia-la-esquina', schedule: { timezone: 'UTC', today: 9, days: [] } },
        200,
      ),
    ]);

    const error = await getWeeklyHours().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 200,
      code: 'INVALID_RESPONSE',
    });
  });
});

describe('saveWeeklyHours', () => {
  it('sends PUT /businesses/:slug/opening-hours with normalized days and returns validated data', async () => {
    const fetchMock = mockFetchSequence([json(WEEKLY_SCHEDULE_RESPONSE_FIXTURE, 200)]);

    const unsortedDays = [...WEEKLY_HOURS_DATA_FIXTURE.days].reverse();
    const result = await saveWeeklyHours('panaderia-la-esquina', unsortedDays);

    expect(result).toEqual(WEEKLY_HOURS_DATA_FIXTURE);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses/panaderia-la-esquina/opening-hours`,
      expect.objectContaining({
        method: 'PUT',
        credentials: 'include',
        body: JSON.stringify({ days: WEEKLY_HOURS_DATA_FIXTURE.days }),
      }),
    );
  });

  it('throws ApiError with VALIDATION_ERROR on 400', async () => {
    mockFetchSequence([
      json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Los datos enviados no son válidos',
            details: [],
          },
        },
        400,
      ),
    ]);

    const error = await saveWeeklyHours(
      'panaderia-la-esquina',
      WEEKLY_HOURS_DATA_FIXTURE.days,
    ).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  });

  it('throws ApiError with FORBIDDEN on 403', async () => {
    mockFetchSequence([
      json(
        {
          error: {
            code: 'FORBIDDEN',
            message: 'El negocio es de otro dueño',
            details: [],
          },
        },
        403,
      ),
    ]);

    const error = await saveWeeklyHours('otro-negocio', WEEKLY_HOURS_DATA_FIXTURE.days).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
  });

  it('throws ApiError with BUSINESS_NOT_FOUND on 404', async () => {
    mockFetchSequence([
      json(
        {
          error: {
            code: 'BUSINESS_NOT_FOUND',
            message: 'No se encontró el negocio',
            details: [],
          },
        },
        404,
      ),
    ]);

    const error = await saveWeeklyHours('inexistente', WEEKLY_HOURS_DATA_FIXTURE.days).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
  });

  it('throws ApiError with INVALID_RESPONSE when PUT returns malformed schedule', async () => {
    mockFetchSequence([json({ timezone: 'UTC', today: 2, days: [] }, 200)]);

    const error = await saveWeeklyHours(
      'panaderia-la-esquina',
      WEEKLY_HOURS_DATA_FIXTURE.days,
    ).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 200,
      code: 'INVALID_RESPONSE',
    });
  });
});
