-- Mueve unaccent al esquema `extensions` en Supabase (D-74).
--
-- La migración 20261123180000 hizo CREATE EXTENSION sin indicar esquema, y PostgreSQL la dejó en
-- el primero del search_path: `public`. El Security Advisor de Supabase lo marca («Extension in
-- Public»), porque lo que vive en `public` queda expuesto por la Data API.
--
-- Solo se mueve si existe el esquema `extensions` (Supabase) y la extensión está en `public`. En el
-- PostgreSQL local de Docker y en la CI ese esquema no existe: la extensión se queda donde está y
-- la migración no hace nada. El código llama a unaccent() sin calificar: en Supabase el search_path
-- ("$user", public, extensions) la encuentra en cualquiera de los dos esquemas.

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'extensions')
     AND EXISTS (
       SELECT 1
       FROM pg_extension e
       JOIN pg_namespace n ON n.oid = e.extnamespace
       WHERE e.extname = 'unaccent' AND n.nspname = 'public'
     ) THEN
    ALTER EXTENSION unaccent SET SCHEMA extensions;
  END IF;
END
$$;
