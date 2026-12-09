import type { ComponentType, ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router';
import { env } from '../../config/env';
import { useLogout, useSession } from '../../modules/auth';
import {
  OwnerBusinessProvider,
  STATUS_LABELS,
  useOwnerBusinessContext,
} from '../../modules/business-status';
import { cx } from '../../shared/ui/class-names';
import {
  ClipboardCheckIcon,
  ClockIcon,
  ExternalLinkIcon,
  HomeIcon,
  LogoutIcon,
  StoreIcon,
} from '../../shared/ui/PanelIcons';
import { ThemeToggle } from '../../shared/ui/ThemeToggle';

type PanelNavItem = {
  to: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
};

const ownerNavItems: PanelNavItem[] = [
  { to: '/', label: 'Inicio', Icon: HomeIcon },
  { to: '/mi-ficha', label: 'Mi ficha', Icon: StoreIcon },
  { to: '/horarios', label: 'Horarios', Icon: ClockIcon },
];

const adminNavItems: PanelNavItem[] = [
  { to: '/admin/solicitudes', label: 'Solicitudes', Icon: ClipboardCheckIcon },
];

const STATUS_DOT_STYLES = {
  open: 'bg-accent',
  closed: 'bg-on-brand/60',
  closed_today: 'bg-alert',
  paused: 'bg-alert',
} as const;

function desktopNavLinkClass(isActive: boolean) {
  return cx(
    'flex min-h-11 items-center gap-3 rounded-field px-3.5 text-sm font-semibold transition-colors',
    isActive ? 'bg-accent text-accent-ink' : 'text-on-brand/90 hover:bg-on-brand/10',
  );
}

interface PanelShellFrameProps {
  roleLabel: string;
  mobileSubtitle: string | null;
  navItems: PanelNavItem[];
  sidebarSummary?: ReactNode;
  publicBusinessUrl?: string | null;
}

function PanelShellFrame({
  roleLabel,
  mobileSubtitle,
  navItems,
  sidebarSummary,
  publicBusinessUrl,
}: PanelShellFrameProps) {
  const { isLoggingOut, logoutError, submitLogout } = useLogout();
  const logoutLabel = isLoggingOut ? 'Cerrando sesión…' : 'Cerrar sesión';

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <header className="flex items-center justify-between gap-3 bg-brand px-4 py-3 text-on-brand md:hidden dark:bg-hero-dark">
        <div className="min-w-0">
          <span className="block font-display text-xl leading-none font-bold tracking-tight">
            AcáNomás
          </span>
          {mobileSubtitle && (
            <p className="mt-0.5 max-w-[200px] truncate text-xs text-on-brand/80">
              {mobileSubtitle}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle variant="sidebar" />
          <button
            type="button"
            onClick={() => void submitLogout()}
            disabled={isLoggingOut}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-field px-3 text-sm font-semibold text-on-brand/90 transition-colors hover:bg-on-brand/10 hover:text-on-brand disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogoutIcon />
            <span>{logoutLabel}</span>
          </button>
        </div>
      </header>

      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-brand px-5 py-6 text-on-brand md:sticky md:top-0 md:flex md:h-screen md:overflow-y-auto dark:bg-hero-dark">
        <div className="flex flex-col gap-6">
          <div>
            <span className="block font-display text-2xl leading-none font-bold tracking-tight">
              AcáNomás
            </span>
            <p className="caps-label mt-1.5 text-on-brand/70">{roleLabel}</p>
          </div>

          {sidebarSummary}

          <nav aria-label="Panel" className="flex flex-col gap-1">
            {navItems.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) => desktopNavLinkClass(isActive)}
              >
                <Icon />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {publicBusinessUrl && (
            <div className="border-t border-on-brand/15 pt-2">
              <a
                href={publicBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 w-full items-center justify-between gap-2 rounded-field px-3.5 text-xs font-semibold text-on-brand/85 transition-colors hover:bg-on-brand/10 hover:text-on-brand"
              >
                <span>Ver mi ficha pública</span>
                <ExternalLinkIcon />
              </a>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-on-brand/15 pt-4">
          <button
            type="button"
            onClick={() => void submitLogout()}
            disabled={isLoggingOut}
            className="flex min-h-11 flex-1 cursor-pointer items-center gap-2.5 rounded-field px-3.5 text-left text-sm font-medium text-on-brand/80 transition-colors hover:bg-on-brand/10 hover:text-on-brand disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogoutIcon />
            <span>{logoutLabel}</span>
          </button>
          <ThemeToggle variant="sidebar" />
        </div>
      </aside>

      {/* pb-24: deja lugar a la barra de pestañas fija del celular. */}
      <main className="min-w-0 flex-1 px-5 pt-5 pb-24 md:px-10 md:py-8">
        <div className="mx-auto max-w-5xl">
          {logoutError && (
            <div
              role="alert"
              className="mb-4 rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
            >
              {logoutError}
            </div>
          )}
          <Outlet />
        </div>
      </main>

      <nav
        aria-label="Panel móvil"
        className="fixed inset-x-0 bottom-0 z-30 flex gap-1 border-t border-line/25 bg-surface px-2 py-1.5 md:hidden"
      >
        {navItems.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              cx(
                'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-field text-xs font-semibold transition-colors',
                isActive ? 'bg-mint text-brand dark:text-mint-light' : 'text-muted',
              )
            }
          >
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

function OwnerPanelShell() {
  const { snapshot } = useOwnerBusinessContext();
  const isApproved = snapshot?.business.approvalStatus === 'approved';
  const publicBusinessUrl =
    snapshot && isApproved
      ? `${env.VITE_WEB_URL}/negocios/${encodeURIComponent(snapshot.business.slug)}`
      : null;

  return (
    <PanelShellFrame
      roleLabel="Panel del dueño"
      mobileSubtitle={snapshot?.business.name ?? null}
      navItems={ownerNavItems}
      publicBusinessUrl={publicBusinessUrl}
      sidebarSummary={
        snapshot && (
          <div className="rounded-field border border-on-brand/15 bg-on-brand/10 px-3.5 py-3">
            <p className="truncate text-sm font-semibold text-on-brand">{snapshot.business.name}</p>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-on-brand/80">
              <span
                aria-hidden="true"
                className={cx('size-2 rounded-full', STATUS_DOT_STYLES[snapshot.status.state])}
              />
              <span>{STATUS_LABELS[snapshot.status.state]}</span>
            </div>
          </div>
        )
      }
    />
  );
}

function AdminPanelShell() {
  return (
    <PanelShellFrame
      roleLabel="Administración"
      mobileSubtitle="Administración"
      navItems={adminNavItems}
    />
  );
}

// Estructura del panel (docs/diseno.md, sección 9): en escritorio, menú lateral; en el celular,
// barra superior con la marca y "Cerrar sesión", y barra de pestañas fija abajo.
export function PanelLayout() {
  const { user } = useSession();

  if (user?.role === 'admin') {
    return <AdminPanelShell />;
  }

  if (user?.role !== 'owner') {
    return null;
  }

  return (
    <OwnerBusinessProvider>
      <OwnerPanelShell />
    </OwnerBusinessProvider>
  );
}
