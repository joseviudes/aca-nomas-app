import type { Metadata } from 'next';
import { Figtree, Urbanist } from 'next/font/google';
import { env } from '@/config/env';
import { AuthProvider } from '@/modules/auth';
import { FavoritesProvider } from '@/modules/favorites';
import { SiteFooter } from '@/shared/ui/SiteFooter';
import { SiteHeader } from '@/shared/ui/SiteHeader';
import { HeaderAccountMenu } from './HeaderAccountMenu';
import './globals.css';

// next/font descarga las fuentes al compilar y las sirve desde la propia web: el navegador no le
// pide nada a Google (D-38). Las variables las usa theme.css (--font-display y --font-body).
const urbanist = Urbanist({
  variable: '--typeface-display',
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
});

const figtree = Figtree({
  variable: '--typeface-body',
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AcáNomás',
  description: 'Directorio de negocios locales',
};

// Aplica la clase `.dark` antes del primer pintado para evitar destello (FOUC).
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('acanomas-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" suppressHydrationWarning className={`${urbanist.variable} ${figtree.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        {/* La web necesita JavaScript: el contenido de cada <Suspense> llega por streaming y lo
            ubica un script de React (D-54). Sin él, el vecino sabe por qué no ve los negocios. */}
        <noscript>
          <p className="bg-alert px-5 py-3 text-center text-sm font-bold text-ink">
            Para ver los negocios, activá JavaScript en tu navegador.
          </p>
        </noscript>
        <AuthProvider>
          <FavoritesProvider>
            <SiteHeader
              rightSlot={
                <div className="flex items-center gap-2">
                  <a
                    href={`${env.NEXT_PUBLIC_PANEL_URL}/registro`}
                    className="hidden min-h-11 items-center rounded-full border border-brand/25 bg-surface px-4 text-sm font-bold text-brand transition-colors duration-150 hover:bg-mint sm:inline-flex dark:border-brand-light/30 dark:text-brand-light"
                  >
                    Sumá tu negocio
                  </a>
                  <HeaderAccountMenu panelRegisterUrl={`${env.NEXT_PUBLIC_PANEL_URL}/registro`} />
                </div>
              }
            />
            <div className="flex-1">{children}</div>
            <SiteFooter />
          </FavoritesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
