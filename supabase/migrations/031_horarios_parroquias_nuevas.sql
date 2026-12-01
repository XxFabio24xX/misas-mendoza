-- 031: Horarios de misa encontrados en la web para lugares cargados en la 030
-- Búsqueda del 2026-12-01 (Firecrawl). Se cargan solo los de fuente oficial y actual;
-- los dudosos quedan en notas_horarios (campo interno "Notas de temporada" del panel)
-- para que un voluntario los confirme por teléfono.
-- Idempotente: los horarios se insertan solo si el lugar todavía no tiene ninguno;
-- las notas, solo si el campo está vacío.

-- Santuario Nuestra Señora de Luján de Cuyo — fuente: calendario oficial de la Basílica, basilicalujandecuyo.ar/seccion/misas (nov–dic 2026)
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM public.lugares WHERE nombre = 'Santuario Nuestra Señora de Luján de Cuyo' AND departamento = 'Luján de Cuyo'), v.dia, NULL, v.hora::time, v.tipo, 'Todo el año', false, NULL
FROM (VALUES
  (0, '09:30', 'Misa'),
  (0, '11:15', 'Misa'),
  (0, '20:00', 'Misa'),
  (2, '19:30', 'Misa'),
  (3, '19:30', 'Misa'),
  (4, '08:00', 'Misa'),
  (5, '19:30', 'Misa'),
  (6, '20:00', 'Misa'),
  (1, '19:30', 'Celebración de la Palabra')
) AS v(dia, hora, tipo)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = (SELECT id FROM public.lugares WHERE nombre = 'Santuario Nuestra Señora de Luján de Cuyo' AND departamento = 'Luján de Cuyo'));
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de: calendario oficial de la Basílica, basilicalujandecuyo.ar/seccion/misas (nov–dic 2026) (2026-12-01).' WHERE nombre = 'Santuario Nuestra Señora de Luján de Cuyo' AND departamento = 'Luján de Cuyo' AND notas_horarios IS NULL;

-- Parroquia Santa María Goretti — fuente: página oficial de la parroquia, taplink.cc/parroquiagoretti
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM public.lugares WHERE nombre = 'Parroquia Santa María Goretti' AND departamento = 'Luján de Cuyo'), v.dia, NULL, v.hora::time, v.tipo, 'Todo el año', false, NULL
FROM (VALUES
  (2, '19:00', 'Misa'),
  (5, '19:00', 'Misa'),
  (6, '19:00', 'Misa'),
  (0, '11:00', 'Misa'),
  (0, '20:00', 'Misa')
) AS v(dia, hora, tipo)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = (SELECT id FROM public.lugares WHERE nombre = 'Parroquia Santa María Goretti' AND departamento = 'Luján de Cuyo'));
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de: página oficial de la parroquia, taplink.cc/parroquiagoretti (2026-12-01).' WHERE nombre = 'Parroquia Santa María Goretti' AND departamento = 'Luján de Cuyo' AND notas_horarios IS NULL;

-- Parroquia Inmaculado Corazón de María (Coquimbito) — fuente: posteo "¡Nuevos horarios de misa!" de la parroquia en Facebook (facebook.com/InmaculadoCorazonCoquimbito)
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM public.lugares WHERE nombre = 'Parroquia Inmaculado Corazón de María (Coquimbito)' AND departamento = 'Maipú'), v.dia, NULL, v.hora::time, v.tipo, 'Todo el año', false, NULL
FROM (VALUES
  (6, '20:00', 'Misa'),
  (0, '11:00', 'Misa')
) AS v(dia, hora, tipo)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = (SELECT id FROM public.lugares WHERE nombre = 'Parroquia Inmaculado Corazón de María (Coquimbito)' AND departamento = 'Maipú'));
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de: posteo "¡Nuevos horarios de misa!" de la parroquia en Facebook (facebook.com/InmaculadoCorazonCoquimbito) (2026-12-01).' WHERE nombre = 'Parroquia Inmaculado Corazón de María (Coquimbito)' AND departamento = 'Maipú' AND notas_horarios IS NULL;

