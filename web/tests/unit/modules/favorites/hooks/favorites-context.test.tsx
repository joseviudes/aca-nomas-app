// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FavoriteButton } from '@/modules/favorites/components/FavoriteButton';
import { FavoritesProvider } from '@/modules/favorites/hooks/favorites-context';

const openAuthModalMock = vi.fn();
let authState: {
  status: 'loading' | 'authenticated' | 'guest';
  user: { id: string; email: string; role: 'customer' } | null;
  openAuthModal: (mode: 'login' | 'register', options?: { hint?: string }) => void;
} = { status: 'guest', user: null, openAuthModal: openAuthModalMock };

vi.mock('@/modules/auth', () => ({
  useAuth: () => authState,
}));

const listFavoritesMock = vi.fn();
const addFavoriteMock = vi.fn();
const removeFavoriteMock = vi.fn();

vi.mock('@/modules/favorites/api/favorites.api', () => ({
  listFavorites: (...args: unknown[]) => listFavoritesMock(...args),
  addFavorite: (...args: unknown[]) => addFavoriteMock(...args),
  removeFavorite: (...args: unknown[]) => removeFavoriteMock(...args),
}));

beforeEach(() => {
  openAuthModalMock.mockReset();
  listFavoritesMock.mockReset();
  addFavoriteMock.mockReset();
  removeFavoriteMock.mockReset();
  authState = { status: 'guest', user: null, openAuthModal: openAuthModalMock };
});

afterEach(() => {
  cleanup();
});

describe('FavoritesProvider', () => {
  it('opens the auth modal with a contextual hint when guests toggle a favorite', () => {
    render(
      <FavoritesProvider>
        <FavoriteButton slug="panaderia-la-espiga" businessName="Panadería La Espiga" />
      </FavoritesProvider>,
    );

    const button = screen.getByRole('button', {
      name: 'Guardar Panadería La Espiga en favoritos',
    });
    fireEvent.click(button);

    expect(openAuthModalMock).toHaveBeenCalledWith('login', {
      hint: 'Ingresá o creá tu cuenta para guardar negocios favoritos.',
    });
    expect(addFavoriteMock).not.toHaveBeenCalled();
  });

  it('loads favorites for authenticated users and toggles optimistically', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', email: 'vecino@ejemplo.com', role: 'customer' },
      openAuthModal: openAuthModalMock,
    };
    listFavoritesMock.mockResolvedValue({
      data: [{ slug: 'kiosco-el-recreo' }],
      page: 1,
      limit: 100,
      total: 1,
    });
    addFavoriteMock.mockResolvedValue({
      businessSlug: 'panaderia-la-espiga',
      createdAt: '2026-11-17T13:00:00.000Z',
    });

    render(
      <FavoritesProvider>
        <FavoriteButton slug="panaderia-la-espiga" businessName="Panadería La Espiga" />
      </FavoritesProvider>,
    );

    await waitFor(() => {
      expect(listFavoritesMock).toHaveBeenCalledWith({ page: 1, limit: 100 });
    });

    const button = screen.getByRole('button', {
      name: 'Guardar Panadería La Espiga en favoritos',
    });
    fireEvent.click(button);

    await waitFor(() => {
      expect(button.getAttribute('aria-pressed')).toBe('true');
    });
    expect(addFavoriteMock).toHaveBeenCalledWith('panaderia-la-espiga');
  });

  it('rolls back optimistic toggle when the API call fails', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', email: 'vecino@ejemplo.com', role: 'customer' },
      openAuthModal: openAuthModalMock,
    };
    listFavoritesMock.mockResolvedValue({ data: [], page: 1, limit: 100, total: 0 });
    addFavoriteMock.mockRejectedValue(new Error('network'));

    render(
      <FavoritesProvider>
        <FavoriteButton slug="panaderia-la-espiga" businessName="Panadería La Espiga" />
      </FavoritesProvider>,
    );

    await waitFor(() => {
      expect(listFavoritesMock).toHaveBeenCalled();
    });

    const button = screen.getByRole('button', {
      name: 'Guardar Panadería La Espiga en favoritos',
    });
    fireEvent.click(button);

    await waitFor(() => {
      expect(addFavoriteMock).toHaveBeenCalledWith('panaderia-la-espiga');
      expect(button.getAttribute('aria-pressed')).toBe('false');
    });
  });
});
