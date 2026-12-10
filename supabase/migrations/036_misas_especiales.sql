-- 036: misas especiales con fecha puntual (Nochebuena, Navidad, Fin de año,
-- Año Nuevo; después Semana Santa y otras).
--
-- Van en una tabla aparte de `horarios` a propósito: `horarios` describe la
-- grilla semanal/mensual y alimenta "próxima misa", temporadas y reemplazos
-- (lib/misas-utils.ts); una fecha suelta no encaja ahí y mezclarla obligaría a
-- tocar esa lógica. Estas filas se muestran en /navidad y en la ficha de cada
-- capilla.
--
-- Escritura: solo vía Server Actions con service role (como el resto del
-- panel). Lectura pública: cualquiera puede leer; las consultas públicas
-- filtran por capillas visibles (lugares.activo = true) con un join.

CREATE TABLE IF NOT EXISTS public.misas_especiales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lugar_id uuid NOT NULL REFERENCES public.lugares(id) ON DELETE CASCADE,
  fecha date NOT NULL,
  hora time NOT NULL,
  -- Nombre de la celebración tal como se muestra: "Nochebuena", "Navidad", "Fin de año"…
  celebracion text NOT NULL CHECK (char_length(celebracion) BETWEEN 2 AND 80),
  tipo_actividad text NOT NULL DEFAULT 'Misa',
  observacion text CHECK (observacion IS NULL OR char_length(observacion) <= 300),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_misas_especiales_fecha ON public.misas_especiales (fecha);
CREATE INDEX IF NOT EXISTS idx_misas_especiales_lugar ON public.misas_especiales (lugar_id);

ALTER TABLE public.misas_especiales ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "misas_especiales lectura publica" ON public.misas_especiales;
CREATE POLICY "misas_especiales lectura publica"
  ON public.misas_especiales FOR SELECT
  TO anon, authenticated
  USING (true);

GRANT SELECT ON public.misas_especiales TO anon, authenticated;
