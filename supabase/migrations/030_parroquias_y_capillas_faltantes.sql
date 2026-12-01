-- 030: Parroquias y capillas del Gran Mendoza que faltaban
-- Fuente: directorio "Parroquias y Templos" de la Arquidiócesis de Mendoza
-- (https://arquimendoza.org.ar/wordpress/parroquias-y-templos-2/, fichas por parroquia),
-- consultado el 2026-11-30 con autorización de la Arquidiócesis.
-- Coordenadas: OpenStreetMap (templo con nombre o dirección exacta vía Nominatim).
--
-- Alcance (acordado a partir del informe de cruce, 170 lugares oficiales vs 88 cargados):
--   1. 16 parroquias/santuarios y 6 capillas con ubicación confiable: VISIBLES.
--   2. 40 capillas cuya ubicación solo se pudo aproximar (calle o localidad):
--      se cargan OCULTAS (activo = false) para que un voluntario ajuste el pin,
--      cargue horarios y las active desde el panel.
--   3. Corrección en Godoy Cruz: "Parroquia San Adrnoldo Jansen" es la sede de la
--      Parroquia Espíritu Santo (Centro San Arnoldo Janssen, El Vergel 1150), y la
--      "Parroquia Espíritu Santo" de Cayetano Silva 1099 es una capilla de esa
--      parroquia (y tenía las coordenadas de la sede).
-- Ninguna ficha oficial trae horarios de misa para estos lugares: quedan sin horarios.
-- Quedan afuera: oratorios privados, capillas militares o de Gendarmería, salones
-- comunitarios, centros catequísticos sin culto y entradas sin dirección.
--
-- Idempotente: cada alta se saltea si ya existe un lugar con el mismo nombre en el
-- mismo departamento; las correcciones están condicionadas al valor anterior.

-- ── 1. Visibles ─────────────────────────────────────────────────────────────
-- Capital · parroquia · ubicación: dirección exacta
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Nuestra Señora de la Merced', p_tipo := 'parroquia', p_departamento := 'Capital',
  p_direccion := 'Montecaseros 1647', p_lat := -32.88448, p_lng := -68.83073,
  p_decanato := 'Centro', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Nuestra Señora de la Merced' AND departamento = 'Capital');

-- Capital · parroquia · ubicación: dirección exacta
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Santo Domingo de Guzmán y Santa Catalina de Siena', p_tipo := 'parroquia', p_departamento := 'Capital',
  p_direccion := 'Cruz Vera 741', p_lat := -32.86741, p_lng := -68.82343,
  p_decanato := 'Centro', p_telefono := '+54-261-437-7904', p_email := 'p_santodomingo@yahoo.com.ar',
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Santo Domingo de Guzmán y Santa Catalina de Siena' AND departamento = 'Capital');

-- Capital · parroquia · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Virgen de los Pobres', p_tipo := 'parroquia', p_departamento := 'Capital',
  p_direccion := 'José María Llorens esq. Tupungato', p_lat := -32.86509, p_lng := -68.86575,
  p_decanato := 'Norte', p_telefono := '+54-261-712-6121', p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := 'Martes a Viernes : 16.00 a 20.00 hs. Sábados 10.00 a 12.00 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Virgen de los Pobres' AND departamento = 'Capital');

-- Guaymallén · parroquia · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Parroquia La Purísima', p_tipo := 'parroquia', p_departamento := 'Guaymallén',
  p_direccion := 'Bandera de los Andes 4439', p_lat := -32.90471, p_lng := -68.78682,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia La Purísima' AND departamento = 'Guaymallén');

-- Guaymallén · parroquia · ubicación: dirección exacta
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Sagrada Familia', p_tipo := 'parroquia', p_departamento := 'Guaymallén',
  p_direccion := 'Av. Libertad 719', p_lat := -32.90011, p_lng := -68.7874,
  p_decanato := 'Guaymallén', p_telefono := '+54-261-380-7746', p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Sagrada Familia' AND departamento = 'Guaymallén');

