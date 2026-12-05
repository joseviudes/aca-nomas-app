// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import type { ChangeEvent, FormEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SEARCH_DEBOUNCE_MS, useSearchField } from '@/modules/businesses/hooks/use-search-field';

const replace = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

// En la app, la transición sigue pendiente hasta que llega la página nueva. Con replace simulado no
// llega nada, así que la prueba decide cuándo termina: startTransition la deja pendiente y
// finishNavigation la cierra.
const transition = vi.hoisted(() => ({ pending: false }));

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useTransition: () => [
      transition.pending,
      (action: () => void) => {
        transition.pending = true;
        action();
      },
    ],
  };
});

type Props = { search?: string; category?: string; openNow?: boolean };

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

function finishNavigation(rerender: (props: Props) => void, props: Props) {
  transition.pending = false;
  rerender(props);
}

function wait(ms = SEARCH_DEBOUNCE_MS) {
  act(() => vi.advanceTimersByTime(ms));
}

beforeEach(() => {
  vi.useFakeTimers();
  transition.pending = false;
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

  it('shows the search of the URL when the category changes from outside', () => {
    const { result, rerender } = renderSearchField({ search: 'pan', category: 'kiosco' });

    type(result, 'panes');
    // La pestaña "Panadería" conserva la búsqueda de la URL, no lo que quedó sin buscar.
    rerender({ search: 'pan', category: 'panaderia' });

    expect(result.current.value).toBe('pan');
  });

  it('is pending while the navigation it asked for has not arrived', () => {
    const { result, rerender } = renderSearchField();

    expect(result.current.isPending).toBe(false);

    type(result, 'pan');
    submit(result);

    expect(result.current.isPending).toBe(true);

    finishNavigation(rerender, { search: 'pan' });

    expect(result.current.isPending).toBe(false);
  });

  it('searches again when another navigation replaces the one it asked for', () => {
    const { result, rerender } = renderSearchField();

    type(result, 'pan');
    submit(result);
    // Un clic en la pestaña "Kiosco" le gana a la búsqueda: la URL llega sin q.
    finishNavigation(rerender, { category: 'kiosco' });

    // El campo muestra lo que dice la URL, no una búsqueda que no se hizo.
    expect(result.current.value).toBe('');

    type(result, 'pan');
    submit(result);

    expect(replace).toHaveBeenCalledTimes(2);
    expect(replace).toHaveBeenLastCalledWith('/?q=pan&rubro=kiosco', { scroll: false });
  });

  it('searches again when the navigation it asked for after the pause is replaced', () => {
    const { result, rerender } = renderSearchField();

    type(result, 'pan');
    wait();
    finishNavigation(rerender, { category: 'kiosco' });

    expect(result.current.value).toBe('');

    type(result, 'pan');
    submit(result);

    expect(replace).toHaveBeenCalledTimes(2);
    expect(replace).toHaveBeenLastCalledWith('/?q=pan&rubro=kiosco', { scroll: false });
  });

  it('searches again when the navigation it asked for ends without changing the URL', () => {
    const { result, rerender } = renderSearchField();

    type(result, 'pan');
    submit(result);
    finishNavigation(rerender, {});
    submit(result);

    expect(replace).toHaveBeenCalledTimes(2);
  });

  it('cancels the wait when unmounted', () => {
    const { result, unmount } = renderSearchField();

    type(result, 'pan');
    unmount();
    wait();

    expect(replace).not.toHaveBeenCalled();
  });

  it('keeps openNow when navigating after the pause', () => {
    const { result } = renderSearchField({ category: 'cafeteria', openNow: true });

    type(result, 'cafe');
    wait();

    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/?q=cafe&rubro=cafeteria&abierto=si', { scroll: false });
  });

  it('cancels the wait and syncs the URL search when openNow changes from outside', () => {
    const { result, rerender } = renderSearchField({ search: 'pan', openNow: false });

    type(result, 'panes');
    rerender({ search: 'pan', openNow: true });
    wait();

    expect(replace).not.toHaveBeenCalled();
    expect(result.current.value).toBe('pan');
  });
});
