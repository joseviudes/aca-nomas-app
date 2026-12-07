'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/modules/auth';
import { listFavorites, useFavorites, type FavoriteItem } from '@/modules/favorites';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { BusinessCard } from '../components/BusinessCard';
import { favoriteToBusinessListItem } from '../domain/rating-format';

type LoadedSavedState = {
  userId: string;
  items: FavoriteItem[];
  error: string | null;
};

// Vista /guardados: lista los negocios favoritos del usuario autenticado con remoción en vivo.
export function SavedBusinessesPage() {
  const { status: authStatus, user } = useAuth();
  const { favoriteSlugs, isLoading: favoritesLoading } = useFavorites();

  const [loaded, setLoaded] = useState<LoadedSavedState | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const userId = authStatus === 'authenticated' && user ? user.id : null;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    listFavorites({ page: 1, limit: 100 })
      .then((response) => {
        if (!cancelled) {
          setLoaded({ userId, items: response.data, error: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoaded({
            userId,
            items: [],
            error: 'No pudimos cargar tus negocios guardados. Intentá de nuevo.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId, reloadNonce]);

  const handleRetry = useCallback(() => {
    setLoaded(null);
    setReloadNonce((prev) => prev + 1);
  }, []);

  const isCurrentUserLoaded = userId !== null && loaded?.userId === userId;

  if (authStatus === 'loading' || (userId !== null && !isCurrentUserLoaded)) {
    return (
      <main className="mx-auto flex w-full max-w-page flex-col gap-5 px-4 py-6 sm:px-6 md:px-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Mis guardados
        </h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-card border border-line/15 bg-surface"
            />
          ))}
        </div>
      </main>
    );
  }

  if (authStatus === 'guest' || !user) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-col px-4 py-10 sm:px-6">
        <Card tone="surface" className="flex flex-col gap-4 border border-line/20 shadow-card">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Mis guardados
          </h1>
          <p className="text-base text-muted-strong">
            Iniciá sesión para ver y administrar los comercios que guardaste en favoritos.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/ingresar?siguiente=%2Fguardados"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-bold text-paper transition-opacity duration-150 hover:opacity-90"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/registro?siguiente=%2Fguardados"
              className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-brand px-5 text-sm font-bold text-brand transition-colors duration-150 hover:bg-mint"
            >
              Crear cuenta
            </Link>
          </div>
        </Card>
      </main>
    );
  }

  const items = loaded?.items ?? [];
  const error = loaded?.error ?? null;

  // Al destildar el corazón, el negocio sale de la vista al instante sin esperar recarga completa.
  const visibleItems = favoritesLoading
    ? items
    : items.filter((item) => favoriteSlugs.has(item.slug));

  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-5 px-4 py-6 sm:px-6 md:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Mis guardados
        </h1>
        {visibleItems.length > 0 && (
          <p className="text-sm font-semibold text-muted tabular-nums">
            {visibleItems.length === 1
              ? '1 negocio guardado'
              : `${visibleItems.length} negocios guardados`}
          </p>
        )}
      </div>

      {error ? (
        <Card tone="surface" className="flex flex-col items-start gap-3 border border-line/20">
          <p className="text-sm font-medium text-ink">{error}</p>
          <Button type="button" variant="secondary" onClick={handleRetry}>
            Reintentar
          </Button>
        </Card>
      ) : visibleItems.length === 0 ? (
        <Card
          tone="surface"
          className="flex flex-col items-start gap-3 border border-line/20 shadow-card"
        >
          <p className="text-base font-bold text-ink">Todavía no guardaste ningún negocio.</p>
          <p className="text-sm text-muted-strong">
            Tocá el corazón en cualquier comercio para tenerlo siempre a mano.
          </p>
          <Link
            href="/"
            className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-bold text-paper transition-opacity duration-150 hover:opacity-90"
          >
            Explorar negocios
          </Link>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((favorite) => (
            <li key={favorite.slug}>
              <BusinessCard business={favoriteToBusinessListItem(favorite)} showLocality />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
