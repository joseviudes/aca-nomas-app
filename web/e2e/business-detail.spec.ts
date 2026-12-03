import { expect, test } from '@playwright/test';
import { CAFE, MOBILE, businessCard, expectNoHorizontalScroll } from './helpers';

// Ficha del negocio (US-08), horario de la semana (US-09), bloque de contacto (US-10) y foto o
// marcador por defecto (US-11).
test.describe('ficha', () => {
  test('se abre desde el listado y muestra el nombre, el bloque de contacto y el horario', async ({
    page,
  }) => {
    await page.goto('/');
    await businessCard(page, CAFE.name).click();

    await expect(page).toHaveURL(`/negocios/${CAFE.slug}`);
    await expect(page.getByRole('heading', { level: 1, name: CAFE.name })).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Hablá directo con el local' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Escribir por WhatsApp' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver Instagram' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Cómo llegar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copiar el enlace' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Horario' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Pagos y entregas' })).toBeVisible();
    // Los negocios del seed no tienen foto: la ficha muestra el marcador "Sin foto".
    await expect(page.getByRole('article').getByText('Sin foto')).toBeVisible();
    await expectNoHorizontalScroll(page);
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

    test('la página muestra el bloque de contacto y no se desplaza de costado', async ({
      page,
    }) => {
      await page.goto(`/negocios/${CAFE.slug}`);
      await expect(page.getByRole('heading', { level: 1, name: CAFE.name })).toBeVisible();
      await expect(
        page.getByRole('heading', { level: 2, name: 'Hablá directo con el local' }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Copiar el enlace' })).toBeVisible();

      await expectNoHorizontalScroll(page);
    });
  });
});
