-- Agrega metadatos geográficos y slug a localidades de forma segura sobre bases con datos previos.

-- 1. Agregar columnas como opcionales para poder completar las filas existentes.
ALTER TABLE "localities"
ADD COLUMN "slug" TEXT,
ADD COLUMN "province" TEXT,
ADD COLUMN "latitude" DOUBLE PRECISION,
ADD COLUMN "longitude" DOUBLE PRECISION;

-- 2. Completar Mantilla y cualquier otra localidad previa con valores seguros.
UPDATE "localities"
SET
  "slug" = 'mantilla',
  "province" = 'Corrientes',
  "latitude" = -28.7514,
  "longitude" = -58.6531
WHERE "name" = 'Mantilla';

UPDATE "localities"
SET
  "slug" = COALESCE("slug", TRIM(BOTH '-' FROM LOWER(REGEXP_REPLACE("name", '[^a-zA-Z0-9]+', '-', 'g')))),
  "province" = COALESCE("province", 'Corrientes'),
  "latitude" = COALESCE("latitude", -28.7514),
  "longitude" = COALESCE("longitude", -58.6531)
WHERE "slug" IS NULL
   OR "province" IS NULL
   OR "latitude" IS NULL
   OR "longitude" IS NULL;

-- 3. Marcar las columnas como obligatorias y asegurar unicidad del slug.
ALTER TABLE "localities"
ALTER COLUMN "slug" SET NOT NULL,
ALTER COLUMN "province" SET NOT NULL,
ALTER COLUMN "latitude" SET NOT NULL,
ALTER COLUMN "longitude" SET NOT NULL;

CREATE UNIQUE INDEX "localities_slug_key" ON "localities"("slug");

-- 4. Restricciones CHECK de D-22: rangos geográficos válidos para las coordenadas de la localidad.
ALTER TABLE "localities" ADD CONSTRAINT "localities_latitude_check" CHECK ("latitude" BETWEEN -90 AND 90);
ALTER TABLE "localities" ADD CONSTRAINT "localities_longitude_check" CHECK ("longitude" BETWEEN -180 AND 180);
