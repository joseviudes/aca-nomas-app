'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/modules/auth';
import { addFavorite, listFavorites, removeFavorite } from '../api/favorites.api';

type FavoritesContextValue = {
  favoriteSlugs: ReadonlySet<string>;
  isLoading: boolean;
  isFavorite: (slug: string) => boolean;
  isPending: (slug: string) => boolean;
  toggleFavorite: (slug: string) => Promise<void>;
};

type LoadedFavorites = {
  userId: string;
  slugs: Set<string>;
};

const EMPTY_SET: ReadonlySet<string> = new Set();

const defaultFavoritesContext: FavoritesContextValue = {
  favoriteSlugs: EMPTY_SET,
  isLoading: false,
  isFavorite: () => false,
  isPending: () => false,
  toggleFavorite: async () => {},
};

const FavoritesContext = createContext<FavoritesContextValue>(defaultFavoritesContext);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const router = useRouter();

  const [loaded, setLoaded] = useState<LoadedFavorites | null>(null);
  const [pendingSlugs, setPendingSlugs] = useState<Set<string>>(() => new Set());

  const userId = status === 'authenticated' && user ? user.id : null;

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    listFavorites({ page: 1, limit: 100 })
      .then((response) => {
        if (!cancelled) {
          setLoaded({
            userId,
            slugs: new Set(response.data.map((item) => item.slug)),
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoaded({ userId, slugs: new Set() });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const favoriteSlugs: ReadonlySet<string> =
    userId !== null && loaded?.userId === userId ? loaded.slugs : EMPTY_SET;
  const isLoading = userId !== null && loaded?.userId !== userId;

  const isFavorite = useCallback((slug: string) => favoriteSlugs.has(slug), [favoriteSlugs]);

  const isPending = useCallback(
    (slug: string) => userId !== null && pendingSlugs.has(slug),
    [pendingSlugs, userId],
  );

  const toggleFavorite = useCallback(
    async (slug: string) => {
      if (!userId) {
        const nextPath =
          typeof window !== 'undefined' && window.location.pathname
            ? `${window.location.pathname}${window.location.search}`
            : '/';
        router.push(`/ingresar?siguiente=${encodeURIComponent(nextPath)}`);
        return;
      }

      const wasSaved = favoriteSlugs.has(slug);

      // Actualización optimista del conjunto de favoritos.
      setLoaded((prev) => {
        const base = prev && prev.userId === userId ? prev.slugs : new Set<string>();
        const next = new Set(base);
        if (wasSaved) {
          next.delete(slug);
        } else {
          next.add(slug);
        }
        return { userId, slugs: next };
      });
      setPendingSlugs((prev) => new Set(prev).add(slug));

      try {
        if (wasSaved) {
          await removeFavorite(slug);
        } else {
          await addFavorite(slug);
        }
      } catch {
        // Si la petición falla, revierte al estado previo.
        setLoaded((prev) => {
          const base = prev && prev.userId === userId ? prev.slugs : new Set<string>();
          const next = new Set(base);
          if (wasSaved) {
            next.add(slug);
          } else {
            next.delete(slug);
          }
          return { userId, slugs: next };
        });
      } finally {
        setPendingSlugs((prev) => {
          const next = new Set(prev);
          next.delete(slug);
          return next;
        });
      }
    },
    [favoriteSlugs, router, userId],
  );

  const value = useMemo<FavoritesContextValue>(
    () => ({ favoriteSlugs, isLoading, isFavorite, isPending, toggleFavorite }),
    [favoriteSlugs, isLoading, isFavorite, isPending, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

// Seguro fuera de FavoritesProvider (pruebas unitarias de BusinessCard / BusinessDetail aisladas).
export function useFavorites(): FavoritesContextValue {
  return useContext(FavoritesContext);
}
