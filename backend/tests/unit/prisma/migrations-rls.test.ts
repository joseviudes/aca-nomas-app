import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// Lee los SQL de las migraciones sin conectarse a ninguna base (las pruebas no usan Postgres).
const MIGRATIONS_DIR = fileURLToPath(new URL('../../../prisma/migrations', import.meta.url));

function readMigrationSql(): string[] {
  return readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((name) => readFileSync(join(MIGRATIONS_DIR, name, 'migration.sql'), 'utf8'));
}

function matchNames(sql: string, pattern: RegExp): string[] {
  return [...sql.matchAll(pattern)].flatMap((match) => (match[1] ? [match[1]] : []));
}

describe('migrations: row level security (D-72)', () => {
  const sqlFiles = readMigrationSql();
  const created = new Set<string>();
  const secured = new Set<string>();

  for (const sql of sqlFiles) {
    for (const table of matchNames(sql, /CREATE TABLE\s+(?:IF NOT EXISTS\s+)?"([^"]+)"/gi)) {
      created.add(table);
    }
    for (const table of matchNames(sql, /DROP TABLE\s+(?:IF EXISTS\s+)?"([^"]+)"/gi)) {
      created.delete(table);
    }
    for (const table of matchNames(
      sql,
      /ALTER TABLE\s+(?:ONLY\s+)?"([^"]+)"\s+ENABLE ROW LEVEL SECURITY/gi,
    )) {
      secured.add(table);
    }
  }

  it('finds the tables created by the migrations', () => {
    expect(created.size).toBeGreaterThan(0);
  });

  it('enables RLS on every table created in public', () => {
    const withoutRls = [...created].filter((table) => !secured.has(table));
    expect(
      withoutRls,
      'Agregá `ALTER TABLE "<tabla>" ENABLE ROW LEVEL SECURITY;` en la migración de la tabla nueva',
    ).toEqual([]);
  });
});