-- Parroquia La Purísima — fuente: institutomurialdo.org/parroquia-sagrada-familia (horario de abril a octubre; coincide con horariodemisas.com.ar)
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM public.lugares WHERE nombre = 'Parroquia La Purísima' AND departamento = 'Guaymallén'), v.dia, NULL, v.hora::time, v.tipo, 'Invierno', false, NULL
FROM (VALUES
  (1, '19:00', 'Misa'),
  (2, '19:00', 'Misa'),
  (3, '19:00', 'Misa'),
  (4, '19:00', 'Misa'),
  (5, '19:00', 'Misa'),
  (6, '19:00', 'Misa'),
  (0, '09:00', 'Misa'),
  (0, '11:30', 'Misa'),
  (0, '19:00', 'Misa')
) AS v(dia, hora, tipo)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = (SELECT id FROM public.lugares WHERE nombre = 'Parroquia La Purísima' AND departamento = 'Guaymallén'));
UPDATE public.lugares SET temporada_actual = 'Verano' WHERE nombre = 'Parroquia La Purísima' AND departamento = 'Guaymallén' AND temporada_actual IS NULL;
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de: institutomurialdo.org/parroquia-sagrada-familia (horario de abril a octubre; coincide con horariodemisas.com.ar) (2026-12-01).' WHERE nombre = 'Parroquia La Purísima' AND departamento = 'Guaymallén' AND notas_horarios IS NULL;

-- Datos sin confirmar (no se cargan como horarios)
UPDATE public.lugares SET notas_horarios = 'Mié a Vie 19:00, Sáb 18:00, Dom 11:00 y 19:00 (blog virgenlapurisima.wordpress.com, actualizado en 2021). — Búsqueda web del 2026-12-01, sin confirmar: llamar a la secretaría antes de cargarlos.' WHERE nombre = 'Parroquia San José' AND departamento = 'Guaymallén' AND notas_horarios IS NULL;
UPDATE public.lugares SET notas_horarios = 'Lun a Sáb 19:00, Dom 9:00, 11:00 y 19:00 (blog virgenlapurisima.wordpress.com, 2021). Ojo: el sitio actual de los Josefinos de Murialdo no lista misas en este templo; puede que se celebren en La Purísima. — Búsqueda web del 2026-12-01, sin confirmar: llamar a la secretaría antes de cargarlos.' WHERE nombre = 'Parroquia Sagrada Familia' AND departamento = 'Guaymallén' AND notas_horarios IS NULL;
UPDATE public.lugares SET notas_horarios = 'Fuentes que no coinciden: Instagram de la parroquia (verano 2026) Sáb 20:00, Dom 10:30 y 20:00; blog parroquial Lun a Sáb 20:00, Dom 12:00 y 20:30; misadehoy.org Sáb 20:00, Dom 9:00, 11:00 y 20:00. — Búsqueda web del 2026-12-01, sin confirmar: llamar a la secretaría antes de cargarlos.' WHERE nombre = 'Parroquia Santa Bernardita' AND departamento = 'Guaymallén' AND notas_horarios IS NULL;
UPDATE public.lugares SET notas_horarios = 'Dom 11:00 (misadehoy.org) / Dom 11:00 y 17:00 (horariodemisas.com.ar). Atendida por los jesuitas (jesuitasmendoza.ar). — Búsqueda web del 2026-12-01, sin confirmar: llamar a la secretaría antes de cargarlos.' WHERE nombre = 'Parroquia Virgen de los Pobres' AND departamento = 'Capital' AND notas_horarios IS NULL;
UPDATE public.lugares SET notas_horarios = 'Vie 18:00, Dom 10:00 (horariodemisas.com.ar). Facebook: Cuasi Parroquia Nuestra Señora de Fátima - El Algarrobal. — Búsqueda web del 2026-12-01, sin confirmar: llamar a la secretaría antes de cargarlos.' WHERE nombre = 'Cuasiparroquia Nuestra Señora de Fátima' AND departamento = 'Las Heras' AND notas_horarios IS NULL;
UPDATE public.lugares SET notas_horarios = 'Sáb 19:00, Dom 11:00 y 20:00 (misadehoy.org). La parroquia anunció en Instagram nuevos horarios de verano desde el 21/11; el detalle está en la imagen del posteo. — Búsqueda web del 2026-12-01, sin confirmar: llamar a la secretaría antes de cargarlos.' WHERE nombre = 'Cuasiparroquia María Madre de la Iglesia' AND departamento = 'Maipú' AND notas_horarios IS NULL;
UPDATE public.lugares SET notas_horarios = 'Dom 11:00; 1er jueves del mes 17:30; día 16 de cada mes 19:00 (horariodemisas.com.ar). Facebook: azparroquiasanroque; WhatsApp 261 337-1129. — Búsqueda web del 2026-12-01, sin confirmar: llamar a la secretaría antes de cargarlos.' WHERE nombre = 'Parroquia San Roque' AND departamento = 'Maipú' AND notas_horarios IS NULL;
