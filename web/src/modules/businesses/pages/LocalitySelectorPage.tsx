import { Suspense } from 'react';
import { ApiError } from '@/shared/api/api-error';
import { listLocalities } from '../api/localities.api';
import { LocalitySelector } from '../components/LocalitySelector';
import { LocalitySelectorSkeleton } from '../components/LocalitySelectorSkeleton';

// Selector de localidades en el encabezado. Las localidades salen de la caché (listLocalities) y
// no dependen de la URL; si la API falla o no hay localidades cargadas, se omite sin romper la web.
export async function LocalitySelectorPage() {
  let localities;

  try {
    localities = (await listLocalities()).data;
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }

  if (localities.length === 0) return null;

  return (
    <Suspense fallback={<LocalitySelectorSkeleton />}>
      <LocalitySelector localities={localities} />
    </Suspense>
  );
}
