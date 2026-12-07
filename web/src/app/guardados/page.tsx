import type { Metadata } from 'next';
import { SavedBusinessesPage } from '@/modules/businesses';

export const metadata: Metadata = {
  title: 'Mis guardados · AcáNomás',
  description: 'Tus comercios favoritos guardados en AcáNomás.',
};

export default function GuardadosPage() {
  return <SavedBusinessesPage />;
}
