// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyLinkButton } from '@/modules/businesses/components/CopyLinkButton';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('CopyLinkButton', () => {
  it('copies the full URL and clears the status notice after the timeout', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<CopyLinkButton path="/negocios/panaderia-la-espiga" />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copiar el enlace' }));
    });

    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/negocios/panaderia-la-espiga`,
    );
    expect(screen.getByRole('status').textContent).toBe('Enlace copiado');

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('shows an error notice when clipboard access fails', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<CopyLinkButton path="/negocios/panaderia-la-espiga" />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copiar el enlace' }));
    });

    expect(screen.getByRole('status').textContent).toBe(
      'No se pudo copiar. Copiá la dirección desde la barra del navegador.',
    );
  });

  it('applies accessible styles on the brand surface', () => {
    render(<CopyLinkButton path="/negocios/panaderia-la-espiga" surface="brand" />);

    const button = screen.getByRole('button', { name: 'Copiar el enlace' });
    const status = screen.getByRole('status');

    expect(button.className).toContain('border-paper');
    expect(button.className).toContain('text-paper');
    expect(button.className).toContain('w-full');
    expect(status.className).toContain('text-accent');
  });
});
