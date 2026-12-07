'use client';

import { AccountMenu } from '@/modules/auth';
import { useFavorites } from '@/modules/favorites';

// Conecta el menú de cuenta con el contador de favoritos sin crear acoplamiento entre módulos.
export function HeaderAccountMenu({ panelRegisterUrl }: { panelRegisterUrl?: string }) {
  const { favoriteSlugs } = useFavorites();
  return <AccountMenu panelRegisterUrl={panelRegisterUrl} savedCount={favoriteSlugs.size} />;
}
