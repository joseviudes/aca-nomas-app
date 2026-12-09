-- Seguridad a nivel de fila (RLS) en todas las tablas de `public` (D-72).
--
-- Supabase expone el esquema `public` por una API REST (Data API) a los roles `anon` y
-- `authenticated`. AcáNomás no usa esa API: la API propia (Express + Prisma) entra como dueño de las
-- tablas (`postgres`), que se salta RLS. Con RLS activo y sin políticas, esos dos roles no ven ni
-- cambian ninguna fila.
--
-- Cada tabla nueva de una migración posterior debe sumar su propia línea `ENABLE ROW LEVEL SECURITY`:
-- la prueba tests/unit/prisma/migrations-rls.test.ts falla si falta.
--
-- En el PostgreSQL local de Docker y en la CI no existen los roles `anon` y `authenticated`: activar
-- RLS no los necesita, y la revocación de permisos de más abajo solo corre si existen.

ALTER TABLE "localities" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "businesses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "opening_hours" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "contact_channels" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "favorites" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "business_reviews" ENABLE ROW LEVEL SECURITY;

-- `_prisma_migrations` no sale de ninguna migración: Prisma la crea antes de aplicar la primera. Por eso
-- se activa con una guarda, por si algún día se corre este archivo sin ella.
DO $$
BEGIN
  IF to_regclass('public._prisma_migrations') IS NOT NULL THEN
    ALTER TABLE public._prisma_migrations ENABLE ROW LEVEL SECURITY;
  END IF;
END
$$;

-- Segunda capa: sin permisos de tabla, `anon` y `authenticated` no podrían leer nada aunque alguien
-- agregara una política por error. También se quitan los permisos por defecto de las tablas que se
-- creen después (los que otorga Supabase) con el rol que migra. No se toca `service_role`, que usa la
-- API para Supabase Storage y se salta RLS.
DO $$
DECLARE
  api_role text;
BEGIN
  FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', api_role);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', api_role);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', api_role);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', api_role);
    END IF;
  END LOOP;
END
$$;
