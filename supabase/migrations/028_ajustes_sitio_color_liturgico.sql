-- 028: ajustes globales del sitio. Por ahora un solo valor: el color litúrgico
-- del acento ('auto' = según el calendario, calculado en el navegador; o un
-- color forzado desde /admin/liturgia).
--
-- Tabla de una sola fila (id siempre true). Lectura pública: el root layout
-- la lee con el cliente anon. Sin policies de escritura: solo escribe la
-- Server Action de app/admin/liturgia/actions.ts con service role.

CREATE TABLE IF NOT EXISTS public.ajustes_sitio (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  color_liturgico text NOT NULL DEFAULT 'auto'
    CHECK (color_liturgico IN ('auto', 'verde', 'morado', 'rosa', 'rojo', 'blanco')),
  actualizado_por uuid REFERENCES public.perfiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.ajustes_sitio (id) VALUES (true) ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.ajustes_sitio ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ajustes_sitio lectura publica" ON public.ajustes_sitio;
CREATE POLICY "ajustes_sitio lectura publica"
  ON public.ajustes_sitio
  FOR SELECT
  TO anon, authenticated
  USING (true);

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.ajustes_sitio FROM anon, authenticated;
GRANT SELECT ON public.ajustes_sitio TO anon, authenticated;

-- Rollback:
-- DROP TABLE IF EXISTS public.ajustes_sitio;
