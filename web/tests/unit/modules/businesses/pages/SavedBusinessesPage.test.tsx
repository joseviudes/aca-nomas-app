// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SavedBusinessesPage } from '@/modules/businesses/pages/SavedBusinessesPage';
import type { FavoriteItem } from '@/modules/favorites';

const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

let authState: {
  status: 'loading' | 'authenticated' | 'guest';
  user: { id: string; name: string | null; email: string; role: 'customer' } | null;
} = { status: 'guest', user: null };

vi.mock('@/modules/auth', () => ({
  useAuth: () => authState,
}));

const listFavoritesMock = vi.fn<() => Promise<{ data: FavoriteItem[] }>>();
let favoritesState = {
  favoriteSlugs: new Set<string>(),
  isLoading: false,
};

vi.mock('@/modules/favorites', () => ({
  listFavorites: () => listFavoritesMock(),
  useFavorites: () => favoritesState,
}));

beforeEach(() => {
  replaceMock.mockReset();
  listFavoritesMock.mockReset();
  listFavoritesMock.mockResolvedValue({ data: [] });
  authState = { status: 'guest', user: null };
  favoritesState = { favoriteSlugs: new Set<string>(), isLoading: false };
});

afterEach(() => {
  cleanup();
});

describe('SavedBusinessesPage', () => {
  it('redirects guests to /ingresar with siguiente=/guardados and shows accessible fallback status', () => {
    render(<SavedBusinessesPage />);

    expect(replaceMock).toHaveBeenCalledTimes(1);
    expect(replaceMock).toHaveBeenCalledWith('/ingresar?siguiente=%2Fguardados');

    const status = screen.getByRole('status');
    expect(status.textContent).toContain('Redirigiendo a iniciar sesión…');

    const fallbackLink = screen.getByRole('link', { name: 'Iniciar sesión' });
    expect(fallbackLink.getAttribute('href')).toBe('/ingresar?siguiente=%2Fguardados');
    expect(listFavoritesMock).not.toHaveBeenCalled();
  });

  it('does not redirect while auth status is loading', () => {
    authState = { status: 'loading', user: null };

    render(<SavedBusinessesPage />);

    expect(replaceMock).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1, name: 'Mis guardados' })).toBeTruthy();
  });

  it('loads saved businesses for authenticated users without redirecting', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', name: 'Lucía', email: 'lucia@example.com', role: 'customer' },
    };

    render(<SavedBusinessesPage />);

    await waitFor(() => {
      expect(screen.getByText('Todavía no guardaste ningún negocio.')).toBeTruthy();
    });

    expect(replaceMock).not.toHaveBeenCalled();
    expect(listFavoritesMock).toHaveBeenCalledTimes(1);
  });
});
