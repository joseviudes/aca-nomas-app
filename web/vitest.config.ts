import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Mismo criterio que el backend: las pruebas van en tests/, replicando la ruta de src/.
export default defineConfig({
  resolve: {
    // El mismo alias que tsconfig.json: `@/config/env` apunta a src/config/env.
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    // La mayoría de las pruebas son de lógica sin pantalla (api, domain, schemas) y corren en Node,
    // que es más rápido. Las de hooks y componentes piden un navegador simulado con
    // `// @vitest-environment jsdom` en la primera línea del archivo (D-53).
    environment: 'node',
  },
});
