// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { categoryListFixture } from '@/modules/businesses/api/businesses.fixtures';
import {
  BusinessFiltersModal,
  type BusinessFiltersModalProps,
} from '@/modules/businesses/components/BusinessFiltersModal';

const categories = categoryListFixture().data;

function renderModal(overrides: Partial<BusinessFiltersModalProps> = {}) {
  const props: BusinessFiltersModalProps = {
    isOpen: true,
    onClose: vi.fn(),
    categories,
    openNow: false,
    isNearbyActive: false,
    isNearbyDisabled: false,
    isRetryingLocation: false,
    onApply: vi.fn(),
    ...overrides,
  };
  return { ...render(<BusinessFiltersModal {...props} />), props };
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('BusinessFiltersModal', () => {
  it('renders nothing when closed', () => {
    renderModal({ isOpen: false });

    expect(screen.queryByRole('dialog', { name: 'Filtros' })).toBeNull();
  });

  it('renders accessible dialog with Rubro button grid, Solo abiertos ahora switch, and Cerca mío switch', () => {
    renderModal({ category: 'cafeteria', openNow: true, isNearbyActive: true });

    const dialog = screen.getByRole('dialog', { name: 'Filtros' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');

    expect(
      screen.getByRole('button', { name: 'Todos los rubros' }).getAttribute('aria-pressed'),
    ).toBe('false');
    expect(screen.getByRole('button', { name: 'Cafetería' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(
      screen.getByRole('switch', { name: /Solo abiertos ahora/ }).getAttribute('aria-checked'),
    ).toBe('true');
    expect(
      screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ }).getAttribute('aria-checked'),
    ).toBe('true');
  });

  it('keeps changes in local draft until clicking "Ver resultados"', () => {
    const { props } = renderModal({ category: undefined, openNow: false, isNearbyActive: false });

    fireEvent.click(screen.getByRole('button', { name: 'Panadería' }));
    fireEvent.click(screen.getByRole('switch', { name: /Solo abiertos ahora/ }));
    fireEvent.click(screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ }));

    expect(props.onApply).not.toHaveBeenCalled();
    expect(props.onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Ver resultados' }));

    expect(props.onApply).toHaveBeenCalledTimes(1);
    expect(props.onApply).toHaveBeenCalledWith({
      category: 'panaderia',
      openNow: true,
      nearby: true,
    });
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('resets local draft on "Limpiar todo" and applies clean filters on "Ver resultados"', () => {
    const { props } = renderModal({ category: 'cafeteria', openNow: true, isNearbyActive: true });

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar todo' }));

    expect(props.onApply).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Todos los rubros' }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen.getByRole('switch', { name: /Solo abiertos ahora/ }).getAttribute('aria-checked'),
    ).toBe('false');
    expect(
      screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ }).getAttribute('aria-checked'),
    ).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'Ver resultados' }));

    expect(props.onApply).toHaveBeenCalledWith({
      category: undefined,
      openNow: false,
      nearby: false,
    });
  });

  it('respects disabled state for the nearby switch', () => {
    renderModal({ isNearbyDisabled: true });

    const disabledSwitch = screen.getByRole<HTMLButtonElement>('switch', {
      name: /Ordenar por «Cerca mío»/,
    });
    expect(disabledSwitch.disabled).toBe(true);
  });

  it('discards draft and closes on Escape or close button without calling onApply', () => {
    const { props } = renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Panadería' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar filtros' }));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(props.onApply).not.toHaveBeenCalled();
    expect(props.onClose).toHaveBeenCalledTimes(2);
  });
});
