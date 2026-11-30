import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// La web y el panel tienen copias del http-client y de la regla de imports entre módulos (D-30,
// D-31). Estas pruebas fallan si una copia cambia y la otra no. Las de shared/ui están en
// ui/theme.test.ts.
const OTHER_APP = 'panel';

const appRoot = fileURLToPath(new URL('../../../', import.meta.url));
const otherRoot = fileURLToPath(new URL(`../../../../${OTHER_APP}/`, import.meta.url));

const read = (path: string) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');

// Saca las regex de `no-restricted-imports` del texto del archivo, en el orden en que aparecen.
function importRegexes(configPath: string): string[] {
  const regexes = [...read(configPath).matchAll(/regex:\s*'([^']+)'/g)].map((match) => match[1]);
  if (regexes.length === 0) throw new Error(`No se encontró ninguna regex en ${configPath}`);
  return regexes;
}

// Deja solo el código que tiene que ser igual en las dos copias del http-client. Quita, de forma
// explícita, lo que se sabe que cambia entre apps:
// - los import, porque la web importa env con el alias `@/` y el panel con una ruta relativa;
// - la función apiBaseUrl de la web, que elige API_INTERNAL_URL en el servidor (D-33);
// - la expresión de la URL base: `${apiBaseUrl()}` en la web y `${env.VITE_API_URL}` en el panel;
// - los comentarios, porque cada copia explica lo propio de su app (en la web, el caché de Next y
//   que `credentials` no tiene efecto en el servidor).
function httpClientCode(root: string): string {
  return read(`${root}src/shared/api/http-client.ts`)
    .replace(/^import .*\n/gm, '')
    .replace(/^function apiBaseUrl\(\)[\s\S]*?^}\n/m, '')
    .replace(/\$\{(apiBaseUrl\(\)|env\.VITE_API_URL)\}/g, '${BASE_URL}')
    .replace(/^\s*\/\/.*\n/gm, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

// Dentro de Docker cada contenedor tiene solo su app: ahí no se compara. En la CI y en tu máquina, sí.
describe.skipIf(!existsSync(otherRoot))(`copias compartidas con ${OTHER_APP}/`, () => {
  it('shared/api/api-error.ts es igual', () => {
    expect(read(`${otherRoot}src/shared/api/api-error.ts`)).toBe(
      read(`${appRoot}src/shared/api/api-error.ts`),
    );
  });

  it('shared/api/http-client.ts solo cambia en la URL base', () => {
    const web = httpClientCode(appRoot);
    // Si la normalización deja de encontrar la URL base, la prueba compararía de más o de menos.
    expect(web).toContain('fetch(`${BASE_URL}${path}`');
    expect(web).not.toContain('apiBaseUrl');
    expect(httpClientCode(otherRoot)).toBe(web);
  });

  it('las regex de no-restricted-imports son iguales', () => {
    expect(importRegexes(`${otherRoot}eslint.config.js`)).toEqual(
      importRegexes(`${appRoot}eslint.config.mjs`),
    );
  });
});
