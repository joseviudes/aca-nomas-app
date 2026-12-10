import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RegisterPage } from '@/modules/auth';

export const metadata: Metadata = {
  title: 'Crear cuenta · AcáNomás',
  description: 'Creá tu cuenta gratuita en AcáNomás para guardar comercios y dejar calificaciones.',
};

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.siguiente) ? params.siguiente[0] : params.siguiente;
  return <RegisterPage nextPath={rawNext} />;
}

export default function RegistroPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<RegisterPage />}>
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}
