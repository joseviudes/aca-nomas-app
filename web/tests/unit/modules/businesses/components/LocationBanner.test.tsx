// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocationBanner } from '@/modules/businesses/components/LocationBanner';

afterEach(() => {
  cleanup();
});

describe('LocationBanner', () => {
  it.each(['idle', 'locating', 'granted'] as const)(
    'renders nothing when status is %s and not retrying',
    (status) => {
      const { container } = render(<LocationBanner status={status} onRequestLocation={vi.fn()} />);

      expect(container.firstChild).toBeNull();
    },
  );

  it('shows the denied copy and triggers onRequestLocation on button click', () => {
    const onRequestLocation = vi.fn();
    render(<LocationBanner status="denied" onRequestLocation={onRequestLocation} />);

    expect(screen.getByRole('complementary', { name: 'Ubicación' })).toBeTruthy();
    expect(screen.getByText('Activá tu ubicación para ver qué te queda cerca.')).toBeTruthy();
    expect(
      screen.getByText(
        'Mientras tanto, ves todos los negocios de Mantilla, con los abiertos primero.',
      ),
    ).toBeTruthy();

    const button = screen.getByRole('button', { name: 'Usar mi ubicación' });
    fireEvent.click(button);

    expect(onRequestLocation).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows the disabled retrying button and avoids layout jump when retrying', () => {
    render(<LocationBanner status="denied" isRetrying onRequestLocation={vi.fn()} />);

    const button = screen.getByRole('button', { name: 'Ubicando…' });
    expect(button.hasAttribute('disabled')).toBe(true);
  });

  it('shows browser guidance with role="status" after retrying a denied permission', () => {
    render(<LocationBanner status="denied" wasRetriedAfterDenial onRequestLocation={vi.fn()} />);

    expect(screen.getByRole('status').textContent).toContain('permiso de ubicación');
  });

  it('shows the error copy with retry button', () => {
    const onRequestLocation = vi.fn();
    render(<LocationBanner status="error" onRequestLocation={onRequestLocation} />);

    expect(screen.getByText('No pudimos obtener tu ubicación.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Usar mi ubicación' }));
    expect(onRequestLocation).toHaveBeenCalledTimes(1);
  });

  it('shows the unavailable copy without a retry button', () => {
    render(<LocationBanner status="unavailable" onRequestLocation={vi.fn()} />);

    expect(screen.getByText('Tu navegador no permite compartir la ubicación.')).toBeTruthy();
    expect(
      screen.getByText('Ves todos los negocios de Mantilla, con los abiertos primero.'),
    ).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
