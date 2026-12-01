-- 033: la temporada de horarios pasa a ser automática por fecha.
--
-- Desde este cambio, la temporada vigente se calcula sola en el sitio
-- (lib/misas-utils.ts: temporadaPorFecha → invierno del 1/4 al 30/9, verano el
-- resto). lugares.temporada_actual deja de ser "la temporada de hoy" y pasa a ser
-- una EXCEPCIÓN: solo se completa para una parroquia que cambia de horario en
-- otra fecha; NULL = automática.
--
-- Los valores cargados hasta ahora eran el viejo interruptor manual (y algunos
-- habían quedado desactualizados: "Invierno" en diciembre), así que se limpian
-- todos. Si alguna parroquia necesita una excepción, se fuerza desde el panel
-- (Capillas → Horarios → Temporada vigente).
--
-- Idempotente. Rollback: no hay valores para restaurar que sigan siendo válidos.

UPDATE public.lugares SET temporada_actual = NULL WHERE temporada_actual IS NOT NULL;
