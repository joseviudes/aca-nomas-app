import { expect, test } from '@playwright/test';

const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'acanomas123';

// Ciclo completo de dueño y moderación en el panel: registro, alta de ficha, carga de horarios,
// aprobación por administración, control diario de estado y baja final para dejar la base limpia.
test.describe('owner and admin panel lifecycle', () => {
  test('registers owner, creates business, sets hours, approves as admin, toggles status, and deletes business', async ({
    page,
  }) => {
    test.setTimeout(90_000);

    const runId = Date.now();
    const ownerEmail = `e2e-owner-${runId}@example.com`;
    const ownerName = 'Matías E2E';
    const ownerPassword = 'clave-segura-123';
    const businessName = `Panadería E2E ${runId}`;

    // 1. Registrar un dueño nuevo en /registro e iniciar sesión en /ingresar.
    await page.goto('/registro');
    await page.getByLabel('Tu nombre').fill(ownerName);
    await page.getByLabel('Correo electrónico').fill(ownerEmail);
    await page.getByLabel('Contraseña').fill(ownerPassword);
    await page.getByRole('button', { name: 'Crear mi cuenta' }).click();

    await expect(page.getByRole('heading', { name: 'Tu cuenta ya está lista' })).toBeVisible();
    await page.getByRole('link', { name: 'Ingresar a mi cuenta' }).click();
    await expect(page).toHaveURL('/ingresar');

    await page.getByLabel('Correo electrónico').fill(ownerEmail);
    await page.getByLabel('Contraseña').fill(ownerPassword);
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('link', { name: 'Crear mi ficha' })).toBeVisible();

    // 2. Crear el negocio en /mi-ficha y verificar el aviso de revisión en /.
    await page.getByRole('link', { name: 'Crear mi ficha' }).click();
    await expect(page).toHaveURL('/mi-ficha');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Datos de tu negocio' }),
    ).toBeVisible();

    await page.getByLabel('Nombre').fill(businessName);
    await page.getByLabel('Rubro').selectOption({ label: 'Panadería' });
    await page.getByLabel('Localidad').selectOption({ label: 'Bella Vista, Corrientes' });
    await page.getByLabel('Descripción corta').fill('Pan casero de prueba E2E.');
    await page.getByLabel('Transferencia').check();
    await page.getByLabel('Hago entregas a domicilio').check();
    await page.getByRole('button', { name: 'Crear ficha' }).click();

    await expect(page.getByRole('status')).toBeVisible();

    await page
      .getByRole('navigation', { name: 'Panel' })
      .getByRole('link', { name: 'Inicio' })
      .click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: 'Tu negocio está en revisión' })).toBeVisible();

    // 3. Cargar horario del lunes en /horarios y confirmar el guardado.
    await page
      .getByRole('navigation', { name: 'Panel' })
      .getByRole('link', { name: 'Horarios' })
      .click();
    await expect(page).toHaveURL('/horarios');
    await expect(page.getByRole('heading', { level: 1, name: 'Cuándo abrís' })).toBeVisible();

    const mondaySwitch = page.getByRole('switch', { name: 'Lunes abierto' });
    await mondaySwitch.click();
    await expect(mondaySwitch).toHaveAttribute('aria-checked', 'true');

    await page.getByRole('button', { name: 'Guardar horario' }).click();
    await expect(page.getByRole('status')).toHaveText('Horario guardado.');

    // 4. Cerrar sesión, entrar como administrador y aprobar la solicitud.
    await page.locator('aside').getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL('/ingresar');

    await page.getByLabel('Correo electrónico').fill(ADMIN_EMAIL);
    await page.getByLabel('Contraseña').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page).toHaveURL('/admin/solicitudes');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Solicitudes de negocios' }),
    ).toBeVisible();

    const pendingBusinessCard = page.locator('article', {
      has: page.getByRole('heading', { name: businessName }),
    });
    await expect(pendingBusinessCard).toBeVisible();
    await expect(pendingBusinessCard.getByText(new RegExp(ownerName))).toBeVisible();

    await pendingBusinessCard.getByRole('button', { name: 'Aprobar' }).click();
    await expect(page.getByRole('status')).toHaveText('Negocio aprobado y publicado.');
    await expect(pendingBusinessCard).toHaveCount(0);

    // 5. Volver como dueño, verificar aprobación, alternar "Hoy no abro" y dar de baja el negocio.
    await page.locator('aside').getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL('/ingresar');

    await page.getByLabel('Correo electrónico').fill(ownerEmail);
    await page.getByLabel('Contraseña').fill(ownerPassword);
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { level: 1, name: businessName })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Tu negocio está en revisión' })).toHaveCount(0);

    const closedTodaySwitch = page.getByRole('switch', { name: 'Hoy no abro' });
    await expect(closedTodaySwitch).toHaveAttribute('aria-checked', 'false');
    await closedTodaySwitch.click();
    await expect(closedTodaySwitch).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('button', { name: 'Guardar estado' }).click();
    await expect(
      page.locator('main').getByText('Hoy no abre', { exact: true }).first(),
    ).toBeVisible();

    await closedTodaySwitch.click();
    await expect(closedTodaySwitch).toHaveAttribute('aria-checked', 'false');
    await page.getByRole('button', { name: 'Guardar estado' }).click();
    await expect(page.locator('main').getByText('Hoy no abre', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Guardar estado' })).toBeDisabled();

    await page
      .getByRole('navigation', { name: 'Panel' })
      .getByRole('link', { name: 'Mi ficha' })
      .click();
    await expect(page).toHaveURL('/mi-ficha');

    await page.getByRole('button', { name: 'Dar de baja mi negocio' }).click();
    await page.getByRole('button', { name: 'Sí, dar de baja' }).click();

    await expect(page.getByRole('button', { name: 'Crear ficha' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Dar de baja mi negocio' })).toHaveCount(0);
  });
});
