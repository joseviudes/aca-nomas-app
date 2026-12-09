import { useSyncExternalStore } from 'react';
import { cx } from './class-names';

const STORAGE_KEY = 'acanomas-theme';
const THEME_CHANGE_EVENT = 'acanomas-theme-change';

function readStoredTheme(): 'light' | 'dark' | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function prefersDarkMode(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function applyTheme(isDark: boolean) {
  document.documentElement.classList.toggle('dark', isDark);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

function subscribe(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    const stored = readStoredTheme();
    document.documentElement.classList.toggle(
      'dark',
      stored ? stored === 'dark' : prefersDarkMode(),
    );
    callback();
  };

  const media =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  const onMediaChange = (event: MediaQueryListEvent) => {
    if (readStoredTheme() !== null) return;
    document.documentElement.classList.toggle('dark', event.matches);
    callback();
  };

  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener('storage', onStorage);
  media?.addEventListener('change', onMediaChange);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener('storage', onStorage);
    media?.removeEventListener('change', onMediaChange);
  };
}

function getSnapshot(): boolean {
  return document.documentElement.classList.contains('dark');
}

function getServerSnapshot(): boolean {
  return false;
}

type ThemeToggleVariant = 'sidebar' | 'surface';

type ThemeToggleProps = {
  variant?: ThemeToggleVariant;
  className?: string;
};

const variantClasses: Record<ThemeToggleVariant, string> = {
  sidebar: 'text-on-brand/85 hover:bg-on-brand/10 hover:text-on-brand',
  surface:
    'border border-line/25 bg-surface text-ink hover:border-brand/40 hover:bg-mint hover:text-brand dark:hover:border-brand-light/40 dark:hover:text-brand-light',
};

// Selector accesible de modo claro/oscuro («Bosque Nocturno») para el panel.
export function ThemeToggle({ variant = 'surface', className }: ThemeToggleProps) {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function handleToggle() {
    const nextDark = !isDark;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextDark ? 'dark' : 'light');
    } catch {
      // Sin almacenamiento persistente disponible: igual aplica el cambio en esta sesión.
    }
    applyTheme(nextDark);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      aria-pressed={isDark}
      className={cx(
        'inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-field transition-colors duration-150',
        variantClasses[variant],
        className,
      )}
    >
      {isDark ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )}
    </button>
  );
}
