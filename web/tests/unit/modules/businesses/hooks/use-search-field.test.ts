// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import type { ChangeEvent, FormEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSearchField } from '@/modules/businesses/hooks/use-search-field';

const push = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

const changeEvent = (value: string) => ({ target: { value } }) as ChangeEvent<HTMLInputElement>;
const submitEvent = () => ({ preventDefault: vi.fn() }) as unknown as FormEvent<HTMLFormElement>;

describe('useSearchField', () => {
  it('updates local value while typing without triggering automatic debounced navigation', () => {
    const { result } = renderHook(() => useSearchField({}));

    act(() => result.current.onChange(changeEvent('cafe')));
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.value).toBe('cafe');
    expect(push).not.toHaveBeenCalled();
  });

  it('navigates with router.push on submit preserving locality, category, and openNow', () => {
    const { result } = renderHook(() =>
      useSearchField({ locality: 'goya', category: 'cafeteria', openNow: true }),
    );

    act(() => result.current.onChange(changeEvent('  puerto  ')));
    const event = submitEvent();
    act(() => result.current.onSubmit(event));

    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith('/?locality=goya&q=puerto&rubro=cafeteria&abierto=si');
  });

  it('clears the query param when submitting an empty value', () => {
    const { result } = renderHook(() => useSearchField({ search: 'pan', locality: 'mantilla' }));

    act(() => result.current.onClear());
    expect(result.current.value).toBe('');
    expect(push).not.toHaveBeenCalled();

    act(() => result.current.onSubmit(submitEvent()));
    expect(push).toHaveBeenCalledWith('/?locality=mantilla');
  });

  it('syncs the field value when search prop changes from outside', () => {
    const { result, rerender } = renderHook(
      ({ search }: { search?: string }) => useSearchField({ search }),
      { initialProps: { search: 'cafe' as string | undefined } },
    );

    expect(result.current.value).toBe('cafe');

    rerender({ search: undefined });
    expect(result.current.value).toBe('');

    rerender({ search: 'pan' });
    expect(result.current.value).toBe('pan');
  });
});
