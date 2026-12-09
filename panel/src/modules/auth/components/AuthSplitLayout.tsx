import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { env } from '../../../config/env';
import { cx } from '../../../shared/ui/class-names';
import { ArrowLeftIcon } from '../../../shared/ui/PanelIcons';
import { ThemeToggle } from '../../../shared/ui/ThemeToggle';

export type AuthSplitLayoutProps = {
  activeTab: 'login' | 'register';
  title?: string;
  subtitle?: string;
  children: ReactNode;
};

const HIGHLIGHTS = [
  'Estado abierto/cerrado automático',
  'Contacto directo por WhatsApp',
  'Gratis para comercios locales',
] as const;

export function AuthSplitLayout({ activeTab, title, subtitle, children }: AuthSplitLayoutProps) {
  const isLogin = activeTab === 'login';

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-page items-center justify-center px-4 py-6 sm:px-8 sm:py-10">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-card border border-line/25 bg-surface shadow-card lg:min-h-[540px] lg:grid-cols-12">
        <section className="flex flex-col justify-between gap-8 bg-brand p-7 text-on-brand sm:p-9 lg:col-span-5 dark:bg-hero-dark">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-2xl font-bold tracking-tight">AcáNomás</span>
              <div className="flex items-center gap-2">
                <span className="caps-label text-on-brand/70">Dueños</span>
                <ThemeToggle variant="sidebar" />
              </div>
            </div>

            <h1 className="font-display text-2xl leading-tight font-bold sm:text-3xl">
              Que el barrio sepa cuándo estás abierto.
            </h1>

            <p className="text-sm leading-relaxed text-on-brand/80">
              Actualizá tus horarios, avisá si hoy no abrís y mantené tu ficha lista en menos de un
              minuto.
            </p>
          </div>

          <ul className="hidden flex-col gap-2.5 text-xs text-on-brand/85 lg:flex">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <a
            href={env.VITE_WEB_URL}
            className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-field text-xs font-semibold text-on-brand/85 transition-colors hover:text-on-brand"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>Volver a AcáNomás</span>
          </a>
        </section>

        <section className="flex min-h-[470px] flex-col p-7 sm:p-9 lg:col-span-7 lg:min-h-0">
          <nav
            aria-label="Acceso al panel"
            className="mb-6 grid grid-cols-2 gap-1 rounded-field bg-sand/60 p-1"
          >
            {isLogin ? (
              <span
                aria-current="page"
                className="flex min-h-11 items-center justify-center rounded-[8px] bg-surface px-4 text-sm font-semibold text-ink shadow-card"
              >
                Ingresar
              </span>
            ) : (
              <Link
                to="/ingresar"
                className="flex min-h-11 items-center justify-center rounded-[8px] px-4 text-sm font-semibold text-muted-strong transition-colors hover:text-ink"
              >
                Ingresar
              </Link>
            )}

            {!isLogin ? (
              <span
                aria-current="page"
                className="flex min-h-11 items-center justify-center rounded-[8px] bg-surface px-4 text-sm font-semibold text-ink shadow-card"
              >
                Crear cuenta
              </span>
            ) : (
              <Link
                to="/registro"
                className={cx(
                  'flex min-h-11 items-center justify-center rounded-[8px] px-4 text-sm font-semibold text-muted-strong transition-colors hover:text-ink',
                )}
              >
                Crear cuenta
              </Link>
            )}
          </nav>

          {(title || subtitle) && (
            <div className="mb-5 flex flex-col gap-1">
              {title && (
                <h2 className="font-display text-2xl leading-tight font-bold text-ink">{title}</h2>
              )}
              {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
            </div>
          )}

          {children}
        </section>
      </div>
    </main>
  );
}
