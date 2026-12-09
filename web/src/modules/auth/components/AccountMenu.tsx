'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cx } from '@/shared/ui/class-names';
import { useAuth } from '../hooks/auth-context';

type AccountMenuProps = {
  panelRegisterUrl?: string;
  savedCount?: number;
};

// Menú desplegable de cuenta en el encabezado (estilo Airbnb en móvil: hamburguesa + usuario).
export function AccountMenu({ panelRegisterUrl, savedCount }: AccountMenuProps) {
  const { status, user, logout, openAuthModal } = useAuth();
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      setOpen(false);
    } finally {
      setIsLoggingOut(false);
    }
  }

  const isAuthenticated = status === 'authenticated' && user !== null;
  const trimmedName = user?.name?.trim() || '';
  const displayName = trimmedName || 'Vecino';
  const triggerLabel = trimmedName.split(/\s+/)[0] || 'Mi cuenta';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={isAuthenticated ? 'Menú de tu cuenta' : 'Menú de cuenta'}
        className={cx(
          'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border px-3 text-xs font-bold transition-colors duration-150 sm:gap-1.5 sm:px-3.5 sm:text-sm',
          isAuthenticated
            ? 'border-brand/30 bg-mint text-brand hover:border-brand/50 dark:border-brand-light/30 dark:text-mint-light'
            : 'border-line/35 bg-surface text-ink hover:border-brand/35 hover:bg-mint dark:hover:border-brand-light/40',
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 shrink-0 sm:hidden"
        >
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
        <span className="relative inline-flex items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20a8 8 0 0 1 16 0" />
          </svg>
          {isAuthenticated && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-brand dark:bg-accent"
            />
          )}
        </span>
        <span className="hidden max-w-28 truncate sm:inline">
          {isAuthenticated ? triggerLabel : 'Cuenta'}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cx(
            'hidden size-3.5 shrink-0 transition-transform duration-150 sm:inline-block',
            open && 'rotate-180',
          )}
        >
          <path d="m6 8 4 4 4-4" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-card border border-line/25 bg-surface p-2 shadow-card"
        >
          {isAuthenticated ? (
            <div className="flex flex-col gap-1">
              <div className="border-b border-line/15 px-3 py-2">
                <p className="text-xs font-semibold text-muted">Sesión iniciada</p>
                <p className="truncate text-sm font-bold text-ink" title={displayName}>
                  {displayName}
                </p>
              </div>
              <Link
                href="/guardados"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-between gap-2 rounded-field px-3 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-mint hover:text-brand dark:hover:text-mint-light"
              >
                <span>Mis guardados</span>
                {typeof savedCount === 'number' && savedCount > 0 && (
                  <span className="rounded-full bg-mint px-2 py-0.5 text-xs font-bold text-brand tabular-nums dark:text-mint-light">
                    {savedCount}
                  </span>
                )}
              </Link>
              <button
                type="button"
                role="menuitem"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="flex min-h-11 w-full cursor-pointer items-center rounded-field px-3 text-left text-sm font-semibold text-ink transition-colors duration-150 hover:bg-alert/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  openAuthModal('login');
                }}
                className="flex min-h-11 w-full cursor-pointer items-center rounded-field px-3 text-left text-sm font-semibold text-ink transition-colors duration-150 hover:bg-mint hover:text-brand dark:hover:text-mint-light"
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  openAuthModal('register');
                }}
                className="flex min-h-11 w-full cursor-pointer items-center rounded-field px-3 text-left text-sm font-semibold text-brand transition-colors duration-150 hover:bg-mint dark:text-brand-light"
              >
                Crear cuenta
              </button>
            </div>
          )}

          {panelRegisterUrl && (
            <div className="mt-1 border-t border-line/15 pt-1 sm:hidden">
              <a
                href={panelRegisterUrl}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-field px-3 text-sm font-bold text-brand transition-colors duration-150 hover:bg-mint dark:text-brand-light"
              >
                Sumá tu negocio
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
