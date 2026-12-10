import Link from 'next/link';
import type { ReactNode } from 'react';
import { Card } from '@/shared/ui/Card';

type AuthFormShellProps = {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  children: ReactNode;
};

export function AuthFormShell({
  title,
  subtitle,
  footerText,
  footerLinkLabel,
  footerLinkHref,
  children,
}: AuthFormShellProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-4 py-8 sm:px-6 sm:py-12">
      <Card tone="surface" className="border border-line/20 shadow-card">
        <div className="mb-6 flex flex-col gap-1.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-muted-strong">{subtitle}</p>
        </div>

        {children}

        <p className="mt-6 border-t border-line/15 pt-4 text-center text-sm text-muted-strong">
          {footerText}{' '}
          <Link
            href={footerLinkHref}
            className="font-bold text-brand underline-offset-2 hover:underline"
          >
            {footerLinkLabel}
          </Link>
        </p>
      </Card>
    </main>
  );
}
