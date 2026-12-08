import { expect, test } from '@playwright/test';
import { BAKERY, businessCard, expectNoHorizontalScroll } from './helpers';

const BAKERY_SLUG = 'panaderia-la-espiga';

// Flujos de cliente en la web pública: modal flotante de acceso, favoritos (/guardados)
// y calificaciones en la ficha del negocio (#calificaciones).
test.describe('flujos de cliente', () => {
  test('registro desde el modal flotante, favoritos en /guardados y reseña persistente en la ficha', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const uniqueEmail = `e2e-${Date.now()}@example.com`;
    const customerName = 'Camila E2E';
    const reviewComment = 'Excelente atención y pan recién horneado (E2E).';

    // 1. Abrir el modal flotante desde AccountMenu, alternar modos y registrar un cliente nuevo.
    await page.goto('/');
    await expect(businessCard(page, BAKERY.name)).toBeVisible();

    await page.getByRole('button', { name: 'Menú de cuenta' }).click();
    await page.getByRole('menuitem', { name: 'Iniciar sesión' }).click();

    const authDialog = page.getByRole('dialog');
    await expect(authDialog).toBeVisible();
    await expect(authDialog.getByRole('tab', { name: 'Ingresar' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await authDialog.getByRole('tab', { name: 'Crear cuenta' }).click();
    await expect(authDialog.getByRole('tab', { name: 'Crear cuenta' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await authDialog.getByLabel('Tu nombre').fill(customerName);
    await authDialog.getByLabel('Correo electrónico').fill(uniqueEmail);
    await authDialog.getByLabel('Contraseña').fill('clave-segura-123');
    await authDialog.getByRole('button', { name: 'Crear cuenta' }).click();

    await expect(authDialog).toHaveCount(0);
    await expect(page).toHaveURL('/');

    const accountTrigger = page.getByRole('button', { name: 'Menú de tu cuenta' });
    await expect(accountTrigger).toBeVisible();
    await accountTrigger.click();

    const accountMenu = page.getByRole('menu');
    await expect(accountMenu.getByText(customerName)).toBeVisible();
    await expect(accountMenu.getByText(uniqueEmail)).toHaveCount(0);
    await page.keyboard.press('Escape');

    // 2. Guardar un negocio con ♥ en /, verificarlo en /guardados y quitarlo.
    const saveButton = page.getByRole('button', {
      name: `Guardar ${BAKERY.name} en favoritos`,
    });
    await saveButton.click();

    const removeButtonOnHome = page.getByRole('button', {
      name: `Quitar ${BAKERY.name} de guardados`,
    });
    await expect(removeButtonOnHome).toHaveAttribute('aria-pressed', 'true');

    await accountTrigger.click();
    await page.getByRole('menuitem', { name: /Mis guardados/ }).click();

    await expect(page).toHaveURL('/guardados', { timeout: 20_000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Mis guardados' })).toBeVisible({
      timeout: 20_000,
    });
    await expect(businessCard(page, BAKERY.name)).toBeVisible();

    await page.getByRole('button', { name: `Quitar ${BAKERY.name} de guardados` }).click();
    await expect(businessCard(page, BAKERY.name)).toHaveCount(0);
    await expect(page.getByText('Todavía no guardaste ningún negocio.')).toBeVisible();

    // 3. Abrir ficha, saltar a #calificaciones desde el badge ★, calificar, recargar y borrar.
    await page.goto(`/negocios/${BAKERY_SLUG}`);
    await expect(page.getByRole('heading', { level: 1, name: BAKERY.name })).toBeVisible();

    await page.getByRole('article').locator('a[href="#calificaciones"]').first().click();
    await expect(page).toHaveURL(new RegExp(`/negocios/${BAKERY_SLUG}#calificaciones$`));

    const reviewsSection = page.locator('#calificaciones');
    await reviewsSection.getByRole('button', { name: '5 estrellas' }).click();
    await reviewsSection.getByLabel(/Comentario/i).fill(reviewComment);
    await reviewsSection.getByRole('button', { name: 'Guardar calificación' }).click();

    await expect(reviewsSection.getByRole('status')).toHaveText('Guardamos tu calificación.');

    await page.reload();
    await expect(reviewsSection.getByText('Tu calificación actual')).toBeVisible();
    await expect(reviewsSection.getByRole('button', { name: '5 estrellas' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(reviewsSection.locator('ul').getByText(customerName)).toBeVisible();
    await expect(reviewsSection.locator('ul').getByText(reviewComment)).toBeVisible();

    await reviewsSection.getByRole('button', { name: 'Eliminar mi calificación' }).click();
    await expect(
      reviewsSection.getByRole('button', { name: 'Eliminar mi calificación' }),
    ).toHaveCount(0);
    await expect(reviewsSection.locator('ul').getByText(reviewComment)).toHaveCount(0);

    await expectNoHorizontalScroll(page);
  });
});
