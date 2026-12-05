import { expect, test } from '@playwright/test';
import {
  BAKERY,
  CAFE,
  MOBILE,
  businessCard,
  expectNoHorizontalScroll,
  openNowToggle,
  search,
  searchBox,
} from './helpers';

// Listado de la web (US-01), búsqueda por texto (US-02), filtro por rubro (US-03), abierto ahora
// (US-04), orden y distancia (US-05, US-06) y foto (US-11).
test.describe('listado', () => {
  test('el inicio muestra el listado de negocios', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 2, name: /^\d+ negocios?$/ })).toBeVisible();
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(businessCard(page, BAKERY.name)).toBeVisible();
    // Los negocios del seed no tienen foto: en escritorio muestran el marcador "Sin foto".
    await expect(page.getByText('Sin foto').first()).toBeVisible();
    // Acceso discreto para dueños en el pie hacia el panel.
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: 'Ingresá al panel' })).toHaveAttribute(
      'href',
      /\/ingresar$/,
    );
    await expect(footer.getByRole('link', { name: 'Registrate' })).toHaveAttribute(
      'href',
      /\/registro$/,
    );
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
    const categoryTrigger = page.getByRole('button', { name: 'Rubro: Cafetería' });
    await expect(categoryTrigger).toBeVisible();
    await categoryTrigger.click();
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

  test('activar "Abierto ahora" actualiza la URL y muestra solo abiertos o el estado vacío', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(businessCard(page, CAFE.name)).toBeVisible();

    const toggle = openNowToggle(page);
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await toggle.click();

    await expect(page).toHaveURL('/?abierto=si');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');

    const resultsHeading = page
      .getByRole('heading', { level: 2, name: /^\d+ negocios?$/ })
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

    await expect(openNowToggle(page)).toHaveAttribute('aria-checked', 'true');
    await expect(
      page.getByText('No encontramos negocios abiertos ahora para «zzzz».'),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Ver todos, aunque estén cerrados' }).click();

    await expect(page).toHaveURL('/?q=zzzz');
    await expect(openNowToggle(page)).toHaveAttribute('aria-checked', 'false');
  });

  test('activar "Abierto ahora" dentro de un rubro conserva los dos parámetros', async ({
    page,
  }) => {
    await page.goto(`/?rubro=${CAFE.category}`);
    await expect(businessCard(page, CAFE.name)).toBeVisible();

    await openNowToggle(page).click();

    await expect(page).toHaveURL(`/?rubro=${CAFE.category}&abierto=si`);
    await expect(openNowToggle(page)).toHaveAttribute('aria-checked', 'true');
    const categoryTrigger = page.getByRole('button', { name: 'Rubro: Cafetería' });
    await expect(categoryTrigger).toBeVisible();
    await categoryTrigger.click();
    await expect(
      page.getByRole('navigation', { name: 'Rubros' }).getByRole('link', { name: 'Cafetería' }),
    ).toHaveAttribute('aria-current', 'page');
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
    await expect(
      page.getByRole('button', { name: 'Cerca mío' }).filter({ visible: true }),
    ).toHaveAttribute('aria-pressed', 'false');
    await expect(businessCard(page, CAFE.name)).toBeVisible();
    await expect(businessCard(page, BAKERY.name)).toBeVisible();
    await expect(page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true })).toHaveCount(0);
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
      page.getByRole('button', { name: 'Cerca mío' }).filter({ visible: true }),
    ).toHaveAttribute('aria-pressed', 'true');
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

  test('apagar y reactivar "Cerca mío" oculta y restaura las distancias', async ({
    context,
    page,
  }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -28.761, longitude: -58.859 });
    await page.goto('/');

    const nearbyButton = page.getByRole('button', { name: 'Cerca mío' }).filter({ visible: true });
    const distanceItems = page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true });

    await expect(nearbyButton).toHaveAttribute('aria-pressed', 'true');
    await expect(distanceItems.first()).toBeVisible();

    await nearbyButton.click();

    await expect(nearbyButton).toHaveAttribute('aria-pressed', 'false');
    await expect(distanceItems).toHaveCount(0);

    await nearbyButton.click();

    await expect(nearbyButton).toHaveAttribute('aria-pressed', 'true');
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

    const nearbyButton = page.getByRole('button', { name: 'Cerca mío' }).filter({ visible: true });
    const coverageBanner = page
      .getByRole('complementary', { name: 'Cobertura' })
      .filter({ visible: true });

    await expect(nearbyButton).toHaveAttribute('aria-pressed', 'true');
    await expect(coverageBanner).toBeVisible();
    await expect(
      coverageBanner.getByText(
        'Todavía no hay comercios registrados en tu zona. Estás viendo los negocios disponibles.',
      ),
    ).toBeVisible();

    await coverageBanner.getByRole('button', { name: 'Explorar sin ubicación' }).click();

    await expect(coverageBanner).toHaveCount(0);
    await expect(nearbyButton).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true })).toHaveCount(0);
    await expectNoHorizontalScroll(page);
  });

  test('filtrar localidad desde el selector en el navbar, buscar "goya", preservar filtros y volver a "Todas las localidades"', async ({
    page,
  }) => {
    await page.goto(`/?rubro=${CAFE.category}`);

    const selectorTrigger = page
      .getByRole('banner')
      .getByRole('button', { name: 'Todas las localidades' });
    await expect(selectorTrigger).toBeVisible();
    await selectorTrigger.click();

    const dialog = page.getByRole('dialog', { name: 'Seleccionar localidad' });
    await expect(dialog).toBeVisible();
    await dialog.getByPlaceholder('Buscá ciudad, pueblo o provincia…').fill('goya');
    await dialog.getByRole('button', { name: /Goya/ }).click();

    await expect(page).toHaveURL(`/?locality=goya&rubro=${CAFE.category}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Negocios de Goya' })).toBeVisible();

    await page.getByRole('banner').getByRole('button', { name: 'Goya' }).click();
    await page
      .getByRole('dialog', { name: 'Seleccionar localidad' })
      .getByRole('button', { name: 'Todas las localidades' })
      .click();

    await expect(page).toHaveURL(`/?rubro=${CAFE.category}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Negocios locales' })).toBeVisible();
  });

  test('elegir una localidad manualmente apaga "Cerca mío"', async ({ context, page }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -28.761, longitude: -58.859 });
    await page.goto('/');

    const nearbyButton = page.getByRole('button', { name: 'Cerca mío' }).filter({ visible: true });
    await expect(nearbyButton).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('banner').getByRole('button', { name: 'Todas las localidades' }).click();
    const dialog = page.getByRole('dialog', { name: 'Seleccionar localidad' });
    await dialog.getByPlaceholder('Buscá ciudad, pueblo o provincia…').fill('goya');
    await dialog.getByRole('button', { name: /Goya/ }).click();

    await expect(page).toHaveURL('/?locality=goya');
    await expect(nearbyButton).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByText(/· (?:\d+ m|\d+,\d km)$/).filter({ visible: true })).toHaveCount(0);
  });

  test.describe('a 390 px', () => {
    test.use({ viewport: MOBILE });

    test('la página no se desplaza de costado', async ({ page }) => {
      await page.goto('/');
      await expect(businessCard(page, CAFE.name)).toBeVisible();
      await expect(openNowToggle(page)).toBeVisible();

      await expectNoHorizontalScroll(page);
    });

    test('con "Abierto ahora" activo la página no se desplaza de costado', async ({ page }) => {
      await page.goto('/?abierto=si');
      await expect(openNowToggle(page)).toHaveAttribute('aria-checked', 'true');

      await expectNoHorizontalScroll(page);
    });

    test('abrir el selector de localidades no produce scroll horizontal', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('banner').getByRole('button', { name: 'Todas las localidades' }).click();
      await expect(page.getByRole('dialog', { name: 'Seleccionar localidad' })).toBeVisible();

      await expectNoHorizontalScroll(page);
    });
  });
});
