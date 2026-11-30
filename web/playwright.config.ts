import { defineConfig, devices } from '@playwright/test';

// Pruebas de punta a punta (D-55): abren la web en un navegador de verdad, contra la API y la base
// con el seed. No levantan nada: la web, la API y la base tienen que estar corriendo.
// Van en e2e/ y no en tests/, así Vitest no las toma.
export default defineConfig({
  testDir: 'e2e',
  // En local la web corre con `next dev`, que compila cada ruta la primera vez que se abre: puede
  // tardar más que los 30 s por defecto. En la CI la web ya está compilada.
  timeout: 60_000,
  // En la CI, una prueba que se olvidó un `.only` hace fallar la corrida en lugar de saltear el resto.
  forbidOnly: !!process.env.CI,
  // Un reintento en la CI: si pasa al segundo intento, el reporte la marca como inestable.
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3001',
    // Capturas y trazas solo de lo que falla: son las que sirven para entender el error.
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  // Solo Chromium: alcanza para el MVP y es el más rápido de instalar (D-55).
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
