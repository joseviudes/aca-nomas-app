// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createFixtureOpeningHoursAdapter,
  type OpeningHoursAdapter,
} from '../../../../../src/modules/opening-hours/api/opening-hours.api';
import { WEEKLY_HOURS_FIXTURE } from '../../../../../src/modules/opening-hours/api/opening-hours.fixtures';
import { useWeeklyHours } from '../../../../../src/modules/opening-hours/hooks/use-weekly-hours';
import { ApiError } from '../../../../../src/shared/api/api-error';

afterEach(() => {
  cleanup();
});

describe('useWeeklyHours', () => {
  it('loads weekly hours from the adapter and becomes ready', async () => {
    const adapter = createFixtureOpeningHoursAdapter(WEEKLY_HOURS_FIXTURE);
    const { result } = renderHook(() => useWeeklyHours(adapter));

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    expect(result.current.today).toBe(2);
    expect(result.current.days).toHaveLength(7);
    expect(result.current.isDirty).toBe(false);
  });

  it('handles load errors and recovers on retry', async () => {
    const getWeeklyHours = vi
      .fn<OpeningHoursAdapter['getWeeklyHours']>()
      .mockRejectedValueOnce(ApiError.network())
      .mockResolvedValueOnce(WEEKLY_HOURS_FIXTURE);

    const adapter: OpeningHoursAdapter = {
      getWeeklyHours,
      saveWeeklyHours: vi.fn(),
    };

    const { result } = renderHook(() => useWeeklyHours(adapter));

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.loadError).toContain('conectar con el servidor');

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });
    expect(getWeeklyHours).toHaveBeenCalledTimes(2);
  });

  it('transitions to empty state when the adapter returns no days', async () => {
    const adapter: OpeningHoursAdapter = {
      getWeeklyHours: vi.fn().mockResolvedValue({
        businessSlug: 'negocio-vacio',
        today: 1,
        days: [],
      }),
      saveWeeklyHours: vi.fn(),
    };

    const { result } = renderHook(() => useWeeklyHours(adapter));

    await waitFor(() => {
      expect(result.current.status).toBe('empty');
    });
    expect(result.current.days).toEqual([]);
  });

  it('edits days with toggle, update, add and remove shift actions', async () => {
    const adapter = createFixtureOpeningHoursAdapter(WEEKLY_HOURS_FIXTURE);
    const { result } = renderHook(() => useWeeklyHours(adapter));

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    // Domingo (7) empieza cerrado -> al encenderlo crea el primer turno por defecto.
    act(() => {
      result.current.toggleDay(7);
    });
    expect(result.current.isDirty).toBe(true);
    expect(result.current.days.find((day) => day.dayOfWeek === 7)?.shifts).toEqual([
      { opensAt: '09:00', closesAt: '18:00' },
    ]);

    // Sábado (6) tiene 1 turno (09:00-13:30) -> agregar 2.º turno sugiere 17:00-21:00.
    act(() => {
      result.current.addSecondShift(6);
    });
    expect(result.current.days.find((day) => day.dayOfWeek === 6)?.shifts).toEqual([
      { opensAt: '09:00', closesAt: '13:30' },
      { opensAt: '17:00', closesAt: '21:00' },
    ]);

    // Actualizar horario del 2.º turno del sábado y luego quitarlo.
    act(() => {
      result.current.updateShift(6, 1, 'opensAt', '18:00');
    });
    expect(result.current.days.find((day) => day.dayOfWeek === 6)?.shifts[1].opensAt).toBe('18:00');

    act(() => {
      result.current.removeSecondShift(6, 1);
    });
    expect(result.current.days.find((day) => day.dayOfWeek === 6)?.shifts).toHaveLength(1);
  });

  it('blocks saving when a day has overlapping shifts', async () => {
    const saveWeeklyHours = vi.fn<OpeningHoursAdapter['saveWeeklyHours']>();
    const adapter: OpeningHoursAdapter = {
      getWeeklyHours: vi.fn().mockResolvedValue(WEEKLY_HOURS_FIXTURE),
      saveWeeklyHours,
    };

    const { result } = renderHook(() => useWeeklyHours(adapter));

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    // Lunes (1) tiene 08:30-13:00 y 16:30-21:00 -> creamos superposición cambiando el cierre a 17:00.
    act(() => {
      result.current.updateShift(1, 0, 'closesAt', '17:00');
    });

    let saved = true;
    await act(async () => {
      saved = await result.current.save();
    });

    expect(saved).toBe(false);
    expect(saveWeeklyHours).not.toHaveBeenCalled();
    expect(result.current.dayErrors[1]).toContain('superponer');
    expect(result.current.saveError).toContain('Revisá los días');
  });

  it('saves normalized days and clears isDirty on success', async () => {
    const saveWeeklyHours = vi.fn<OpeningHoursAdapter['saveWeeklyHours']>(async (days) => ({
      ...WEEKLY_HOURS_FIXTURE,
      days,
    }));
    const adapter: OpeningHoursAdapter = {
      getWeeklyHours: vi.fn().mockResolvedValue(WEEKLY_HOURS_FIXTURE),
      saveWeeklyHours,
    };

    const { result } = renderHook(() => useWeeklyHours(adapter));

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    // Invertimos el orden de los dos turnos del lunes para verificar que se normalicen al guardar.
    act(() => {
      result.current.updateShift(1, 0, 'opensAt', '17:00');
      result.current.updateShift(1, 0, 'closesAt', '21:00');
      result.current.updateShift(1, 1, 'opensAt', '08:00');
      result.current.updateShift(1, 1, 'closesAt', '12:00');
    });

    let saved = false;
    await act(async () => {
      saved = await result.current.save();
    });

    expect(saved).toBe(true);
    expect(saveWeeklyHours).toHaveBeenCalledTimes(1);
    const savedMonday = saveWeeklyHours.mock.calls[0][0].find((day) => day.dayOfWeek === 1);
    expect(savedMonday?.shifts).toEqual([
      { opensAt: '08:00', closesAt: '12:00' },
      { opensAt: '17:00', closesAt: '21:00' },
    ]);
    expect(result.current.isDirty).toBe(false);
    expect(result.current.saveSuccess).toBe('Horario guardado.');
  });

  it('maps API errors when saving fails', async () => {
    const adapter: OpeningHoursAdapter = {
      getWeeklyHours: vi.fn().mockResolvedValue(WEEKLY_HOURS_FIXTURE),
      saveWeeklyHours: vi
        .fn()
        .mockRejectedValue(new ApiError(401, 'UNAUTHORIZED', 'Session expired')),
    };

    const { result } = renderHook(() => useWeeklyHours(adapter));

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    act(() => {
      result.current.toggleDay(7);
    });

    let saved = true;
    await act(async () => {
      saved = await result.current.save();
    });

    expect(saved).toBe(false);
    expect(result.current.saveError).toContain('sesión venció');
    expect(result.current.isDirty).toBe(true);
  });
});
