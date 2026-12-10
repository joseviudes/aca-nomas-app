import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginPage } from '@/modules/auth';

export const metadata: Metadata = {
  title: 'Iniciar sesión · AcáNomás',
  description: 'Ingresá a tu cuenta de AcáNomás para guardar comercios favoritos y calificarlos.',
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.siguiente) ? params.siguiente[0] : params.siguiente;
  return <LoginPage nextPath={rawNext} />;
}

export default function IngresarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<LoginPage />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
