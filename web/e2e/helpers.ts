import { expect, type Page } from '@playwright/test';

// Negocios del seed (backend/prisma/seed.ts) que usan las pruebas. Si cambia el seed, cambia acá.
export const CAFE = { name: 'Café del Puerto', slug: 'cafe-del-puerto', category: 'cafeteria' };
export const BAKERY = { name: 'Panadería La Espiga' };

export const MOBILE = { width: 390, height: 844 };
export const DESKTOP = { width: 1440, height: 900 };

export const searchBox = (page: Page) => page.getByRole('searchbox', { name: 'Buscar negocios' });

export const openNowToggle = (page: Page) => page.getByRole('switch', { name: 'Abierto ahora' });

// El nombre de cada negocio del listado es un h3 dentro del enlace a su ficha (BusinessCard).
export const businessCard = (page: Page, name: string) =>
  page.getByRole('heading', { level: 3, name, exact: true });

// Sin desplazamiento de costado: el contenido no es más ancho que la ventana.
export async function expectNoHorizontalScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

// Escribe en el buscador y espera que la URL cambie. Si se escribe antes de que React tome la
// página (con `next dev` puede tardar), el campo no avisa el cambio: se vuelve a escribir hasta que
// la búsqueda sale, como haría un vecino.
export async function search(page: Page, text: string, expectedUrl: string) {
  await expect(async () => {
    await searchBox(page).fill('');
    await searchBox(page).fill(text);
    await expect(page).toHaveURL(expectedUrl, { timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
}