-- Guaymallén · parroquia · ubicación: dirección exacta
SELECT public.crear_lugar(
  p_nombre := 'Parroquia San José', p_tipo := 'parroquia', p_departamento := 'Guaymallén',
  p_direccion := 'Bandera de los Andes 655', p_lat := -32.89431, p_lng := -68.82459,
  p_decanato := 'Guaymallén', p_telefono := '+54-261-269-0929', p_email := 'pquia65sanjose@gmail.com',
  p_sitio_web := NULL, p_horario_secretaria := 'Martes y Jueves de 16:30 a 18:30 hs. Sábados de 10:00 a 12:00 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia San José' AND departamento = 'Guaymallén');

-- Guaymallén · parroquia · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Santa Bernardita', p_tipo := 'parroquia', p_departamento := 'Guaymallén',
  p_direccion := 'Houssay 677', p_lat := -32.90828, p_lng := -68.80101,
  p_decanato := 'Guaymallén', p_telefono := '+54-261-426-4842', p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Santa Bernardita' AND departamento = 'Guaymallén');

-- Las Heras · parroquia · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Cuasiparroquia Nuestra Señora de Fátima', p_tipo := 'parroquia', p_departamento := 'Las Heras',
  p_direccion := 'Aristóbulo del Valle 1166', p_lat := -32.85526, p_lng := -68.77671,
  p_decanato := 'Norte', p_telefono := '+54-261-238-8155', p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := 'Martes y Jueves de 17:30 a 20 hs. Viernes de 10:30 a 13 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Cuasiparroquia Nuestra Señora de Fátima' AND departamento = 'Las Heras');

-- Las Heras · parroquia · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Nuestra Señora del Carmen de Cuyo (Uspallata)', p_tipo := 'parroquia', p_departamento := 'Las Heras',
  p_direccion := 'Las Heras s/n', p_lat := -32.59205, p_lng := -69.34694,
  p_decanato := 'Luján de Cuyo', p_telefono := '+54-261-721-5640', p_email := 'parroquiauspallata@hotmail.com',
  p_sitio_web := NULL, p_horario_secretaria := 'Miércoles de 17:00 a 19:00 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Nuestra Señora del Carmen de Cuyo (Uspallata)' AND departamento = 'Las Heras');

-- Luján de Cuyo · santuario · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Santuario Nuestra Señora de Luján de Cuyo', p_tipo := 'santuario', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Santa María de Oro 289', p_lat := -33.03937, p_lng := -68.87874,
  p_decanato := 'Luján de Cuyo', p_telefono := '+54-261-629-3615', p_email := 'pquialujandecuyo@ciudad.com.ar',
  p_sitio_web := NULL, p_horario_secretaria := 'Lunes a Viernes de 09:00 A 12:00 hs. y 16:30 a 19:30 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Santuario Nuestra Señora de Luján de Cuyo' AND departamento = 'Luján de Cuyo');

-- Luján de Cuyo · parroquia · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Parroquia San Francisco de Asís', p_tipo := 'parroquia', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Los Cedros 55', p_lat := -33.20029, p_lng := -68.89167,
  p_decanato := 'Luján de Cuyo', p_telefono := '+54-261-483-9801', p_email := 'josepepemartin@hotmail.com',
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia San Francisco de Asís' AND departamento = 'Luján de Cuyo');

-- Luján de Cuyo · parroquia · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Santa María Goretti', p_tipo := 'parroquia', p_departamento := 'Luján de Cuyo',
  p_direccion := 'San Martín 1959', p_lat := -33.02085, p_lng := -68.87244,
  p_decanato := 'Luján de Cuyo', p_telefono := '+54-261-498-2454', p_email := 'curadogor@gmail.com',
  p_sitio_web := 'www.parroquiagoretti.org.ar', p_horario_secretaria := 'Miércoles, Jueves y Viernes de 16:00 a 19:00 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Santa María Goretti' AND departamento = 'Luján de Cuyo');

-- Maipú · parroquia · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Inmaculado Corazón de María (Coquimbito)', p_tipo := 'parroquia', p_departamento := 'Maipú',
  p_direccion := 'Urquiza y Rutini', p_lat := -32.95332, p_lng := -68.75182,
  p_decanato := 'Maipú', p_telefono := '+54-261-481-2825', p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Inmaculado Corazón de María (Coquimbito)' AND departamento = 'Maipú');

