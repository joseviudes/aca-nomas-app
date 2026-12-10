import { expect, test } from '@playwright/test';
import {
  BAKERY,
  CAFE,
  MOBILE,
  businessCard,
  expectNoHorizontalScroll,
  filtersButton,
  filtersDialog,
  nearbySwitch,
  openNowToggle,
  search,
  searchBox,
  whereBox,
} from './helpers';

// Listado de la web (US-01), búsqueda por texto (US-02), filtro por rubro (US-03), abierto ahora
// (US-04), orden y distancia (US-05, US-06) y foto (US-11).
test.describe('listado', () => {
  test('el inicio muestra el header limpio, el hero con barra doble y el listado de comercios', async ({
    page,
  }) => {
    await page.goto('/');

    const header = page.getByRole('banner');
    await expect(header.getByRole('link', { name: 'AcáNomás' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Sumá tu negocio' })).toHaveAttribute(
      'href',
      /\/registro$/,
    );

    await expect(
      page.getByRole('heading', { level: 1, name: 'Encontrá comercios abiertos cerca tuyo' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /^\d+ comercios?$/ })).toBeVisible();
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(businessCard(page, BAKERY.name)).toBeVisible();
    // Los negocios del seed tienen foto WebP precargada.
    await expect(
      page
        .getByRole('article')
        .filter({ has: businessCard(page, BAKERY.name) })
        .locator('img'),
    ).toBeVisible();
    // Acceso discreto para dueños en el pie hacia el panel.
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: 'Acceso al panel' })).toHaveAttribute(
      'href',
      /\/ingresar$/,
    );
    await expect(footer.getByRole('link', { name: 'Sumá tu negocio' })).toHaveAttribute(
      'href',
      /\/registro$/,
    );
    await expectNoHorizontalScroll(page);
  });

  test('escribir en "Qué buscás" filtra el listado y pasa la búsqueda a la URL', async ({
    page,
  }) => {
    await page.goto('/');
    await search(page, 'cafe', '/?q=cafe');
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(businessCard(page, BAKERY.name)).toBeHidden();
    await expect(searchBox(page)).toHaveValue('cafe');
    await expectNoHorizontalScroll(page);
  });

  test('una búsqueda dentro de un rubro conserva los dos parámetros', async ({ page }) => {
    await page.goto(`/?rubro=${CAFE.category}`);
    await search(page, 'estacion', `/?q=estacion&rubro=${CAFE.category}`);
    await expect(businessCard(page, CAFE.name)).toBeVisible();

    await filtersButton(page).click();
    await expect(filtersDialog(page).getByRole('button', { name: 'Cafetería' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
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

  test('activar "Solo abiertos ahora" desde Filtros actualiza la URL y muestra solo abiertos o el estado vacío', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(businessCard(page, CAFE.name)).toBeVisible();

    await filtersButton(page).click();
    const toggle = openNowToggle(page);
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await toggle.click();
    await filtersDialog(page).getByRole('button', { name: 'Ver resultados' }).click();

    await expect(page).toHaveURL('/?abierto=si');

    const resultsHeading = page
      .getByRole('heading', { level: 2, name: /^\d+ comercios?(?: en .+)?$/ })
      .filter({ visible: true });
    const emptyMessage = page.getByText('Nada abierto por ahora.');

    await expect(resultsHeading.or(emptyMessage)).toBeVisible();

    if (await resultsHeading.isVisible()) {
      const cards = page.getByRole('article');
      await expect(
        cards.getByText('Cerrado', { exact: true }).filter({ visible: true }),
      ).toHaveCount(0);
      await expect(
        cards.getByText('Hoy no abre', { exact: true }).filter({ visible: true }),
      ).toHaveCount(0);
      await expect(
        cards.getByText('Pausado', { exact: true }).filter({ visible: true }),
      ).toHaveCount(0);
    } else {
      await expect(emptyMessage).toBeVisible();
      await page.getByRole('link', { name: 'Ver todos, aunque estén cerrados' }).click();
      await expect(page).toHaveURL('/');
    }
  });

  test('una búsqueda sin resultados con "Abierto ahora" muestra el estado vacío contextual', async ({
    page,
  }) => {
    await page.goto('/?q=zzzz&abierto=si');

    await expect(
      page.getByRole('main').getByText('No encontramos negocios abiertos ahora para «zzzz».'),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Ver todos, aunque estén cerrados' }).click();

    await expect(page).toHaveURL('/?q=zzzz');
  });

  test('activar "Solo abiertos ahora" dentro de un rubro conserva los dos parámetros', async ({
    page,
  }) => {
    await page.goto(`/?rubro=${CAFE.category}`);
    await expect(businessCard(page, CAFE.name)).toBeVisible();

    await filtersButton(page).click();
    await openNowToggle(page).click();
    await filtersDialog(page).getByRole('button', { name: 'Ver resultados' }).click();

    await expect(page).toHaveURL(`/?rubro=${CAFE.category}&abierto=si`);
  });

  test('sin permiso de ubicación muestra el aviso, el orden por nombre y el listado sin distancias', async ({
    context,
    page,
  }) => {
    await context.clearPermissions();
    await page.goto('/');

    const banner = page.getByRole('complementary', { name: 'Ubicación' }).filter({ visible: true });
    await expect(banner).toBeVisible();
    await expect(banner.getByRole('button', { name: 'Usar mi ubicación' })).toBeVisible();
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(businessCard(page, BAKERY.name)).toBeVisible();
    await expect(page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true })).toHaveCount(0);

    await filtersButton(page).click();
    await expect(nearbySwitch(page)).toHaveAttribute('aria-checked', 'false');
    await filtersDialog(page).getByRole('button', { name: 'Ver resultados' }).click();
    await expectNoHorizontalScroll(page);
  });

  test('con permiso de ubicación oculta el aviso y ordena por cercanía', async ({
    context,
    page,
  }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -28.761, longitude: -58.859 });
    await page.goto('/');

    await expect(
      page.getByRole('complementary', { name: 'Ubicación' }).filter({ visible: true }),
    ).toHaveCount(0);
    await expect(businessCard(page, CAFE.name)).toBeVisible();

    const distanceItems = page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true });
    const distanceCount = await distanceItems.count();
    for (let index = 0; index < distanceCount; index += 1) {
      await expect(distanceItems.nth(index)).toHaveText(/· (?:\d+ m|\d+,\d km)$/);
    }
    await expectNoHorizontalScroll(page);
  });

  test('apagar y reactivar "Cerca mío" desde Filtros oculta y restaura las distancias', async ({
    context,
    page,
  }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -28.761, longitude: -58.859 });
    await page.goto('/');

    const distanceItems = page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true });
    await expect(distanceItems.first()).toBeVisible();

    await filtersButton(page).click();
    const toggle = nearbySwitch(page);
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await toggle.click();
    await filtersDialog(page).getByRole('button', { name: 'Ver resultados' }).click();

    await expect(distanceItems).toHaveCount(0);

    await filtersButton(page).click();
    await expect(nearbySwitch(page)).toHaveAttribute('aria-checked', 'false');
    await nearbySwitch(page).click();
    await filtersDialog(page).getByRole('button', { name: 'Ver resultados' }).click();

    await expect(distanceItems.first()).toBeVisible();
    await expectNoHorizontalScroll(page);
  });

  test('con ubicación lejana muestra el aviso de cobertura y "Explorar sin ubicación" apaga "Cerca mío"', async ({
    context,
    page,
  }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -34.6037, longitude: -58.3816 });
    await page.goto('/');

    const coverageBanner = page
      .getByRole('complementary', { name: 'Cobertura' })
      .filter({ visible: true });

    await expect(coverageBanner).toBeVisible();
    await expect(
      coverageBanner.getByText(
        'Todavía no hay comercios registrados en tu zona. Estás viendo los negocios disponibles.',
      ),
    ).toBeVisible();

    await coverageBanner.getByRole('button', { name: 'Explorar sin ubicación' }).click();

    await expect(coverageBanner).toHaveCount(0);
    await expect(page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true })).toHaveCount(0);
    await expectNoHorizontalScroll(page);
  });

  test('filtrar localidad desde "Dónde" escribiendo "go" + Enter preserva filtros y permite volver a "Todas las localidades"', async ({
    page,
  }) => {
    await page.goto(`/?rubro=${CAFE.category}`);

    const where = whereBox(page);
    await expect(where).toHaveValue('Todas las localidades');
    await where.click();
    await where.fill('go');
    await expect(page.getByText('Enter ↵')).toBeVisible();
    await where.press('Enter');

    await expect(page).toHaveURL(`/?locality=goya&rubro=${CAFE.category}`);
    await expect(where).toHaveValue('Goya, Corrientes');

    await where.click();
    await page.getByRole('option', { name: /Todas las localidades/ }).click();

    await expect(page).toHaveURL(`/?rubro=${CAFE.category}`);
    await expect(where).toHaveValue('Todas las localidades');
  });

  test('elegir una localidad manualmente desde "Dónde" apaga "Cerca mío"', async ({
    context,
    page,
  }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -28.761, longitude: -58.859 });
    await page.goto('/');

    await expect(
      page
        .getByText(/· (?:\d+ m|\d+,\d km)$/)
        .filter({ visible: true })
        .first(),
    ).toBeVisible();

    const where = whereBox(page);
    await where.click();
    await where.fill('go');
    await where.press('Enter');

    await expect(page).toHaveURL('/?locality=goya');
    await expect(page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true })).toHaveCount(0);
  });

  test.describe('a 390 px', () => {
    test.use({ viewport: MOBILE });

    test('la página no se desplaza de costado', async ({ page }) => {
      await page.goto('/');
      await expect(businessCard(page, CAFE.name)).toBeVisible();
      await expect(filtersButton(page)).toBeVisible();

      await expectNoHorizontalScroll(page);
    });

    test('abrir el modal Filtros no produce scroll horizontal', async ({ page }) => {
      await page.goto('/');
      await filtersButton(page).click();
      await expect(filtersDialog(page)).toBeVisible();

      await expectNoHorizontalScroll(page);
    });

    test('abrir el combobox "Dónde" no produce scroll horizontal', async ({ page }) => {
      await page.goto('/');
      // Reintenta por si el primer clic ocurre antes de que React hidrate el combobox.
      await expect(async () => {
        await whereBox(page).click();
        await expect(page.getByRole('listbox', { name: 'Localidades' })).toBeVisible({
          timeout: 2_000,
        });
      }).toPass({ timeout: 15_000 });

      await expectNoHorizontalScroll(page);
    });
  });
});
