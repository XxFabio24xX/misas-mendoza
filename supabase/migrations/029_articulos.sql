-- 029: artículos del diario (sección Noticias): noticias, reflexiones y notas
-- de liturgia. La Agenda sigue usando la tabla eventos.
--
-- Lectura pública solo de lo publicado. Sin policies de escritura: escriben
-- las Server Actions de app/admin/noticias/actions.ts y la aprobación de
-- solicitudes (campo_editado = 'articulo') con service role.

CREATE TABLE IF NOT EXISTS public.articulos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE,
  titulo text NOT NULL CHECK (length(trim(titulo)) > 0),
  bajada text NOT NULL DEFAULT '',
  cuerpo text NOT NULL DEFAULT '',
  seccion text NOT NULL DEFAULT 'noticia'
    CHECK (seccion IN ('noticia', 'reflexion', 'liturgia')),
  imagen_url text,
  autor text,
  fuente_url text,
  departamento public.departamentos_mza,
  destacado boolean NOT NULL DEFAULT false,
  publicado boolean NOT NULL DEFAULT false,
  publicado_at timestamptz,
  creado_por uuid REFERENCES public.perfiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_articulos_publicados
  ON public.articulos (publicado_at DESC) WHERE publicado;

-- Slug legible y estable, igual que lugares/eventos (migración 009).
CREATE OR REPLACE FUNCTION public.set_articulo_slug() RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  base text;
  candidate text;
  n int := 2;
BEGIN
  IF NEW.slug IS NOT NULL THEN RETURN NEW; END IF;
  base := public.slugify(NEW.titulo);
  IF base = '' THEN base := 'nota'; END IF;
  candidate := base;
  WHILE EXISTS (SELECT 1 FROM public.articulos WHERE slug = candidate AND id <> NEW.id) LOOP
    candidate := base || '-' || n;
    n := n + 1;
  END LOOP;
  NEW.slug := candidate;
  RETURN NEW;
END $$;

CREATE OR REPLACE TRIGGER trg_articulos_slug
  BEFORE INSERT OR UPDATE ON public.articulos
  FOR EACH ROW EXECUTE FUNCTION public.set_articulo_slug();

ALTER TABLE public.articulos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "articulos lectura publica" ON public.articulos;
CREATE POLICY "articulos lectura publica"
  ON public.articulos
  FOR SELECT
  TO anon, authenticated
  USING (publicado);

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.articulos FROM anon, authenticated;
GRANT SELECT ON public.articulos TO anon, authenticated;

-- Rollback:
-- DROP TABLE IF EXISTS public.articulos;
-- DROP FUNCTION IF EXISTS public.set_articulo_slug();
