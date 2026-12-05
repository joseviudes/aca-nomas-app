import { expect, type Page } from '@playwright/test';

// Negocios del seed (backend/prisma/seed.ts) que usan las pruebas. Si cambia el seed, cambia acá.
export const CAFE = {
  name: 'Café de la Estación',
  slug: 'cafe-de-la-estacion',
  category: 'cafeteria',
};
export const BAKERY = { name: 'Panadería La Espiga' };

export const MOBILE = { width: 390, height: 844 };
export const DESKTOP = { width: 1440, height: 900 };

export const searchBox = (page: Page) => page.getByRole('searchbox', { name: 'Qué buscás' });

export const whereBox = (page: Page) => page.getByRole('combobox', { name: 'Dónde' });

export const filtersButton = (page: Page) => page.getByRole('button', { name: /^Filtros/ });

export const filtersDialog = (page: Page) => page.getByRole('dialog', { name: 'Filtros' });

export const openNowToggle = (page: Page) =>
  filtersDialog(page).getByRole('switch', { name: /Solo abiertos ahora/ });

export const nearbySwitch = (page: Page) =>
  filtersDialog(page).getByRole('switch', { name: /Ordenar por «Cerca mío»/ });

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

// Escribe en el buscador y envía con Enter (la búsqueda se dispara al confirmar, no por debounce).
export async function search(page: Page, text: string, expectedUrl: string) {
  await expect(async () => {
    await searchBox(page).fill(text);
    await searchBox(page).press('Enter');
    await expect(page).toHaveURL(expectedUrl, { timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
}
