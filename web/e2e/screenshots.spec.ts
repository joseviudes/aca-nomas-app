import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { CAFE, DESKTOP, MOBILE, businessCard } from './helpers';

// Capturas de página completa para el PR, como pide la plantilla: a 390 px y en escritorio.
// No comparan nada; quedan en test-results/screenshots/ y la CI las sube como artefacto.
const SCREENSHOTS_DIR = path.join(__dirname, '..', 'test-results', 'screenshots');

const screens = [
  {
    name: 'inicio',
    path: '/',
    ready: (page: Page) => businessCard(page, CAFE.name),
  },
  {
    name: 'ficha',
    path: `/negocios/${CAFE.slug}`,
    ready: (page: Page) => page.getByRole('heading', { level: 1, name: CAFE.name }),
  },
];

for (const [size, viewport] of [
  ['390', MOBILE],
  ['1440', DESKTOP],
] as const) {
  test.describe(`capturas a ${size} px`, () => {
    test.use({ viewport });

    for (const screen of screens) {
      test(screen.name, async ({ page }) => {
        await page.goto(screen.path);
        await expect(screen.ready(page)).toBeVisible();

        await page.screenshot({
          path: path.join(SCREENSHOTS_DIR, `${screen.name}-${size}.png`),
          fullPage: true,
        });
      });
    }
  });
}
