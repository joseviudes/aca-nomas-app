import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import openapiTS, { astToString, type OpenAPI3 } from 'openapi-typescript';
import { createOpenApiDocument } from '../src/openapi.js';
import {
  BUSINESS_STATES,
  CHANNEL_TYPES,
  CONTROL_CHARACTERS_PATTERN,
  DEFAULT_PAGE_SIZE,
  INSTAGRAM_PATTERN_SOURCE,
  LOCAL_TIME_PATTERN_SOURCE,
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PAGE_SIZE,
  MAX_PASSWORD_LENGTH,
  MAX_PHOTO_SIZE_BYTES,
  MAX_REVIEW_COMMENT_LENGTH,
  MAX_REVIEW_RATING,
  MAX_SEARCH_LENGTH,
  MAX_SHIFTS_PER_DAY,
  MAX_USER_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MIN_REVIEW_RATING,
  PAYMENT_METHODS,
  PHOTO_MIME_TYPES,
  REGISTERABLE_ROLES,
  SLUG_PATTERN_SOURCE,
  STATUS_REASONS,
  USER_ROLES,
  WHATSAPP_PATTERN_SOURCE,
} from '../src/shared/contract/constants.js';

const GENERATED_HEADER =
  '// Archivo generado por backend (npm run contract:export). No editar a mano.';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const backendRoot = resolve(scriptDir, '..');
const repoRoot = resolve(backendRoot, '..');

function writeLfFile(filePath: string, content: string): void {
  mkdirSync(dirname(filePath), { recursive: true });
  const normalized = content.replace(/\r\n/g, '\n');
  const withTrailingNewline = normalized.endsWith('\n') ? normalized : `${normalized}\n`;
  writeFileSync(filePath, withTrailingNewline, 'utf8');
}

function renderConstantsModule(): string {
  return [
    GENERATED_HEADER,
    '',
    `export const DEFAULT_PAGE_SIZE = ${JSON.stringify(DEFAULT_PAGE_SIZE)} as const;`,
    `export const MAX_PAGE_SIZE = ${JSON.stringify(MAX_PAGE_SIZE)} as const;`,
    `export const MAX_SEARCH_LENGTH = ${JSON.stringify(MAX_SEARCH_LENGTH)} as const;`,
    `export const MAX_DESCRIPTION_LENGTH = ${JSON.stringify(MAX_DESCRIPTION_LENGTH)} as const;`,
    `export const MAX_NAME_LENGTH = ${JSON.stringify(MAX_NAME_LENGTH)} as const;`,
    `export const MIN_PASSWORD_LENGTH = ${JSON.stringify(MIN_PASSWORD_LENGTH)} as const;`,
    `export const MAX_PASSWORD_LENGTH = ${JSON.stringify(MAX_PASSWORD_LENGTH)} as const;`,
    `export const MAX_USER_NAME_LENGTH = ${JSON.stringify(MAX_USER_NAME_LENGTH)} as const;`,
    `export const USER_ROLES = ${JSON.stringify(USER_ROLES)} as const;`,
    `export const REGISTERABLE_ROLES = ${JSON.stringify(REGISTERABLE_ROLES)} as const;`,
    `export const MIN_REVIEW_RATING = ${JSON.stringify(MIN_REVIEW_RATING)} as const;`,
    `export const MAX_REVIEW_RATING = ${JSON.stringify(MAX_REVIEW_RATING)} as const;`,
    `export const MAX_REVIEW_COMMENT_LENGTH = ${JSON.stringify(MAX_REVIEW_COMMENT_LENGTH)} as const;`,
    `export const MAX_PHOTO_SIZE_BYTES = ${JSON.stringify(MAX_PHOTO_SIZE_BYTES)} as const;`,
    `export const PHOTO_MIME_TYPES = ${JSON.stringify(PHOTO_MIME_TYPES)} as const;`,
    `export const MAX_SHIFTS_PER_DAY = ${JSON.stringify(MAX_SHIFTS_PER_DAY)} as const;`,
    `export const BUSINESS_STATES = ${JSON.stringify(BUSINESS_STATES)} as const;`,
    `export const STATUS_REASONS = ${JSON.stringify(STATUS_REASONS)} as const;`,
    `export const PAYMENT_METHODS = ${JSON.stringify(PAYMENT_METHODS)} as const;`,
    `export const CHANNEL_TYPES = ${JSON.stringify(CHANNEL_TYPES)} as const;`,
    `export const WHATSAPP_PATTERN_SOURCE = ${JSON.stringify(WHATSAPP_PATTERN_SOURCE)} as const;`,
    `export const INSTAGRAM_PATTERN_SOURCE = ${JSON.stringify(INSTAGRAM_PATTERN_SOURCE)} as const;`,
    `export const SLUG_PATTERN_SOURCE =${JSON.stringify(SLUG_PATTERN_SOURCE)} as const;`,
    `export const LOCAL_TIME_PATTERN_SOURCE = ${JSON.stringify(LOCAL_TIME_PATTERN_SOURCE)} as const;`,
    `export const CONTROL_CHARACTERS_PATTERN = ${JSON.stringify(CONTROL_CHARACTERS_PATTERN)} as const;`,
    '',
  ].join('\n');
}

async function main(): Promise<void> {
  const document = createOpenApiDocument();
  const openApiJson = `${JSON.stringify(document, null, 2)}\n`;

  writeLfFile(resolve(backendRoot, 'openapi.json'), openApiJson);

  const ast = await openapiTS(document as OpenAPI3, { enum: false });
  const typesSource = `${GENERATED_HEADER}\n\n${astToString(ast)}`;
  const constantsSource = renderConstantsModule();

  for (const app of ['web', 'panel'] as const) {
    const contractDir = resolve(repoRoot, app, 'src/shared/api/contract');
    writeLfFile(resolve(contractDir, 'api-types.generated.ts'), typesSource);
    writeLfFile(resolve(contractDir, 'api-constants.generated.ts'), constantsSource);
  }
}

await main();
