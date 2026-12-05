// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OpenNowToggle } from '@/modules/businesses/components/OpenNowToggle';

const push = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('OpenNowToggle', () => {
  it('renders an unchecked switch by default', () => {
    render(<OpenNowToggle />);

    const toggle = screen.getByRole('switch', { name: 'Abierto ahora' });
    expect(toggle.getAttribute('aria-checked')).toBe('false');
  });

  it('renders a checked switch when openNow is true', () => {
    render(<OpenNowToggle openNow />);

    const toggle = screen.getByRole('switch', { name: 'Abierto ahora' });
    expect(toggle.getAttribute('aria-checked')).toBe('true');
  });

  it('activates ?abierto=si and resets pagination when clicked from inactive', () => {
    render(<OpenNowToggle openNow={false} />);

    fireEvent.click(screen.getByRole('switch', { name: 'Abierto ahora' }));

    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith('/?abierto=si', { scroll: false });
  });

  it('removes ?abierto=si when clicked from active', () => {
    render(<OpenNowToggle openNow />);

    fireEvent.click(screen.getByRole('switch', { name: 'Abierto ahora' }));

    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith('/', { scroll: false });
  });

  it('preserves category and search when toggling', () => {
    render(<OpenNowToggle openNow={false} category="cafeteria" search="cafe" />);

    fireEvent.click(screen.getByRole('switch', { name: 'Abierto ahora' }));

    expect(push).toHaveBeenCalledWith('/?q=cafe&rubro=cafeteria&abierto=si', { scroll: false });
  });

  it('keeps category and search when turning off openNow', () => {
    render(<OpenNowToggle openNow category="cafeteria" search="cafe" />);

    fireEvent.click(screen.getByRole('switch', { name: 'Abierto ahora' }));

    expect(push).toHaveBeenCalledWith('/?q=cafe&rubro=cafeteria', { scroll: false });
  });
});
