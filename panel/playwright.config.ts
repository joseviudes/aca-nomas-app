import { defineConfig, devices } from '@playwright/test';

// Pruebas de punta a punta del panel (D-55): abren el panel en un navegador real contra la API y
// la base con el seed. No levantan servidores: el panel, la API y la base tienen que estar corriendo.
// Van en e2e/ y no en tests/, así Vitest no las toma.
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_PANEL_URL ?? 'http://localhost:3002',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  // Solo Chromium: alcanza para el MVP y reutiliza el navegador ya instalado (D-55).
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
