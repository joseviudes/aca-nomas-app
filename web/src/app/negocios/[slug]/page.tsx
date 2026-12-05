import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  BusinessDetailPage,
  BusinessDetailSkeleton,
  businessDetailMetadata,
} from '@/modules/businesses';

// Ficha pública de un negocio (US-08). La URL va en español (D-29).
export async function generateMetadata({
  params,
}: PageProps<'/negocios/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  return businessDetailMetadata(slug);
}

export default function BusinessRoute({ params }: PageProps<'/negocios/[slug]'>) {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-6 md:px-8">
      {/* Fuera del <Suspense>: se ve mientras carga la ficha. */}
      <Link
        href="/"
        className="group inline-flex items-center gap-1.5 self-start py-1 text-sm font-semibold text-muted-strong transition-opacity duration-150 hover:opacity-80"
      >
        <span
          aria-hidden="true"
          className="inline-block motion-safe:transition-transform motion-safe:duration-200 group-hover:-translate-x-1"
        >
          ←
        </span>{' '}
        Volver al listado
      </Link>
      {/* Con cacheComponents, leer params fuera de un <Suspense> bloquea el prerender. */}
      <Suspense fallback={<BusinessDetailSkeleton />}>
        <BusinessDetailForPage params={params} />
      </Suspense>
    </main>
  );
}

async function BusinessDetailForPage({ params }: Pick<PageProps<'/negocios/[slug]'>, 'params'>) {
  const { slug } = await params;
  return <BusinessDetailPage slug={slug} />;
}
