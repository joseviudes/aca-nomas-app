import { expect, test } from '@playwright/test';
import { CAFE, MOBILE, businessCard, expectNoHorizontalScroll } from './helpers';

// Ficha del negocio (US-08) y su horario de la semana (US-09).
test.describe('ficha', () => {
  test('se abre desde el listado y muestra el nombre y el horario', async ({ page }) => {
    await page.goto('/');
    await businessCard(page, CAFE.name).click();

    await expect(page).toHaveURL(`/negocios/${CAFE.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: CAFE.name })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Horario' })).toBeVisible();
  });

  test('una ficha que no existe muestra la página 404', async ({ page }) => {
    await page.goto('/negocios/no-existe-este-negocio');

    await expect(
      page.getByRole('heading', { level: 1, name: 'No encontramos este negocio' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver todos los negocios' })).toBeVisible();
  });

  test.describe('a 390 px', () => {
    test.use({ viewport: MOBILE });

    test('la página no se desplaza de costado', async ({ page }) => {
      await page.goto(`/negocios/${CAFE.slug}`);
      await expect(page.getByRole('heading', { level: 1, name: CAFE.name })).toBeVisible();

      await expectNoHorizontalScroll(page);
    });
  });
});
