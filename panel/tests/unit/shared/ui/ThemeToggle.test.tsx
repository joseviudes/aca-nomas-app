// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeToggle } from '../../../../src/shared/ui/ThemeToggle';

describe('ThemeToggle', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove('dark');
    window.localStorage.clear();
  });

  it('starts in light mode when html does not have the dark class', () => {
    render(<ThemeToggle />);

    const button = screen.getByRole('button', { name: 'Cambiar a modo oscuro' });
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('starts in dark mode when html already has the dark class', () => {
    document.documentElement.classList.add('dark');

    render(<ThemeToggle variant="sidebar" />);

    const button = screen.getByRole('button', { name: 'Cambiar a modo claro' });
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('toggles dark class on html and persists preference in localStorage', () => {
    render(<ThemeToggle variant="sidebar" />);

    fireEvent.click(screen.getByRole('button', { name: 'Cambiar a modo oscuro' }));

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('acanomas-theme')).toBe('dark');
    const lightButton = screen.getByRole('button', { name: 'Cambiar a modo claro' });
    expect(lightButton.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(lightButton);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem('acanomas-theme')).toBe('light');
    expect(
      screen.getByRole('button', { name: 'Cambiar a modo oscuro' }).getAttribute('aria-pressed'),
    ).toBe('false');
  });
});