-- Maipú · parroquia · ubicación: dirección exacta
SELECT public.crear_lugar(
  p_nombre := 'Cuasiparroquia María Madre de la Iglesia', p_tipo := 'parroquia', p_departamento := 'Maipú',
  p_direccion := 'Francisco Gabrielli 3389', p_lat := -32.94083, p_lng := -68.80384,
  p_decanato := 'Maipú', p_telefono := '+54-261-574-5654', p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := 'Martes a Viernes de 16:30 a 20:00 hs. Sábado de 9:00 a 13:00 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Cuasiparroquia María Madre de la Iglesia' AND departamento = 'Maipú');

-- Maipú · parroquia · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Parroquia Nuestra Señora del Pilar', p_tipo := 'parroquia', p_departamento := 'Maipú',
  p_direccion := 'RP 50 & Ceballos', p_lat := -33.0075, p_lng := -68.65391,
  p_decanato := 'Maipú', p_telefono := '+54-261-467-8590', p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := 'Miércoles y Viernes de 16:00 a 18:00 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia Nuestra Señora del Pilar' AND departamento = 'Maipú');

-- Maipú · parroquia · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Parroquia San Roque', p_tipo := 'parroquia', p_departamento := 'Maipú',
  p_direccion := 'Lamadrid y 9 de julio', p_lat := -33.03204, p_lng := -68.5752,
  p_decanato := 'Maipú', p_telefono := '+54-261-337-1129', p_email := 'parroquiasanroque.mendoza@hotmail.com.ar',
  p_sitio_web := NULL, p_horario_secretaria := 'Sábados de 9:00 a 11:50 hs.',
  p_descripcion := NULL, p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Parroquia San Roque' AND departamento = 'Maipú');

-- Godoy Cruz · capilla · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Capilla Medalla Milagrosa', p_tipo := 'capilla', p_departamento := 'Godoy Cruz',
  p_direccion := 'Gorriti 2751', p_lat := -32.907535, p_lng := -68.871421,
  p_decanato := 'Godoy Cruz', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Espíritu Santo.', p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Medalla Milagrosa' AND departamento = 'Godoy Cruz');

-- Godoy Cruz · capilla · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Centro Pastoral San Juan Diego', p_tipo := 'capilla', p_departamento := 'Godoy Cruz',
  p_direccion := 'Moreno 1250 – Bº Tres Estrellas', p_lat := -32.946891, p_lng := -68.870432,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Carrodilla.', p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro Pastoral San Juan Diego' AND departamento = 'Godoy Cruz');

-- Guaymallén · capilla · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Capilla Beato José Allamano', p_tipo := 'capilla', p_departamento := 'Guaymallén',
  p_direccion := 'Raffo de la Reta 2700 – Barrio Vialidad', p_lat := -32.873143, p_lng := -68.8127,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Consolata.', p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Beato José Allamano' AND departamento = 'Guaymallén');

-- Las Heras · capilla · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Capilla Sagrado Corazón de Jesús', p_tipo := 'capilla', p_departamento := 'Las Heras',
  p_direccion := 'Aguado 2440', p_lat := -32.835837, p_lng := -68.833688,
  p_decanato := 'Norte', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Misericordia.', p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Sagrado Corazón de Jesús' AND departamento = 'Las Heras');

-- Luján de Cuyo · capilla · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Capilla Santa Elena', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Panamericana Km 14', p_lat := -33.013686, p_lng := -68.927555,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora del Perpetuo Socorro (Chacras de Coria).', p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Santa Elena' AND departamento = 'Luján de Cuyo');

