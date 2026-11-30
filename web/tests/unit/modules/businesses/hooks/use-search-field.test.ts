// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import type { ChangeEvent, FormEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SEARCH_DEBOUNCE_MS, useSearchField } from '@/modules/businesses/hooks/use-search-field';

const replace = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

type Props = { search?: string; category?: string };

function renderSearchField(props: Props = {}) {
  return renderHook((current: Props) => useSearchField(current), { initialProps: props });
}

type Field = ReturnType<typeof useSearchField>;

function type(result: { current: Field }, value: string) {
  act(() => result.current.onChange({ target: { value } } as ChangeEvent<HTMLInputElement>));
}

function submit(result: { current: Field }) {
  const preventDefault = vi.fn();
  act(() => result.current.onSubmit({ preventDefault } as unknown as FormEvent<HTMLFormElement>));
  return preventDefault;
}

function wait(ms = SEARCH_DEBOUNCE_MS) {
  act(() => vi.advanceTimersByTime(ms));
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('useSearchField', () => {
  it('starts with the search of the URL', () => {
    const { result } = renderSearchField({ search: 'pan' });

    expect(result.current.value).toBe('pan');
  });

  it('does not navigate before the pause', () => {
    const { result } = renderSearchField();

    type(result, 'cafe');
    wait(SEARCH_DEBOUNCE_MS - 1);

    expect(replace).not.toHaveBeenCalled();
  });

  it('navigates once after the pause, to the first page and with the category', () => {
    const { result } = renderSearchField({ category: 'cafeteria' });

    type(result, 'cafe');
    wait();

    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/?q=cafe&rubro=cafeteria', { scroll: false });
  });

  it('restarts the wait with each key', () => {
    const { result } = renderSearchField();

    type(result, 'ca');
    wait(SEARCH_DEBOUNCE_MS - 100);
    type(result, 'caf');
    wait(SEARCH_DEBOUNCE_MS - 100);

    expect(replace).not.toHaveBeenCalled();

    wait(100);

    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/?q=caf', { scroll: false });
  });

  it.each([
    ['the same text as the URL', 'pan', ' pan '],
    ['only spaces without a search', undefined, '   '],
  ])('does not navigate for %s', (_case, search, input) => {
    const { result } = renderSearchField({ search });

    type(result, input);
    wait();

    expect(replace).not.toHaveBeenCalled();
  });

  it('navigates right away on submit and cancels the wait', () => {
    const { result } = renderSearchField();

    type(result, 'pan');
    const preventDefault = submit(result);

    expect(preventDefault).toHaveBeenCalled();
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/?q=pan', { scroll: false });

    wait();

    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('shows a search that changes from outside', () => {
    const { result, rerender } = renderSearchField({ search: 'pan' });

    rerender({ search: undefined });

    expect(result.current.value).toBe('');
  });

  it('keeps typing when the search it asked for arrives late', () => {
    const { result, rerender } = renderSearchField();

    type(result, 'caf');
    wait();
    type(result, 'cafe');
    rerender({ search: 'caf' });

    expect(result.current.value).toBe('cafe');

    wait();

    expect(replace).toHaveBeenLastCalledWith('/?q=cafe', { scroll: false });
  });

  it('cancels the wait when the category changes from outside', () => {
    const { result, rerender } = renderSearchField({ category: 'kiosco' });

    type(result, 'pan');
    rerender({ category: 'panaderia' });
    wait();

    expect(replace).not.toHaveBeenCalled();
  });

  it('cancels the wait when unmounted', () => {
    const { result, unmount } = renderSearchField();

    type(result, 'pan');
    unmount();
    wait();

    expect(replace).not.toHaveBeenCalled();
  });
});
