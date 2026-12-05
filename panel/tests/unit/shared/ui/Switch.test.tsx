// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Switch } from '../../../../src/shared/ui/Switch';

afterEach(() => {
  cleanup();
});

describe('Switch', () => {
  it('renders accessible switch role with aria-checked and calls onChange on click', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Switch checked={false} label="Hoy no abro" onChange={onChange} />);

    const toggle = screen.getByRole('switch', { name: 'Hoy no abro' });
    expect(toggle.getAttribute('aria-checked')).toBe('false');

    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledTimes(1);

    rerender(<Switch checked={true} label="Hoy no abro" onChange={onChange} />);
    expect(screen.getByRole('switch', { name: 'Hoy no abro' }).getAttribute('aria-checked')).toBe(
      'true',
    );
  });

  it('does not trigger onChange when disabled', () => {
    const onChange = vi.fn();
    render(<Switch checked={false} label="Pausar mi negocio" disabled onChange={onChange} />);

    const toggle = screen.getByRole('switch', { name: 'Pausar mi negocio' }) as HTMLButtonElement;
    expect(toggle.disabled).toBe(true);

    fireEvent.click(toggle);
    expect(onChange).not.toHaveBeenCalled();
  });
});
