'use client';

import { useEffect, type MouseEvent } from 'react';
import { cx } from '@/shared/ui/class-names';
import { useAuthModalSubmit } from '../hooks/use-auth-modal-submit';
import type { SessionUser } from '../schemas/auth.schema';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export type AuthModalMode = 'login' | 'register';

export type AuthModalProps = {
  mode: AuthModalMode;
  hint?: string;
  onModeChange: (mode: AuthModalMode) => void;
  onClose: () => void;
  onSuccess: (user: SessionUser) => void;
};

const MODAL_COPY: Record<AuthModalMode, { title: string; subtitle: string }> = {
  login: {
    title: 'Iniciar sesión',
    subtitle: 'Ingresá para guardar tus comercios favoritos y dejar calificaciones.',
  },
  register: {
    title: 'Crear cuenta',
    subtitle: 'Guardá los negocios que más usás y compartí tu experiencia con el barrio.',
  },
};

// Modal flotante con fondo difuminado para ingresar o registrarse sin abandonar la vista actual.
export function AuthModal({ mode, hint, onModeChange, onClose, onSuccess }: AuthModalProps) {
  const { isSubmitting, serverError, clearServerError, submitLogin, submitRegister } =
    useAuthModalSubmit(onSuccess);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting, onClose]);

  function handleSwitchMode(nextMode: AuthModalMode) {
    if (nextMode === mode || isSubmitting) return;
    clearServerError();
    onModeChange(nextMode);
  }

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && !isSubmitting) {
      onClose();
    }
  }

  const copy = MODAL_COPY[mode];

  return (
    <div
      data-testid="auth-modal-backdrop"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-accent-ink/45 p-4 backdrop-blur-sm dark:bg-accent-ink/70"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-card border border-line/20 bg-surface p-6 shadow-card-hover motion-safe:animate-fade-up"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2
              id="auth-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-ink"
            >
              {copy.title}
            </h2>
            <p className="text-sm text-muted-strong">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line/25 bg-paper text-ink transition-colors duration-150 hover:border-brand/40 hover:bg-mint hover:text-brand disabled:cursor-not-allowed disabled:opacity-50 dark:hover:border-brand-light/40 dark:hover:text-brand-light"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Modo de acceso"
          className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-line/20 bg-paper p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            disabled={isSubmitting}
            onClick={() => handleSwitchMode('login')}
            className={cx(
              'min-h-10 cursor-pointer rounded-full px-3 text-sm font-bold transition-colors duration-150 disabled:cursor-not-allowed',
              mode === 'login'
                ? 'bg-brand text-on-brand shadow-card dark:bg-accent dark:text-accent-ink'
                : 'text-muted-strong hover:text-ink',
            )}
          >
            Ingresar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            disabled={isSubmitting}
            onClick={() => handleSwitchMode('register')}
            className={cx(
              'min-h-10 cursor-pointer rounded-full px-3 text-sm font-bold transition-colors duration-150 disabled:cursor-not-allowed',
              mode === 'register'
                ? 'bg-brand text-on-brand shadow-card dark:bg-accent dark:text-accent-ink'
                : 'text-muted-strong hover:text-ink',
            )}
          >
            Crear cuenta
          </button>
        </div>

        {hint && (
          <p className="mb-4 rounded-field border border-brand/20 bg-mint/60 px-3.5 py-2.5 text-sm font-medium text-brand dark:border-brand-light/25 dark:text-mint-light">
            {hint}
          </p>
        )}

        {mode === 'login' ? (
          <LoginForm
            idPrefix="modal-login"
            onSubmit={submitLogin}
            isSubmitting={isSubmitting}
            serverError={serverError}
          />
        ) : (
          <RegisterForm
            idPrefix="modal-register"
            onSubmit={submitRegister}
            isSubmitting={isSubmitting}
            serverError={serverError}
          />
        )}
      </div>
    </div>
  );
}
