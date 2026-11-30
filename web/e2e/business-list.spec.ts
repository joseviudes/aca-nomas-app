import { expect, test } from '@playwright/test';
import {
  BAKERY,
  CAFE,
  MOBILE,
  businessCard,
  expectNoHorizontalScroll,
  search,
  searchBox,
} from './helpers';

// Listado de la web (US-01), búsqueda por texto (US-02), filtro por rubro (US-03) y foto (US-11).
test.describe('listado', () => {
  test('el inicio muestra el listado de negocios', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 2, name: /^\d+ negocios?$/ })).toBeVisible();
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(businessCard(page, BAKERY.name)).toBeVisible();
    // Los negocios del seed no tienen foto: en escritorio muestran el marcador "Sin foto".
    await expect(page.getByText('Sin foto').first()).toBeVisible();
    await expectNoHorizontalScroll(page);
  });

  test('escribir en el buscador filtra el listado y pasa la búsqueda a la URL', async ({
    page,
  }) => {
    await page.goto('/');
    // La búsqueda sale sola, cuando se deja de escribir: no hace falta tocar "Buscar".
    await search(page, 'cafe', '/?q=cafe');
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(businessCard(page, BAKERY.name)).toBeHidden();
    await expect(searchBox(page)).toHaveValue('cafe');
    await expectNoHorizontalScroll(page);
  });

  test('una búsqueda dentro de un rubro conserva los dos parámetros', async ({ page }) => {
    await page.goto(`/?rubro=${CAFE.category}`);
    await search(page, 'puerto', `/?q=puerto&rubro=${CAFE.category}`);
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Rubros' }).getByRole('link', { name: 'Cafetería' }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('una búsqueda sin resultados muestra el estado vacío y se puede borrar', async ({
    page,
  }) => {
    await page.goto('/');
    await search(page, 'zzzz', '/?q=zzzz');

    await expect(page.getByText('No encontramos negocios para «zzzz».')).toBeVisible();

    await page.getByRole('link', { name: 'Borrar la búsqueda' }).click();

    await expect(page).toHaveURL('/');
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(searchBox(page)).toHaveValue('');
  });

  test.describe('a 390 px', () => {
    test.use({ viewport: MOBILE });

    test('la página no se desplaza de costado', async ({ page }) => {
      await page.goto('/');
      await expect(businessCard(page, CAFE.name)).toBeVisible();

      await expectNoHorizontalScroll(page);
    });
  });
});
