-- 034: borra las notas automáticas que dejó la carga de Catholic Mass Times (032)
-- en lugares.notas_horarios ("Horarios tomados de la app Catholic Mass Times…").
-- Esa nota es para los voluntarios; el bot ya no escribe ahí y guarda su registro
-- (fuente, líneas dudosas, horarios anteriores) en un archivo local.
-- Aplicada vía script con service role el 2026-12-01; antes se guardó una copia de
-- las 84 notas en scripts/catholic-mass-times/datos/ (fuera de git).
-- Idempotente.

UPDATE public.lugares
SET notas_horarios = NULL
WHERE notas_horarios LIKE 'Horarios tomados de la app Catholic Mass Times%';
