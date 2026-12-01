-- Horarios de la app Catholic Mass Times (Catholia, Inc.), con autorización de sus responsables.
-- Generado por scripts/catholic-mass-times/cargar.mjs el 2026-12-01: confirmados en la app desde 2025-01-01.
-- Lo cargado queda "sin verificar"; el origen y los horarios anteriores quedan en notas_horarios.

-- ── Completar: lugares sin horarios ──
-- Parroquia Virgen de los Pobres
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '8d06f3e5-2cc7-4779-a4a6-288295c6609f'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (5, '19:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '8d06f3e5-2cc7-4779-a4a6-288295c6609f'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 17 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '8d06f3e5-2cc7-4779-a4a6-288295c6609f'::uuid;

-- Capilla Santa Rita
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'a96026cd-76a9-481d-9e1d-104236ef0613'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '09:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'a96026cd-76a9-481d-9e1d-104236ef0613'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 11 de marzo de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Día 22 de cada mes: 9:00 - 17:00 hs..' WHERE id = 'a96026cd-76a9-481d-9e1d-104236ef0613'::uuid;

-- Centro Pastoral San José Obrero
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '182998fa-7d0b-41b4-9614-5033e8bcf37e'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '182998fa-7d0b-41b4-9614-5033e8bcf37e'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 17 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '182998fa-7d0b-41b4-9614-5033e8bcf37e'::uuid;

-- Parroquia Nuestra Señora de la Merced
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '3acd6fbe-62b8-4bf1-a151-450337f8c5c6'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '17:30', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '3acd6fbe-62b8-4bf1-a151-450337f8c5c6'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 13 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Sábados: 18:30 hs..', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '3acd6fbe-62b8-4bf1-a151-450337f8c5c6'::uuid;

-- Parroquia Santo Domingo de Guzmán y Santa Catalina de Siena
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '2038bc92-562a-4dc5-abb1-ba5e27cf9298'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '19:00', 'Todo el año', NULL),
  (0, '10:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '2038bc92-562a-4dc5-abb1-ba5e27cf9298'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 14 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '2038bc92-562a-4dc5-abb1-ba5e27cf9298'::uuid;

-- Capilla Sagrado Corazón de Jesús
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '851be695-1bbb-4f77-8a9c-f4b2e8e92992'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '851be695-1bbb-4f77-8a9c-f4b2e8e92992'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 22 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '851be695-1bbb-4f77-8a9c-f4b2e8e92992'::uuid;

-- Capilla Nuestra Señora de Fátima
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'af93e14b-2e91-468c-9a07-dbc9b56dabd4'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Invierno', NULL),
  (6, '19:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'af93e14b-2e91-468c-9a07-dbc9b56dabd4'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 9 de diciembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = 'af93e14b-2e91-468c-9a07-dbc9b56dabd4'::uuid;

-- Parroquia San José
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '34b9b570-513a-4673-b6ca-62bb3f98e570'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (1, '08:00', 'Todo el año', NULL),
  (2, '08:00', 'Todo el año', NULL),
  (3, '08:00', 'Todo el año', NULL),
  (4, '08:00', 'Todo el año', NULL),
  (5, '08:00', 'Todo el año', NULL),
  (5, '19:00', 'Todo el año', NULL),
  (6, '19:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '34b9b570-513a-4673-b6ca-62bb3f98e570'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 25 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '34b9b570-513a-4673-b6ca-62bb3f98e570'::uuid;

-- Capilla María Madre de la Iglesia
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'ab91166d-01f0-44a5-a797-e7d15f58782a'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '09:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'ab91166d-01f0-44a5-a797-e7d15f58782a'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 13 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = 'ab91166d-01f0-44a5-a797-e7d15f58782a'::uuid;

-- Capilla Santísima Trinidad
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '61993ae8-1cdf-4c50-a7bb-edba3eef7296'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '20:00', 'Verano', NULL),
  (6, '19:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '61993ae8-1cdf-4c50-a7bb-edba3eef7296'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 11 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '61993ae8-1cdf-4c50-a7bb-edba3eef7296'::uuid;

-- Capilla Nuestra Señora de Lourdes
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'eaa8ce29-c9c6-4344-80de-b7ced69eca9e'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '09:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'eaa8ce29-c9c6-4344-80de-b7ced69eca9e'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 12 de febrero de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = 'eaa8ce29-c9c6-4344-80de-b7ced69eca9e'::uuid;

-- Parroquia Santa Bernardita
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'c57ac66c-7427-4144-afae-ea17967a324c'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (6, '20:00', 'Todo el año', NULL),
  (0, '09:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'c57ac66c-7427-4144-afae-ea17967a324c'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 13 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = 'c57ac66c-7427-4144-afae-ea17967a324c'::uuid;

-- Parroquia Sagrada Familia
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '9c67e3ff-832e-47d4-81e1-683f4cb97d7b'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (4, '19:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '9c67e3ff-832e-47d4-81e1-683f4cb97d7b'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 17 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '9c67e3ff-832e-47d4-81e1-683f4cb97d7b'::uuid;

-- Capilla San Leonardo Murialdo
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '55c09519-bde0-41c3-82e2-b362bd50e89b'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '17:00', 'Invierno', NULL),
  (6, '18:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '55c09519-bde0-41c3-82e2-b362bd50e89b'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 22 de agosto de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '55c09519-bde0-41c3-82e2-b362bd50e89b'::uuid;

-- Cuasiparroquia Nuestra Señora de Fátima
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'b59b511b-b080-4d52-bdbb-3d56ce369396'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (5, '18:00', 'Todo el año', NULL),
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'b59b511b-b080-4d52-bdbb-3d56ce369396'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 8 de diciembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = 'b59b511b-b080-4d52-bdbb-3d56ce369396'::uuid;

-- Centro Pastoral San Juan Diego
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '2f13a54b-311e-453b-b8ab-1fcec6d0813c'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '11:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '2f13a54b-311e-453b-b8ab-1fcec6d0813c'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 13 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '2f13a54b-311e-453b-b8ab-1fcec6d0813c'::uuid;

-- Capilla Virgen de Lourdes
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'a6fc07f9-6b6d-4a75-88c5-c91032934592'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'a6fc07f9-6b6d-4a75-88c5-c91032934592'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 7 de marzo de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = 'a6fc07f9-6b6d-4a75-88c5-c91032934592'::uuid;

-- Capilla Nuestra Señora de las Nieves
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '617280e6-ce91-4eb9-b83a-f1d331c0195d'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '617280e6-ce91-4eb9-b83a-f1d331c0195d'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 7 de marzo de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '617280e6-ce91-4eb9-b83a-f1d331c0195d'::uuid;

-- Capilla Sagrado Corazón de Jesús
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '854c24b1-d918-4538-81be-b9b45c1929a7'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '854c24b1-d918-4538-81be-b9b45c1929a7'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 7 de marzo de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): 1er Viernes de cada mes: 20:00 hs..' WHERE id = '854c24b1-d918-4538-81be-b9b45c1929a7'::uuid;

-- Capilla San Eugenio
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'ae44169d-123f-4579-8ccd-a4dd73033bea'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (3, '18:00', 'Invierno', NULL),
  (6, '20:00', 'Invierno', NULL),
  (0, '10:00', 'Invierno', NULL),
  (3, '19:00', 'Verano', NULL),
  (6, '20:00', 'Verano', NULL),
  (0, '10:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'ae44169d-123f-4579-8ccd-a4dd73033bea'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 13 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = 'ae44169d-123f-4579-8ccd-a4dd73033bea'::uuid;

-- Santuario Cristo de Quillacas
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '9f9d2a6e-a494-470f-a968-c005fb987182'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:30', 'Todo el año', NULL),
  (0, '09:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '9f9d2a6e-a494-470f-a968-c005fb987182'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 25 de agosto de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '9f9d2a6e-a494-470f-a968-c005fb987182'::uuid;

-- Capilla Cristo Obrero
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '3b94a287-ddef-45cf-85d3-c8d0ecc504d5'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '3b94a287-ddef-45cf-85d3-c8d0ecc504d5'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 6 de marzo de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '3b94a287-ddef-45cf-85d3-c8d0ecc504d5'::uuid;

-- Capilla San Juan Bautista
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '8cb6d699-fa05-4676-9dfb-63549befe361'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '11:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '8cb6d699-fa05-4676-9dfb-63549befe361'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 28 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Del verano al 2do Domingo de Febrero: / No hay Misas. / Del 2do Lunes de Febrero al verano:.' WHERE id = '8cb6d699-fa05-4676-9dfb-63549befe361'::uuid;

-- Capilla Dulce Nombre de María
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '4f42b686-e7d4-4920-b14b-7bd7d3acf3cd'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '4f42b686-e7d4-4920-b14b-7bd7d3acf3cd'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 7 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '4f42b686-e7d4-4920-b14b-7bd7d3acf3cd'::uuid;

-- Capilla Nuestra Señora de Lourdes
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'bfdce606-2ca1-429a-9ffe-9b99d8579a3d'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'bfdce606-2ca1-429a-9ffe-9b99d8579a3d'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 10 de enero de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Sábados: 19:00 hs. / Sábados: 19:00 hs..', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = 'bfdce606-2ca1-429a-9ffe-9b99d8579a3d'::uuid;

-- Capilla San José Obrero (Salesianos de Don Bosco)
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '989b9d12-42b6-4a96-9dc4-a1cedfd30d63'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Invierno', NULL),
  (6, '19:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '989b9d12-42b6-4a96-9dc4-a1cedfd30d63'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 20 de octubre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '989b9d12-42b6-4a96-9dc4-a1cedfd30d63'::uuid;

-- Capilla Santa Cecilia
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '3065c104-f48a-4871-b692-702810c08b5a'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '3065c104-f48a-4871-b692-702810c08b5a'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 20 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '3065c104-f48a-4871-b692-702810c08b5a'::uuid;

-- Capilla San Miguel Arcángel (Hnas. Sagrada Familia)
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '394899a2-faed-4618-b501-91c753af1d5c'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '394899a2-faed-4618-b501-91c753af1d5c'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 14 de diciembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '394899a2-faed-4618-b501-91c753af1d5c'::uuid;

-- Parroquia Nuestra Señora del Pilar
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '973e0511-2728-4bd4-9c5b-bd5f6231407f'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '17:00', 'Todo el año', NULL),
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '973e0511-2728-4bd4-9c5b-bd5f6231407f'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 12 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = '973e0511-2728-4bd4-9c5b-bd5f6231407f'::uuid;

-- Capilla San Isidro Labrador (Salesianos de Don Bosco)
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'aa79a09b-9f10-4705-9773-fb738d7cd303'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Invierno', NULL),
  (6, '19:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'aa79a09b-9f10-4705-9773-fb738d7cd303'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 26 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = 'aa79a09b-9f10-4705-9773-fb738d7cd303'::uuid;

-- Parroquia San Roque
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '246dd700-940a-4f9f-9cbd-de2f59700276'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (6, '18:30', 'Todo el año', NULL),
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = '246dd700-940a-4f9f-9cbd-de2f59700276'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 18 de marzo de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): 1er Sábado de cada mes: 9:00 hs..' WHERE id = '246dd700-940a-4f9f-9cbd-de2f59700276'::uuid;

-- Parroquia San Francisco de Asís
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'b31457f4-0aa0-46d4-9ed1-8f5e385bd9d2'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '19:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = 'b31457f4-0aa0-46d4-9ed1-8f5e385bd9d2'::uuid);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 30 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.' WHERE id = 'b31457f4-0aa0-46d4-9ed1-8f5e385bd9d2'::uuid;

-- ── Reemplazar: lugares sin verificar con horarios distintos ──
-- Capilla San Pantaleón
DELETE FROM public.horarios WHERE lugar_id = 'f2a56e46-562a-45d7-8f5a-80d50575230a'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'f2a56e46-562a-45d7-8f5a-80d50575230a'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 15 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'f2a56e46-562a-45d7-8f5a-80d50575230a'::uuid;

-- Parroquia San Antonio de Padua
DELETE FROM public.horarios WHERE lugar_id = '01f73fe7-2e7c-42e8-93f7-77ea6c973b3b'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '01f73fe7-2e7c-42e8-93f7-77ea6c973b3b'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '18:30', 'Todo el año', NULL),
  (3, '18:30', 'Todo el año', NULL),
  (4, '18:30', 'Todo el año', NULL),
  (5, '18:30', 'Todo el año', NULL),
  (6, '19:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '19:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 15 de agosto de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '01f73fe7-2e7c-42e8-93f7-77ea6c973b3b'::uuid;

-- Parroquia San Miguel Arcángel
DELETE FROM public.horarios WHERE lugar_id = 'c3625ff6-cf0f-41bf-b5b6-0b7651e31e6a'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'c3625ff6-cf0f-41bf-b5b6-0b7651e31e6a'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (6, '20:00', 'Todo el año', NULL),
  (0, '09:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 8 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'c3625ff6-cf0f-41bf-b5b6-0b7651e31e6a'::uuid;

-- Capilla Santa Rosa de Lima
DELETE FROM public.horarios WHERE lugar_id = '7ffb79ac-5e37-4d20-a19c-6308f50f4759'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '7ffb79ac-5e37-4d20-a19c-6308f50f4759'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 24 de diciembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '7ffb79ac-5e37-4d20-a19c-6308f50f4759'::uuid;

-- Basílica San Francisco
DELETE FROM public.horarios WHERE lugar_id = '3e166373-5eb5-47c3-bd4c-6a5386947e60'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '3e166373-5eb5-47c3-bd4c-6a5386947e60'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '10:00', 'Todo el año', NULL),
  (3, '10:00', 'Todo el año', NULL),
  (4, '10:00', 'Todo el año', NULL),
  (5, '10:00', 'Todo el año', NULL),
  (6, '19:00', 'Todo el año', NULL),
  (0, '09:30', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '19:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 17 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '3e166373-5eb5-47c3-bd4c-6a5386947e60'::uuid;

-- Capilla Cristo Redentor
DELETE FROM public.horarios WHERE lugar_id = '3532b888-3ea2-4552-8524-dda804808dfc'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '3532b888-3ea2-4552-8524-dda804808dfc'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (5, '18:00', 'Invierno', NULL),
  (0, '10:30', 'Invierno', NULL),
  (5, '19:00', 'Verano', NULL),
  (0, '10:30', 'Verano', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 24 de agosto de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '3532b888-3ea2-4552-8524-dda804808dfc'::uuid;

-- Basílica Nuestra Señora del Rosario
DELETE FROM public.horarios WHERE lugar_id = '19c1a446-8563-4026-9317-c64d308908b2'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '19c1a446-8563-4026-9317-c64d308908b2'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (1, '20:00', 'Todo el año', NULL),
  (2, '08:00', 'Todo el año', NULL),
  (2, '20:00', 'Todo el año', NULL),
  (3, '08:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '08:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '08:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (6, '20:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 18 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '19c1a446-8563-4026-9317-c64d308908b2'::uuid;

-- Capilla Nuestra Señora de la Merced
DELETE FROM public.horarios WHERE lugar_id = '8c784d98-2d6e-4d0b-b56b-dfdfa77046e3'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '8c784d98-2d6e-4d0b-b56b-dfdfa77046e3'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '19:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 4 de diciembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '8c784d98-2d6e-4d0b-b56b-dfdfa77046e3'::uuid;

-- Parroquia Santa Cruz
DELETE FROM public.horarios WHERE lugar_id = 'c52a42c0-167f-42d1-9fcb-4bf5ef7f6801'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'c52a42c0-167f-42d1-9fcb-4bf5ef7f6801'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (6, '20:00', 'Todo el año', NULL),
  (0, '10:00', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 30 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'c52a42c0-167f-42d1-9fcb-4bf5ef7f6801'::uuid;

-- Capilla Espíritu Santo
DELETE FROM public.horarios WHERE lugar_id = '1f470636-819c-4f6a-9ee1-d0a18da8670a'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '1f470636-819c-4f6a-9ee1-d0a18da8670a'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (3, '18:00', 'Invierno', NULL),
  (6, '19:00', 'Invierno', NULL),
  (0, '09:00', 'Invierno', NULL),
  (3, '19:00', 'Verano', NULL),
  (6, '20:00', 'Verano', NULL),
  (0, '09:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 12 de abril de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '1f470636-819c-4f6a-9ee1-d0a18da8670a'::uuid;

-- Parroquia Espíritu Santo (Centro San Arnoldo Janssen)
DELETE FROM public.horarios WHERE lugar_id = '55519824-47fc-4893-bb5d-e15b41d2be0b'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '55519824-47fc-4893-bb5d-e15b41d2be0b'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (4, '18:00', 'Todo el año', NULL),
  (0, '10:30', 'Todo el año', NULL),
  (0, '19:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 3 de octubre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '55519824-47fc-4893-bb5d-e15b41d2be0b'::uuid;

-- Iglesia Nuestra Señora Madre de los Migrantes
DELETE FROM public.horarios WHERE lugar_id = '54a12cc4-fe8c-4f02-a4ca-575b0f9ca4aa'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '54a12cc4-fe8c-4f02-a4ca-575b0f9ca4aa'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (1, '19:00', 'Invierno', NULL),
  (2, '19:00', 'Invierno', NULL),
  (3, '19:00', 'Invierno', NULL),
  (4, '19:00', 'Invierno', NULL),
  (5, '19:00', 'Invierno', NULL),
  (0, '11:00', 'Invierno', NULL),
  (0, '19:00', 'Invierno', NULL),
  (1, '19:30', 'Verano', NULL),
  (2, '19:30', 'Verano', NULL),
  (3, '19:30', 'Verano', NULL),
  (4, '19:30', 'Verano', NULL),
  (5, '19:30', 'Verano', NULL),
  (0, '11:00', 'Verano', NULL),
  (0, '19:30', 'Verano', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 2 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '54a12cc4-fe8c-4f02-a4ca-575b0f9ca4aa'::uuid;

-- Parroquia Nuestra Señora de la Consolata
DELETE FROM public.horarios WHERE lugar_id = '27bc1b96-cd3c-4fad-baf6-9f82998373d3'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '27bc1b96-cd3c-4fad-baf6-9f82998373d3'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '19:00', 'Todo el año', NULL),
  (3, '19:00', 'Todo el año', NULL),
  (4, '19:00', 'Todo el año', NULL),
  (5, '19:00', 'Todo el año', NULL),
  (6, '19:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 13 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '27bc1b96-cd3c-4fad-baf6-9f82998373d3'::uuid;

-- Cuasiparroquia San Cayetano
DELETE FROM public.horarios WHERE lugar_id = '8f213afd-a902-4dd0-a7e9-f2d5a144d0a8'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '8f213afd-a902-4dd0-a7e9-f2d5a144d0a8'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (1, '18:00', 'Invierno', NULL),
  (2, '18:00', 'Invierno', NULL),
  (3, '18:00', 'Invierno', NULL),
  (4, '18:00', 'Invierno', NULL),
  (6, '19:00', 'Invierno', NULL),
  (0, '11:30', 'Invierno', NULL),
  (0, '19:30', 'Invierno', NULL),
  (1, '19:00', 'Verano', NULL),
  (2, '19:00', 'Verano', NULL),
  (3, '19:00', 'Verano', NULL),
  (4, '19:00', 'Verano', NULL),
  (6, '19:30', 'Verano', NULL),
  (0, '11:30', 'Verano', NULL),
  (0, '20:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 18 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '8f213afd-a902-4dd0-a7e9-f2d5a144d0a8'::uuid;

-- Capilla del Hospital Español
DELETE FROM public.horarios WHERE lugar_id = 'eb127759-2fd3-4c77-a76e-50805e8acc68'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'eb127759-2fd3-4c77-a76e-50805e8acc68'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (1, '07:30', 'Todo el año', NULL),
  (3, '07:30', 'Todo el año', NULL),
  (5, '07:30', 'Todo el año', NULL),
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 27 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'eb127759-2fd3-4c77-a76e-50805e8acc68'::uuid;

-- Parroquia de San Juan Marón (Eparquía Maronita)
DELETE FROM public.horarios WHERE lugar_id = '8d7d7a94-e15c-40f7-9914-31cdc8287161'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '8d7d7a94-e15c-40f7-9914-31cdc8287161'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (3, '20:00', 'Verano', NULL),
  (4, '20:00', 'Verano', NULL),
  (5, '20:00', 'Verano', NULL),
  (6, '20:00', 'Verano', NULL),
  (0, '11:00', 'Verano', NULL),
  (0, '20:00', 'Verano', NULL),
  (3, '19:00', 'Invierno', NULL),
  (4, '19:00', 'Invierno', NULL),
  (5, '19:00', 'Invierno', NULL),
  (6, '19:00', 'Invierno', NULL),
  (0, '11:00', 'Invierno', NULL),
  (0, '19:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 11 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '8d7d7a94-e15c-40f7-9914-31cdc8287161'::uuid;

-- Parroquia Cristo Rey
DELETE FROM public.horarios WHERE lugar_id = '6a865d11-60ae-47d2-944b-3b666640c48c'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '6a865d11-60ae-47d2-944b-3b666640c48c'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (6, '20:00', 'Todo el año', NULL),
  (0, '10:00', 'Todo el año', NULL),
  (0, '20:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 5 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '6a865d11-60ae-47d2-944b-3b666640c48c'::uuid;

-- Parroquia San Vicente Ferrer
DELETE FROM public.horarios WHERE lugar_id = '11ad35c7-ec11-4dba-9872-7dab901cf134'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '11ad35c7-ec11-4dba-9872-7dab901cf134'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (1, '08:00', 'Verano', NULL),
  (2, '08:00', 'Verano', NULL),
  (2, '20:00', 'Verano', NULL),
  (3, '08:00', 'Verano', NULL),
  (3, '20:00', 'Verano', NULL),
  (4, '08:00', 'Verano', NULL),
  (4, '20:00', 'Verano', NULL),
  (5, '08:00', 'Verano', NULL),
  (5, '20:00', 'Verano', NULL),
  (6, '20:00', 'Verano', NULL),
  (0, '11:00', 'Verano', NULL),
  (0, '20:00', 'Verano', NULL),
  (1, '08:00', 'Invierno', NULL),
  (2, '08:00', 'Invierno', NULL),
  (2, '19:00', 'Invierno', NULL),
  (3, '08:00', 'Invierno', NULL),
  (3, '19:00', 'Invierno', NULL),
  (4, '08:00', 'Invierno', NULL),
  (4, '19:00', 'Invierno', NULL),
  (5, '08:00', 'Invierno', NULL),
  (5, '19:00', 'Invierno', NULL),
  (6, '19:00', 'Invierno', NULL),
  (0, '11:00', 'Invierno', NULL),
  (0, '19:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 9 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '11ad35c7-ec11-4dba-9872-7dab901cf134'::uuid;

-- Parroquia San Pablo
DELETE FROM public.horarios WHERE lugar_id = 'a22124bf-cfab-433c-b431-d9215aa6df50'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'a22124bf-cfab-433c-b431-d9215aa6df50'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 29 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'a22124bf-cfab-433c-b431-d9215aa6df50'::uuid;

-- Iglesia Hermanas Obreras Catequistas
DELETE FROM public.horarios WHERE lugar_id = '4ae69d45-c672-487e-813f-2251a1f5dd7e'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '4ae69d45-c672-487e-813f-2251a1f5dd7e'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '07:30', 'Todo el año', NULL),
  (3, '07:30', 'Todo el año', NULL),
  (4, '07:30', 'Todo el año', NULL),
  (5, '07:30', 'Todo el año', NULL),
  (6, '07:30', 'Todo el año', NULL),
  (0, '11:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 29 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '4ae69d45-c672-487e-813f-2251a1f5dd7e'::uuid;

-- Parroquia Nuestra Señora de Guadalupe
DELETE FROM public.horarios WHERE lugar_id = '7ee9764e-c59e-4cf3-80e1-a7e96a607288'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '7ee9764e-c59e-4cf3-80e1-a7e96a607288'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (1, '19:00', 'Todo el año', NULL),
  (2, '19:00', 'Todo el año', NULL),
  (4, '19:00', 'Todo el año', NULL),
  (6, '19:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '19:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 3 de octubre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '7ee9764e-c59e-4cf3-80e1-a7e96a607288'::uuid;

-- Capilla de la Universidad Católica
DELETE FROM public.horarios WHERE lugar_id = 'c63875b7-a7b2-4551-894e-5fe5be4b1e73'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'c63875b7-a7b2-4551-894e-5fe5be4b1e73'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '12:00', 'Todo el año', NULL),
  (3, '18:00', 'Todo el año', NULL),
  (4, '18:00', 'Todo el año', NULL),
  (6, '18:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 2 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'c63875b7-a7b2-4551-894e-5fe5be4b1e73'::uuid;

-- Iglesia Jesús Nazareno
DELETE FROM public.horarios WHERE lugar_id = 'e4bb7b4c-c0f0-42a0-847f-e12ef9f935bf'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'e4bb7b4c-c0f0-42a0-847f-e12ef9f935bf'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:30', 'Todo el año', NULL),
  (0, '09:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 17 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'e4bb7b4c-c0f0-42a0-847f-e12ef9f935bf'::uuid;

-- Parroquia Nuestra Señora de Montserrat
DELETE FROM public.horarios WHERE lugar_id = 'b81102ac-978e-48ff-8e27-ffc65caf52dd'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'b81102ac-978e-48ff-8e27-ffc65caf52dd'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '07:30', 'Todo el año', NULL),
  (3, '07:30', 'Todo el año', NULL),
  (4, '07:30', 'Todo el año', NULL),
  (5, '19:30', 'Todo el año', NULL),
  (6, '20:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 3 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'b81102ac-978e-48ff-8e27-ffc65caf52dd'::uuid;

-- Parroquia San Pedro Apóstol
DELETE FROM public.horarios WHERE lugar_id = '047f550f-cd15-4d11-9e76-3ddd48a8aab3'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '047f550f-cd15-4d11-9e76-3ddd48a8aab3'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (6, '20:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 13 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '047f550f-cd15-4d11-9e76-3ddd48a8aab3'::uuid;

-- Capilla Santa Lucía
DELETE FROM public.horarios WHERE lugar_id = 'ded7462e-9351-47c7-a557-7265c2a4ec16'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'ded7462e-9351-47c7-a557-7265c2a4ec16'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (3, '19:00', 'Todo el año', NULL),
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 1 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'ded7462e-9351-47c7-a557-7265c2a4ec16'::uuid;

-- Nuestra Señora de la Carrodilla
DELETE FROM public.horarios WHERE lugar_id = 'f9300c9b-29b7-430a-8d98-a7e2461b10d5'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'f9300c9b-29b7-430a-8d98-a7e2461b10d5'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '19:00', 'Todo el año', 'En la Capilla del Señor de la Salud'),
  (6, '19:30', 'Todo el año', NULL),
  (0, '09:00', 'Todo el año', NULL),
  (0, '11:30', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 29 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'f9300c9b-29b7-430a-8d98-a7e2461b10d5'::uuid;

-- Parroquia Virgen Peregrina
DELETE FROM public.horarios WHERE lugar_id = '4045ad7f-6822-4fa3-b958-86bc3cb33c48'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '4045ad7f-6822-4fa3-b958-86bc3cb33c48'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (4, '20:00', 'Verano', NULL),
  (5, '20:00', 'Verano', NULL),
  (6, '20:00', 'Verano', NULL),
  (0, '10:00', 'Verano', NULL),
  (4, '19:00', 'Invierno', NULL),
  (5, '19:00', 'Invierno', NULL),
  (6, '19:00', 'Invierno', NULL),
  (0, '10:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 11 de agosto de 2025), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = '4045ad7f-6822-4fa3-b958-86bc3cb33c48'::uuid;

-- Capilla Divina Misericordia
DELETE FROM public.horarios WHERE lugar_id = '6a443c96-5a46-4651-ba49-a73bbcb1c620'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '6a443c96-5a46-4651-ba49-a73bbcb1c620'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 3 de mayo de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '6a443c96-5a46-4651-ba49-a73bbcb1c620'::uuid;

-- Parroquia Nuestra Señora del Carmen
DELETE FROM public.horarios WHERE lugar_id = 'f74c9f5e-b28b-4462-8b05-14ad30238e15'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'f74c9f5e-b28b-4462-8b05-14ad30238e15'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '19:00', 'Invierno', NULL),
  (3, '19:00', 'Invierno', NULL),
  (5, '19:00', 'Invierno', NULL),
  (4, '09:00', 'Invierno', NULL),
  (6, '20:00', 'Invierno', NULL),
  (0, '11:15', 'Invierno', NULL),
  (0, '19:30', 'Invierno', NULL),
  (2, '19:30', 'Verano', NULL),
  (3, '19:30', 'Verano', NULL),
  (5, '19:30', 'Verano', NULL),
  (4, '08:30', 'Verano', NULL),
  (6, '20:00', 'Verano', NULL),
  (0, '11:15', 'Verano', NULL),
  (0, '20:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 15 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = 'f74c9f5e-b28b-4462-8b05-14ad30238e15'::uuid;

-- Parroquia Nuestra Señora de la Candelaria
DELETE FROM public.horarios WHERE lugar_id = '0cd2c1ca-10d9-42ea-837c-f922809f2940'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '0cd2c1ca-10d9-42ea-837c-f922809f2940'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '20:00', 'Todo el año', NULL),
  (6, '20:00', 'Todo el año', NULL),
  (0, '11:30', 'Todo el año', NULL),
  (0, '20:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 24 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '0cd2c1ca-10d9-42ea-837c-f922809f2940'::uuid;

-- Capilla de la Santísima Virgen del Rosario de San Nicolás
DELETE FROM public.horarios WHERE lugar_id = 'cc655aac-3386-480b-acab-07fdf4693bcc'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'cc655aac-3386-480b-acab-07fdf4693bcc'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '16:00', 'Invierno', NULL),
  (6, '17:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 10 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = 'cc655aac-3386-480b-acab-07fdf4693bcc'::uuid;

-- Parroquia Santa María Goretti
DELETE FROM public.horarios WHERE lugar_id = 'c2dfb371-ab13-4d81-9a26-76732691313a'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'c2dfb371-ab13-4d81-9a26-76732691313a'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '19:00', 'Verano', NULL),
  (5, '19:00', 'Verano', NULL),
  (6, '19:00', 'Verano', NULL),
  (0, '11:00', 'Verano', NULL),
  (0, '20:00', 'Verano', NULL),
  (2, '18:30', 'Invierno', NULL),
  (5, '18:30', 'Invierno', NULL),
  (6, '19:00', 'Invierno', NULL),
  (0, '11:00', 'Invierno', NULL),
  (0, '19:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 28 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .', temporada_actual = COALESCE(temporada_actual, 'Verano') WHERE id = 'c2dfb371-ab13-4d81-9a26-76732691313a'::uuid;

-- Capilla Santa Inés
DELETE FROM public.horarios WHERE lugar_id = 'c38a6275-27ae-4e23-9837-2aaf4c7de4c7'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT 'c38a6275-27ae-4e23-9837-2aaf4c7de4c7'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 20 de septiembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = 'c38a6275-27ae-4e23-9837-2aaf4c7de4c7'::uuid;

-- Capilla María Mediadora de Todas las Gracias
DELETE FROM public.horarios WHERE lugar_id = '84143b16-c5c7-4704-b305-a5b09d4fabfd'::uuid AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT '84143b16-c5c7-4704-b305-a5b09d4fabfd'::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '18:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs);
UPDATE public.lugares SET notas_horarios = 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 28 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario. Horarios que había antes: Dom (ver .' WHERE id = '84143b16-c5c7-4704-b305-a5b09d4fabfd'::uuid;

-- ── Nuevos ──
-- Capilla Santa María de los Ángeles · residential: Doctor Leloir, Distrito Ciudad de Las Heras, Departamento Las Heras, Mendoza, M5
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla Santa María de los Ángeles', p_tipo := 'capilla', p_departamento := 'Las Heras', p_direccion := 'Dr. Leloir 18', p_lat := -32.85087, p_lng := -68.8285436, p_telefono := NULL, p_email := NULL, p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 9 de octubre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Santa María de los Ángeles' AND departamento = 'Las Heras'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '11:15', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla del Hospital Militar · primary: Boulogne Sur Mer, Ciudad de Mendoza, Sección 9ª Parque General San Martín, Depar
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla del Hospital Militar', p_tipo := 'capilla', p_departamento := 'Capital', p_direccion := 'Boulogne Sur Mer 1700', p_lat := -32.897318, p_lng := -68.8633342, p_telefono := '+54-261-425-4559', p_email := NULL, p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 19 de octubre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla del Hospital Militar' AND departamento = 'Capital'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (5, '07:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Templo San Juan Bosco · place_of_worship: Templo San Juan Bosco, Rioja, Ciudad de Mendoza, Sección 3ª Parque O'Higgins, De
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Templo San Juan Bosco', p_tipo := 'capilla', p_departamento := 'Capital', p_direccion := 'Córdoba 201', p_lat := -32.8838346, p_lng := -68.835138, p_telefono := '+54-9-261-589-0021', p_email := 'donboscomendoza@donbosco.org.ar', p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 9 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Templo San Juan Bosco' AND departamento = 'Capital'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '20:00', 'Todo el año', NULL),
  (0, '11:30', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Sociedad Eslovena de Mendoza · house: 335, Justo José de Urquiza, Ciudad de Mendoza, Sección 3ª Parque O'Higgins, Depa
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Sociedad Eslovena de Mendoza', p_tipo := 'capilla', p_departamento := 'Capital', p_direccion := 'Urquiza 335', p_lat := -32.8813634, p_lng := -68.8318849, p_telefono := '+54-261-526-3842', p_email := 'sdpm1949@gmail.com', p_sitio_web := 'https://sites.google.com/view/dusnopastirstvo-ar/domov', p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 5 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): (Las misas se celebran íntegramente en esloveno, excepto en las festividades más importantes, cuando la Palabra de Dios y la homilía se leen en Español.)..', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Sociedad Eslovena de Mendoza' AND departamento = 'Capital'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (1, '20:00', 'Todo el año', NULL),
  (2, '20:00', 'Todo el año', NULL),
  (3, '20:00', 'Todo el año', NULL),
  (4, '20:00', 'Todo el año', NULL),
  (5, '19:00', 'Todo el año', NULL),
  (6, '19:00', 'Todo el año', NULL),
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla Hospital Central · house: 401, Leandro Nicéforo Alem, Ciudad de Mendoza, Sección 3ª Parque O'Higgins, Depa
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla Hospital Central', p_tipo := 'capilla', p_departamento := 'Capital', p_direccion := 'Alem 401', p_lat := -32.8928566, p_lng := -68.8343834, p_telefono := '+54-261-449-0570', p_email := NULL, p_sitio_web := 'https://www.mendoza.gov.ar/hospitalcentral/', p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 19 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Hospital Central' AND departamento = 'Capital'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '19:00', 'Todo el año', NULL),
  (4, '19:00', 'Todo el año', NULL),
  (0, '09:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla Jesús Nazareno · residential: Pedro Goyena, Distrito Jesús Nazareno, Departamento Guaymallén, Mendoza, 5523, A
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla Jesús Nazareno', p_tipo := 'capilla', p_departamento := 'Guaymallén', p_direccion := 'Pedro Goyena 3891', p_lat := -32.9273988, p_lng := -68.7769853, p_telefono := NULL, p_email := 'institutomurialdo@gmail.com', p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 7 de agosto de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Jesús Nazareno' AND departamento = 'Guaymallén'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '11:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla San Alberico Crescitelli · residential: Chacón, Distrito Rodeo de la Cruz, Departamento Guaymallén, Mendoza, 5525, Argen
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla San Alberico Crescitelli', p_tipo := 'capilla', p_departamento := 'Guaymallén', p_direccion := 'Chacon S/N Rodeo de la Cruz', p_lat := -32.9333649, p_lng := -68.7542792, p_telefono := '+54-261-441-2900', p_email := 'delcarmenrodeo@gmail.com', p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 8 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San Alberico Crescitelli' AND departamento = 'Guaymallén'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla del Cementerio Parque Jardín Mendoza · neighbourhood: Barrio Privado Lomas de Terrada, Lar de Boedo, Distrito Carrodilla, Departamento
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla del Cementerio Parque Jardín Mendoza', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo', p_direccion := 'Terrada 5993', p_lat := -32.982103, p_lng := -68.8402111, p_telefono := '+54-261-496-3229', p_email := NULL, p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 11 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla del Cementerio Parque Jardín Mendoza' AND departamento = 'Luján de Cuyo'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:00', 'Verano', NULL),
  (6, '17:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla Sagrado Corazón de Jesús · house: 1096, Leandro Nicéforo Além, Distrito Ciudad de Maipú, Departamento Maipú, Mendo
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla Sagrado Corazón de Jesús', p_tipo := 'capilla', p_departamento := 'Maipú', p_direccion := 'Alem 1096', p_lat := -32.9724699, p_lng := -68.7849332, p_telefono := '+54-261-497-2487', p_email := NULL, p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 19 de noviembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Sagrado Corazón de Jesús' AND departamento = 'Maipú'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '10:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla San José · secondary: Roque Sáenz Peña, Distrito Las Compuertas, Distrito Vistalba, Departamento Luján
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla San José', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo', p_direccion := 'Av. Saénz Peña 8000', p_lat := -33.0385796, p_lng := -68.9447482, p_telefono := NULL, p_email := NULL, p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 7 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Jueves: 18:00 (cada 15 días)..', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San José' AND departamento = 'Luján de Cuyo'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '11:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla Hotel de Cacheuta · primary: Panamericana, La Puntilla, Distrito La Puntilla, Departamento Luján de Cuyo, Men
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla Hotel de Cacheuta', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo', p_direccion := 'RP82 Km 38', p_lat := -32.9686554, p_lng := -68.8769499, p_telefono := NULL, p_email := NULL, p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 28 de marzo de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Semana Santa: / Viernes Santo 3 de Abril 19:00 (Celebración de la Pasión y Adoración de la Cruz)..', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Hotel de Cacheuta' AND departamento = 'Luján de Cuyo'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (6, '18:30', 'Todo el año', 'bendición de Ramos y Misa'),
  (0, '16:30', 'Todo el año', 'Misa')
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Parroquia Inmaculada Concepción · house: 135, Colón, Distrito Palmira, Departamento San Martín, Mendoza, 5584, Argentina
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Parroquia Inmaculada Concepción', p_tipo := 'parroquia', p_departamento := 'San Martín', p_direccion := 'Colón 135', p_lat := -33.0502277, p_lng := -68.5601959, p_telefono := '+54-263-446-2343', p_email := 'inmaculadaconcepcion-2013@hotmail.com', p_sitio_web := 'http://mar2020.wixsite.com/inmaculadaconcepcion', p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 29 de septiembre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Martes y Jueves: 20:00 hs. / Sábados: 20:00 hs. / Domingos: 20:00 hs..', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Inmaculada Concepción' AND departamento = 'San Martín'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '19:00', 'Invierno', NULL),
  (4, '19:00', 'Invierno', NULL),
  (6, '19:00', 'Invierno', NULL),
  (0, '19:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Parroquia Santísima Trinidad · secondary: Tres Acequias, Distrito Medrano, Departamento Junín, Mendoza, 5585, Argentina
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Parroquia Santísima Trinidad', p_tipo := 'parroquia', p_departamento := 'Junín', p_direccion := 'Tres Acequias s/n', p_lat := -33.1780546, p_lng := -68.6121719, p_telefono := '+54-263-449-1128', p_email := 'parroquia_santisima_trinidad@hotmail.com', p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 26 de julio de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Misa de Difuntos, 1er Viernes de cada mes: 19:00 (Invierno) - 20:00 (Verano)..', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Santísima Trinidad' AND departamento = 'Junín'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '19:00', 'Invierno', NULL),
  (0, '20:00', 'Verano', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla Inmaculada Concepción · residential: Luis Correas, Medrano, Distrito Medrano, Departamento Rivadavia, Mendoza, 5585, 
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla Inmaculada Concepción', p_tipo := 'capilla', p_departamento := 'Rivadavia', p_direccion := 'Luis Correas 135', p_lat := -33.1813748, p_lng := -68.6159763, p_telefono := '+54-263-449-1128', p_email := NULL, p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 24 de mayo de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := false)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Inmaculada Concepción' AND departamento = 'Rivadavia'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (3, '19:00', 'Todo el año', NULL),
  (0, '11:00', 'Todo el año', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Parroquia San Pedro y San Pablo · place_of_worship: Parroquia San Pedro y San Pablo, Eva Duarte de Perón, Distrito Ciudad de San Mar
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Parroquia San Pedro y San Pablo', p_tipo := 'parroquia', p_departamento := 'San Martín', p_direccion := 'Barrio San Pedro', p_lat := -33.0748579, p_lng := -68.4865251, p_telefono := '+54-263-479-5578', p_email := 'pquiasanpedroysanpablo@yahoo.com.ar', p_sitio_web := 'https://www.sanpedroysanpablo.com.ar', p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 8 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Lunes a Viernes: 7:00 hs. / Sábados: 20:00 hs. / Domingos: 10:30 - 21:00 hs. / Sábados: 20:00 hs. / Domingos: 10:30 - 21:00 hs..', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia San Pedro y San Pablo' AND departamento = 'San Martín'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (3, '20:00', 'Invierno', NULL),
  (4, '20:00', 'Invierno', NULL),
  (5, '20:00', 'Invierno', NULL),
  (6, '20:00', 'Invierno', NULL),
  (0, '10:30', 'Invierno', NULL),
  (0, '20:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Parroquia Nuestra Señora del Carmen · place_of_worship: Parroquia Ntra Sra del Carmen, 276, 9 de Julio, Distrito Ciudad de San Martín, D
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Parroquia Nuestra Señora del Carmen', p_tipo := 'parroquia', p_departamento := 'San Martín', p_direccion := '9 de Julio 276', p_lat := -33.0799534, p_lng := -68.4712712, p_telefono := '+54-263-442-1119', p_email := 'pcarmensm@gmail.com', p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 1 de octubre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Nuestra Señora del Carmen' AND departamento = 'San Martín'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '20:00', 'Verano', NULL),
  (3, '20:00', 'Verano', NULL),
  (4, '20:00', 'Verano', NULL),
  (5, '20:00', 'Verano', NULL),
  (6, '20:00', 'Verano', NULL),
  (0, '11:00', 'Verano', NULL),
  (0, '20:00', 'Verano', NULL),
  (2, '19:00', 'Invierno', NULL),
  (3, '19:00', 'Invierno', NULL),
  (4, '19:00', 'Invierno', NULL),
  (5, '19:00', 'Invierno', NULL),
  (6, '19:00', 'Invierno', NULL),
  (0, '11:00', 'Invierno', NULL),
  (0, '19:30', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Parroquia Nuestra Señora del Líbano · place_of_worship: Parroquia Nuestra Señora Del Líbano, 553, Defensa, Distrito La Colonia, Departam
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Parroquia Nuestra Señora del Líbano', p_tipo := 'parroquia', p_departamento := 'Junín', p_direccion := '25 de Mayo 553', p_lat := -33.0893528, p_lng := -68.476308, p_telefono := '+54-263-442-1528', p_email := 'nuestra.sra.libano@gmail.com', p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 7 de noviembre de 2026), cargados el 2026-12-01. Sin verificar por un voluntario. La app también dice (no se cargó, revisar): Domingos: 11:00 (suspendida en Enero) - 20:00 hs..', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Nuestra Señora del Líbano' AND departamento = 'Junín'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (2, '19:00', 'Verano', NULL),
  (3, '20:00', 'Verano', NULL),
  (4, '20:00', 'Verano', NULL),
  (5, '20:00', 'Verano', NULL),
  (6, '20:00', 'Verano', NULL),
  (2, '19:30', 'Invierno', NULL),
  (3, '19:30', 'Invierno', NULL),
  (4, '19:30', 'Invierno', NULL),
  (5, '19:30', 'Invierno', NULL),
  (6, '19:30', 'Invierno', NULL),
  (0, '11:00', 'Invierno', NULL),
  (0, '20:00', 'Invierno', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

-- Capilla Inmaculado Corazón de María · place_of_worship: Capilla Inmaculado Corazón de María, Necochea, Mariano Necochea, Barrio Santo Lo
WITH nuevo AS (SELECT (public.crear_lugar(p_nombre := 'Capilla Inmaculado Corazón de María', p_tipo := 'capilla', p_departamento := 'Junín', p_direccion := 'Necochea 605', p_lat := -33.0982173, p_lng := -68.4813302, p_telefono := NULL, p_email := NULL, p_sitio_web := NULL, p_notas_horarios := 'Horarios tomados de la app Catholic Mass Times (última confirmación en la app: 20 de octubre de 2025), cargados el 2026-12-01. Sin verificar por un voluntario.', p_activo := true)->>'id')::uuid AS id
  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Inmaculado Corazón de María' AND departamento = 'Junín'))
INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)
SELECT (SELECT id FROM nuevo), v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs
FROM (VALUES
  (0, '09:30', 'Invierno', NULL),
  (0, '09:30', 'Verano', NULL)
) AS v(dia, hora, temporada, obs)
WHERE EXISTS (SELECT 1 FROM nuevo);

