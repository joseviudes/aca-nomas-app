import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/api-error';
import { defaultOpeningHoursAdapter, type OpeningHoursAdapter } from '../api/opening-hours.api';
import {
  copyDayToAll,
  createSecondShift,
  DEFAULT_FIRST_SHIFT,
  getOpeningHoursErrorMessage,
  MAX_SHIFTS_PER_DAY,
  normalizeWeeklyDays,
  validateWeeklyDays,
} from '../domain/weekly-hours';
import type { DayOfWeek, DaySchedule, Shift } from '../schemas/opening-hours.schema';

export type WeeklyHoursStatus = 'loading' | 'error' | 'empty' | 'ready';

function getErrorCode(error: unknown): string | null {
  return error instanceof ApiError ? error.code : null;
}

export function useWeeklyHours(adapter: OpeningHoursAdapter = defaultOpeningHoursAdapter) {
  const [status, setStatus] = useState<WeeklyHoursStatus>('loading');
  const [businessSlug, setBusinessSlug] = useState<string | null>(null);
  const [days, setDays] = useState<DaySchedule[]>([]);
  const [today, setToday] = useState<DayOfWeek | null>(null);
  const [dayErrors, setDayErrors] = useState<Partial<Record<DayOfWeek, string>>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const requestId = ++requestIdRef.current;

    adapter
      .getWeeklyHours()
      .then((data) => {
        if (cancelled || !isMountedRef.current || requestId !== requestIdRef.current) {
          return;
        }

        setDayErrors({});
        setIsDirty(false);

        if (data === null || data.days.length === 0) {
          setBusinessSlug(null);
          setToday(null);
          setDays([]);
          setStatus('empty');
          return;
        }

        setBusinessSlug(data.businessSlug);
        setToday(data.today);
        setDays(normalizeWeeklyDays(data.days));
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (cancelled || !isMountedRef.current || requestId !== requestIdRef.current) {
          return;
        }
        setLoadError(getOpeningHoursErrorMessage(getErrorCode(error)));
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [adapter, reloadCount]);

  const clearFeedback = useCallback(() => {
    setSaveError(null);
    setSaveSuccess(null);
  }, []);

  const clearDayError = useCallback((dayOfWeek: DayOfWeek) => {
    setDayErrors((prev) => {
      if (!(dayOfWeek in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[dayOfWeek];
      return next;
    });
  }, []);

  const toggleDay = useCallback(
    (dayOfWeek: DayOfWeek) => {
      clearFeedback();
      clearDayError(dayOfWeek);
      setIsDirty(true);
      setDays((prev) =>
        prev.map((day) => {
          if (day.dayOfWeek !== dayOfWeek) {
            return day;
          }
          return {
            dayOfWeek: day.dayOfWeek,
            shifts: day.shifts.length > 0 ? [] : [{ ...DEFAULT_FIRST_SHIFT }],
          };
        }),
      );
    },
    [clearDayError, clearFeedback],
  );

  const updateShift = useCallback(
    (dayOfWeek: DayOfWeek, shiftIndex: number, field: keyof Shift, value: string) => {
      clearFeedback();
      clearDayError(dayOfWeek);
      setIsDirty(true);
      setDays((prev) =>
        prev.map((day) => {
          if (day.dayOfWeek !== dayOfWeek) {
            return day;
          }
          return {
            dayOfWeek: day.dayOfWeek,
            shifts: day.shifts.map((shift, index) =>
              index === shiftIndex ? { ...shift, [field]: value } : shift,
            ),
          };
        }),
      );
    },
    [clearDayError, clearFeedback],
  );

  const addSecondShift = useCallback(
    (dayOfWeek: DayOfWeek) => {
      clearFeedback();
      clearDayError(dayOfWeek);
      setIsDirty(true);
      setDays((prev) =>
        prev.map((day) => {
          if (day.dayOfWeek !== dayOfWeek || day.shifts.length >= MAX_SHIFTS_PER_DAY) {
            return day;
          }
          const firstShift = day.shifts[0];
          const nextShift = firstShift ? createSecondShift(firstShift) : { ...DEFAULT_FIRST_SHIFT };
          return {
            dayOfWeek: day.dayOfWeek,
            shifts: [...day.shifts, nextShift],
          };
        }),
      );
    },
    [clearDayError, clearFeedback],
  );

  const removeSecondShift = useCallback(
    (dayOfWeek: DayOfWeek, shiftIndex: number) => {
      clearFeedback();
      clearDayError(dayOfWeek);
      setIsDirty(true);
      setDays((prev) =>
        prev.map((day) => {
          if (day.dayOfWeek !== dayOfWeek || day.shifts.length <= 1) {
            return day;
          }
          return {
            dayOfWeek: day.dayOfWeek,
            shifts: day.shifts.filter((_, index) => index !== shiftIndex),
          };
        }),
      );
    },
    [clearDayError, clearFeedback],
  );

  const applyCopyDayToAll = useCallback(
    (sourceDay: DayOfWeek) => {
      clearFeedback();
      setDayErrors({});
      setIsDirty(true);
      setDays((prev) => copyDayToAll(prev, sourceDay));
    },
    [clearFeedback],
  );

  const save = useCallback(async () => {
    if (businessSlug === null) {
      return false;
    }

    const errors = validateWeeklyDays(days);
    if (Object.keys(errors).length > 0) {
      setDayErrors(errors);
      setSaveError('Revisá los días marcados antes de guardar el horario.');
      setSaveSuccess(null);
      return false;
    }

    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      const normalized = normalizeWeeklyDays(days);
      const saved = await adapter.saveWeeklyHours(businessSlug, normalized);
      if (!isMountedRef.current) {
        return false;
      }

      setBusinessSlug(saved.businessSlug);
      setDays(normalizeWeeklyDays(saved.days));
      setToday(saved.today);
      setDayErrors({});
      setIsDirty(false);
      setSaveSuccess('Horario guardado.');
      return true;
    } catch (error) {
      if (!isMountedRef.current) {
        return false;
      }
      setSaveError(getOpeningHoursErrorMessage(getErrorCode(error)));
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsSaving(false);
      }
    }
  }, [adapter, businessSlug, days]);

  const retry = useCallback(() => {
    setStatus('loading');
    setLoadError(null);
    setSaveError(null);
    setSaveSuccess(null);
    setReloadCount((count) => count + 1);
  }, []);

  return {
    status,
    days,
    today,
    dayErrors,
    loadError,
    saveError,
    saveSuccess,
    isDirty,
    isSaving,
    toggleDay,
    updateShift,
    addSecondShift,
    removeSecondShift,
    applyCopyDayToAll,
    save,
    retry,
  };
}