-- Guaymallén · capilla · ubicación: templo en OSM
SELECT public.crear_lugar(
  p_nombre := 'Capilla Santísima Trinidad', p_tipo := 'capilla', p_departamento := 'Guaymallén',
  p_direccion := 'Laboulaye 1420 – Barrio San Cayetano', p_lat := -32.911033, p_lng := -68.8158,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia San Pablo.', p_activo := true
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Santísima Trinidad' AND departamento = 'Guaymallén');

-- ── 2. Ocultas (activo = false) ─────────────────────────────────────────────
-- Maipú · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla San Juan Bosco', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Mitre s/n', p_lat := -32.9837, p_lng := -68.714442,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Inmaculado Corazón de María (Coquimbito). Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San Juan Bosco' AND departamento = 'Maipú');

-- Godoy Cruz · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla María Inmaculada', p_tipo := 'capilla', p_departamento := 'Godoy Cruz',
  p_direccion := 'Salvador Arias 2160 – Bº Sarmiento', p_lat := -32.931436, p_lng := -68.872036,
  p_decanato := 'Godoy Cruz', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de Guadalupe y San Juan Diego. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla María Inmaculada' AND departamento = 'Godoy Cruz');

-- Maipú · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Cristo Obrero', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Ramón Gil s/n – Barrio Brandi', p_lat := -32.991322, p_lng := -68.787452,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Candelaria. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Cristo Obrero' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Dulce Nombre de María', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Espejo 878', p_lat := -32.999228, p_lng := -68.812137,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Candelaria. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Dulce Nombre de María' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Sagrado Corazón de Jesús', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Sargento Cabral s/n – Barrio Ciancio', p_lat := -33.030138, p_lng := -68.707553,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Candelaria. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Sagrado Corazón de Jesús' AND departamento = 'Maipú');

-- Luján de Cuyo · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla San Eugenio', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Malabia y Acceso Sur – Bº 21 de Julio', p_lat := -32.977097, p_lng := -68.842444,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Carrodilla. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San Eugenio' AND departamento = 'Luján de Cuyo');

-- Godoy Cruz · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Señor de la Salud [Santo Calvario]', p_tipo := 'capilla', p_departamento := 'Godoy Cruz',
  p_direccion := 'Carril Cervantes 3181', p_lat := -32.943587, p_lng := -68.841828,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Carrodilla. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Señor de la Salud [Santo Calvario]' AND departamento = 'Godoy Cruz');

-- Las Heras · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Jesús de la Divina Misericordia', p_tipo := 'capilla', p_departamento := 'Las Heras',
  p_direccion := 'San Martín 6666 – Barrio Mathieu', p_lat := -32.862061, p_lng := -68.832688,
  p_decanato := 'Norte', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Misericordia. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Jesús de la Divina Misericordia' AND departamento = 'Las Heras');

-- Las Heras · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Virgen del Carmen de Cuyo', p_tipo := 'capilla', p_departamento := 'Las Heras',
  p_direccion := 'San Ramón s/n – Finca Moyano', p_lat := -32.769633, p_lng := -68.746792,
  p_decanato := 'Norte', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Misericordia. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Virgen del Carmen de Cuyo' AND departamento = 'Las Heras');

-- Maipú · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Histórica Nuestra Señora del Rosario', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'La Capilla s/n', p_lat := -32.959727, p_lng := -68.641966,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Sagrado Corazón de Jesús (Cruz de Piedra). Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Histórica Nuestra Señora del Rosario' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Jesús de Nazaret', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Perito Moreno s/n', p_lat := -33.02102, p_lng := -68.646873,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Santuario María Auxiliadora (Rodeo del Medio). Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Jesús de Nazaret' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla San Cayetano (Salesianos de Don Bosco)', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Las Margaritas – Titarelli', p_lat := -32.992987, p_lng := -68.772692,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Santuario María Auxiliadora (Rodeo del Medio). Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San Cayetano (Salesianos de Don Bosco)' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (calle)
SELECT public.crear_lugar(
  p_nombre := 'Capilla San Miguel Arcángel (Hnas. Sagrada Familia)', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Roma s/n', p_lat := -32.962415, p_lng := -68.652779,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Santuario María Auxiliadora (Rodeo del Medio). Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San Miguel Arcángel (Hnas. Sagrada Familia)' AND departamento = 'Maipú');

-- Capital · capilla · ubicación: aprox. (localidad: Bº San Agustín)
SELECT public.crear_lugar(
  p_nombre := 'Centro Pastoral San José Obrero', p_tipo := 'capilla', p_departamento := 'Capital',
  p_direccion := 'Calle Pública Nº 3 Mzna. G Lote 5', p_lat := -32.88834, p_lng := -68.904098,
  p_decanato := 'Centro', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Inmaculado Corazón de María (Capital). Ubicación aproximada (aprox. (localidad: Bº San Agustín)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro Pastoral San José Obrero' AND departamento = 'Capital');

-- Maipú · capilla · ubicación: aprox. (localidad: Rodeo del Medio)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Presentación de María', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Defensa s/n', p_lat := -32.993188, p_lng := -68.686036,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia María Auxiliadora (Los Corralitos). Ubicación aproximada (aprox. (localidad: Rodeo del Medio)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Presentación de María' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (localidad: Luzuriaga)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Nuestra Señora de las Nieves', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Cardenal y M. Pescador – Bº González Galiño', p_lat := -32.945185, p_lng := -68.803339,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia María Madre de la Iglesia (Cuasiparroquia). Ubicación aproximada (aprox. (localidad: Luzuriaga)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Nuestra Señora de las Nieves' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (localidad: Maipú)
SELECT public.crear_lugar(
  p_nombre := 'Capilla San Juan Bautista', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Jujuy y Santa Cruz – Barrio Tropero Sosa', p_lat := -32.984617, p_lng := -68.788204,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Candelaria. Ubicación aproximada (aprox. (localidad: Maipú)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San Juan Bautista' AND departamento = 'Maipú');

-- Guaymallén · capilla · ubicación: aprox. (localidad: San José)
SELECT public.crear_lugar(
  p_nombre := 'Capilla María Madre de la Iglesia', p_tipo := 'capilla', p_departamento := 'Guaymallén',
  p_direccion := 'P. Albarracín de Sarmiento 1657 – Barrio Sarmiento', p_lat := -32.889401, p_lng := -68.822011,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Consolata. Ubicación aproximada (aprox. (localidad: San José)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla María Madre de la Iglesia' AND departamento = 'Guaymallén');

-- Las Heras · capilla · ubicación: aprox. (localidad: Las Heras)
SELECT public.crear_lugar(
  p_nombre := 'Centro de Evangelización Las Colectivas', p_tipo := 'capilla', p_departamento := 'Las Heras',
  p_direccion := 'Bº El Borbollón', p_lat := -32.850326, p_lng := -68.840627,
  p_decanato := 'Norte', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Misericordia. Ubicación aproximada (aprox. (localidad: Las Heras)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro de Evangelización Las Colectivas' AND departamento = 'Las Heras');

-- Las Heras · capilla · ubicación: aprox. (localidad: Las Heras)
SELECT public.crear_lugar(
  p_nombre := 'Centro de Evangelización Niño Jesús de Praga', p_tipo := 'capilla', p_departamento := 'Las Heras',
  p_direccion := 'Bº 26 de enero', p_lat := -32.850326, p_lng := -68.840627,
  p_decanato := 'Norte', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Misericordia. Ubicación aproximada (aprox. (localidad: Las Heras)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro de Evangelización Niño Jesús de Praga' AND departamento = 'Las Heras');

-- Las Heras · capilla · ubicación: aprox. (localidad: Las Heras)
SELECT public.crear_lugar(
  p_nombre := 'Centro de Evangelización Nuestra Señora de la Consolata', p_tipo := 'capilla', p_departamento := 'Las Heras',
  p_direccion := 'Bº El Borbollón', p_lat := -32.850326, p_lng := -68.840627,
  p_decanato := 'Norte', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de la Misericordia. Ubicación aproximada (aprox. (localidad: Las Heras)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro de Evangelización Nuestra Señora de la Consolata' AND departamento = 'Las Heras');

-- Capital · capilla · ubicación: aprox. (localidad: Ciudad de Mendoza)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Santa Rita', p_tipo := 'capilla', p_departamento := 'Capital',
  p_direccion := 'Av. de los Alerces s/n – Barrio Cano', p_lat := -32.889415, p_lng := -68.844618,
  p_decanato := 'Centro', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de Lourdes. Ubicación aproximada (aprox. (localidad: Ciudad de Mendoza)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Santa Rita' AND departamento = 'Capital');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: Perdriel)
SELECT public.crear_lugar(
  p_nombre := 'Centro de Culto Bella Vista', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Matar 1400', p_lat := -33.077858, p_lng := -68.885441,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de Luján de Cuyo (Santuario). Ubicación aproximada (aprox. (localidad: Perdriel)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro de Culto Bella Vista' AND departamento = 'Luján de Cuyo');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: Perdriel)
SELECT public.crear_lugar(
  p_nombre := 'Centro de Culto Brandsen', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Brandsen y Cobos', p_lat := -33.077858, p_lng := -68.885441,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora de Luján de Cuyo (Santuario). Ubicación aproximada (aprox. (localidad: Perdriel)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro de Culto Brandsen' AND departamento = 'Luján de Cuyo');

-- Guaymallén · santuario · ubicación: aprox. (localidad: Rodeo de la Cruz)
SELECT public.crear_lugar(
  p_nombre := 'Santuario Cristo de Quillacas', p_tipo := 'santuario', p_departamento := 'Guaymallén',
  p_direccion := 'Bebederos 7698 – Barrio Cocucci', p_lat := -32.921702, p_lng := -68.742713,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Nuestra Señora del Carmen (Rodeo de la Cruz). Ubicación aproximada (aprox. (localidad: Rodeo de la Cruz)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Santuario Cristo de Quillacas' AND departamento = 'Guaymallén');

-- Guaymallén · capilla · ubicación: aprox. (localidad: Villa Nueva)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Nuestra Señora de Lourdes', p_tipo := 'capilla', p_departamento := 'Guaymallén',
  p_direccion := 'Hipólito Yrigoyen y Picheuta – Bº Gomensoro', p_lat := -32.900051, p_lng := -68.787625,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Sagrada Familia. Ubicación aproximada (aprox. (localidad: Villa Nueva)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Nuestra Señora de Lourdes' AND departamento = 'Guaymallén');

-- Maipú · capilla · ubicación: aprox. (localidad: Cruz de Piedra)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Nuestra Señora de Lourdes', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Calle Nueva y Videla Aranda', p_lat := -33.022801, p_lng := -68.801479,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Sagrado Corazón de Jesús (Cruz de Piedra). Ubicación aproximada (aprox. (localidad: Cruz de Piedra)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Nuestra Señora de Lourdes' AND departamento = 'Maipú');

-- Guaymallén · capilla · ubicación: aprox. (localidad: Guaymallén)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Nuestra Señora de Fátima', p_tipo := 'capilla', p_departamento := 'Guaymallén',
  p_direccion := 'Carril Nacional s/n – Km 8', p_lat := -32.900065, p_lng := -68.787533,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Sagrado Corazón de Jesús (Rodeo de la Cruz). Ubicación aproximada (aprox. (localidad: Guaymallén)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Nuestra Señora de Fátima' AND departamento = 'Guaymallén');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: Luján de Cuyo)
SELECT public.crear_lugar(
  p_nombre := 'Centro Catequístico y de Culto Km. 48 – 49', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Calle 48 y 49 s/n – El Carrizal', p_lat := -33.108524, p_lng := -69.012998,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia San Francisco de Asís. Ubicación aproximada (aprox. (localidad: Luján de Cuyo)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro Catequístico y de Culto Km. 48 – 49' AND departamento = 'Luján de Cuyo');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: El Carrizal)
SELECT public.crear_lugar(
  p_nombre := 'Centro de Culto Escuela El Remanso', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Calle El Remanso s/n', p_lat := -33.32048, p_lng := -68.755051,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia San Francisco de Asís. Ubicación aproximada (aprox. (localidad: El Carrizal)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro de Culto Escuela El Remanso' AND departamento = 'Luján de Cuyo');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: El Carrizal)
SELECT public.crear_lugar(
  p_nombre := 'Centro de Culto Km. 45 Este', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Calle 45 Este s/n', p_lat := -33.32048, p_lng := -68.755051,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia San Francisco de Asís. Ubicación aproximada (aprox. (localidad: El Carrizal)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Centro de Culto Km. 45 Este' AND departamento = 'Luján de Cuyo');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: Carrizal de Abajo)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Nuestra Señora del Rosario', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Ruta Pcial. 16 Km. 20', p_lat := -33.32048, p_lng := -68.755051,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia San Francisco de Asís. Ubicación aproximada (aprox. (localidad: Carrizal de Abajo)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Nuestra Señora del Rosario' AND departamento = 'Luján de Cuyo');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: Anchoris)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Nuestra Señora del Rosario de San Nicolás', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Ruta Nac. 40 Km. 51', p_lat := -33.312788, p_lng := -68.892155,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia San Francisco de Asís. Ubicación aproximada (aprox. (localidad: Anchoris)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Nuestra Señora del Rosario de San Nicolás' AND departamento = 'Luján de Cuyo');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: Luján de Cuyo)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Santa Teresa de Ávila', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Ruta Pcial. 16 Km. 6', p_lat := -33.108524, p_lng := -69.012998,
  p_decanato := 'Luján de Cuyo', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia San Francisco de Asís. Ubicación aproximada (aprox. (localidad: Luján de Cuyo)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Santa Teresa de Ávila' AND departamento = 'Luján de Cuyo');

-- Las Heras · capilla · ubicación: aprox. (localidad: El Resguardo)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Nuestra Señora de Fátima', p_tipo := 'capilla', p_departamento := 'Las Heras',
  p_direccion := 'Calle Nº 5 esq. Calle Nº 1', p_lat := -32.820397, p_lng := -68.850529,
  p_decanato := 'Norte', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia San Miguel Arcángel. Ubicación aproximada (aprox. (localidad: El Resguardo)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Nuestra Señora de Fátima' AND departamento = 'Las Heras');

-- Guaymallén · capilla · ubicación: aprox. (localidad: San Francisco del Monte)
SELECT public.crear_lugar(
  p_nombre := 'Capilla San Leonardo Murialdo', p_tipo := 'capilla', p_departamento := 'Guaymallén',
  p_direccion := 'Los Rosales y Las Madreselvas – Barrio UTMA', p_lat := -32.945838, p_lng := -68.726172,
  p_decanato := 'Guaymallén', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Santa Bernardita. Ubicación aproximada (aprox. (localidad: San Francisco del Monte)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San Leonardo Murialdo' AND departamento = 'Guaymallén');

-- Maipú · capilla · ubicación: aprox. (localidad: Maipú)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Sagrado Corazón de Jesús y Nuestra Señora del Pilar (Salesianos de Don Bosco)', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Fray Luis Beltrán', p_lat := -32.984617, p_lng := -68.788204,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Santuario María Auxiliadora (Rodeo del Medio). Ubicación aproximada (aprox. (localidad: Maipú)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Sagrado Corazón de Jesús y Nuestra Señora del Pilar (Salesianos de Don Bosco)' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (localidad: Santa Blanca)
SELECT public.crear_lugar(
  p_nombre := 'Capilla San Isidro Labrador (Salesianos de Don Bosco)', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Carril Nacional Viejo s/n', p_lat := -33.046338, p_lng := -68.612104,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Santuario María Auxiliadora (Rodeo del Medio). Ubicación aproximada (aprox. (localidad: Santa Blanca)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San Isidro Labrador (Salesianos de Don Bosco)' AND departamento = 'Maipú');

-- Maipú · capilla · ubicación: aprox. (localidad: Rodeo del Medio)
SELECT public.crear_lugar(
  p_nombre := 'Capilla San José Obrero (Salesianos de Don Bosco)', p_tipo := 'capilla', p_departamento := 'Maipú',
  p_direccion := 'Carril Nacional s/n – Barrio 25 de Mayo', p_lat := -32.993188, p_lng := -68.686036,
  p_decanato := 'Maipú', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Santuario María Auxiliadora (Rodeo del Medio). Ubicación aproximada (aprox. (localidad: Rodeo del Medio)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla San José Obrero (Salesianos de Don Bosco)' AND departamento = 'Maipú');

-- Luján de Cuyo · capilla · ubicación: aprox. (localidad: Carrodilla)
SELECT public.crear_lugar(
  p_nombre := 'Capilla Jesús Resucitado', p_tipo := 'capilla', p_departamento := 'Luján de Cuyo',
  p_direccion := 'Esc. Ramón Fernandez Letra – Bº Los Alerces', p_lat := -32.958243, p_lng := -68.852724,
  p_decanato := 'Godoy Cruz', p_telefono := NULL, p_email := NULL,
  p_sitio_web := NULL, p_horario_secretaria := NULL,
  p_descripcion := 'Capilla de la parroquia Virgen Peregrina (Cuasiparroquia). Ubicación aproximada (aprox. (localidad: Carrodilla)): revisar el pin en el mapa, cargar horarios y activarla.', p_activo := false
)
WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = 'Capilla Jesús Resucitado' AND departamento = 'Luján de Cuyo');

-- ── 3. Espíritu Santo (Godoy Cruz) ──────────────────────────────────────────
UPDATE public.lugares
SET nombre = 'Parroquia Espíritu Santo (Centro San Arnoldo Janssen)', direccion = 'El Vergel 1150', decanato = 'Godoy Cruz'
WHERE slug = 'parroquia-san-adrnoldo-jansen' AND nombre = 'Parroquia San Adrnoldo Jansen';

UPDATE public.lugares
SET nombre = 'Capilla Espíritu Santo', tipo = 'capilla', lat = -32.91364, lng = -68.87254,
    -- En la BD viva lat/lng se recalculan desde coordenadas en cada UPDATE:
    -- hay que actualizar las dos cosas juntas.
    coordenadas = ST_SetSRID(ST_MakePoint(-68.87254, -32.91364), 4326)::geography,
    descripcion = 'Capilla de la parroquia Espíritu Santo.'
WHERE slug = 'parroquia-espiritu-santo' AND tipo = 'parroquia' AND nombre = 'Parroquia Espíritu Santo';

-- Rollback (borra solo lo que agregó esta migración):
-- DELETE FROM public.lugares WHERE created_at >= '2026-11-30' AND nombre IN ('Parroquia Nuestra Señora de la Merced', 'Parroquia Santo Domingo de Guzmán y Santa Catalina de Siena', 'Parroquia Virgen de los Pobres', 'Parroquia La Purísima', 'Parroquia Sagrada Familia', 'Parroquia San José', 'Parroquia Santa Bernardita', 'Cuasiparroquia Nuestra Señora de Fátima', 'Parroquia Nuestra Señora del Carmen de Cuyo (Uspallata)', 'Santuario Nuestra Señora de Luján de Cuyo', 'Parroquia San Francisco de Asís', 'Parroquia Santa María Goretti', 'Parroquia Inmaculado Corazón de María (Coquimbito)', 'Cuasiparroquia María Madre de la Iglesia', 'Parroquia Nuestra Señora del Pilar', 'Parroquia San Roque', 'Capilla Medalla Milagrosa', 'Centro Pastoral San Juan Diego', 'Capilla Beato José Allamano', 'Capilla Sagrado Corazón de Jesús', 'Capilla Santa Elena', 'Capilla Santísima Trinidad', 'Capilla San Juan Bosco', 'Capilla María Inmaculada', 'Capilla Cristo Obrero', 'Capilla Dulce Nombre de María', 'Capilla Sagrado Corazón de Jesús', 'Capilla San Eugenio', 'Capilla Señor de la Salud [Santo Calvario]', 'Capilla Jesús de la Divina Misericordia', 'Capilla Virgen del Carmen de Cuyo', 'Capilla Histórica Nuestra Señora del Rosario', 'Capilla Jesús de Nazaret', 'Capilla San Cayetano (Salesianos de Don Bosco)', 'Capilla San Miguel Arcángel (Hnas. Sagrada Familia)', 'Centro Pastoral San José Obrero', 'Capilla Presentación de María', 'Capilla Nuestra Señora de las Nieves', 'Capilla San Juan Bautista', 'Capilla María Madre de la Iglesia', 'Centro de Evangelización Las Colectivas', 'Centro de Evangelización Niño Jesús de Praga', 'Centro de Evangelización Nuestra Señora de la Consolata', 'Capilla Santa Rita', 'Centro de Culto Bella Vista', 'Centro de Culto Brandsen', 'Santuario Cristo de Quillacas', 'Capilla Nuestra Señora de Lourdes', 'Capilla Nuestra Señora de Lourdes', 'Capilla Nuestra Señora de Fátima', 'Centro Catequístico y de Culto Km. 48 – 49', 'Centro de Culto Escuela El Remanso', 'Centro de Culto Km. 45 Este', 'Capilla Nuestra Señora del Rosario', 'Capilla Nuestra Señora del Rosario de San Nicolás', 'Capilla Santa Teresa de Ávila', 'Capilla Nuestra Señora de Fátima', 'Capilla San Leonardo Murialdo', 'Capilla Sagrado Corazón de Jesús y Nuestra Señora del Pilar (Salesianos de Don Bosco)', 'Capilla San Isidro Labrador (Salesianos de Don Bosco)', 'Capilla San José Obrero (Salesianos de Don Bosco)', 'Capilla Jesús Resucitado');
