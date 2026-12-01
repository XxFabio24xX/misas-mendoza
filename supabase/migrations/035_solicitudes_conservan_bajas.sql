-- 035: las solicitudes de baja aprobadas quedan en el historial.
--
-- solicitudes.lugar_id apuntaba a lugares con ON DELETE CASCADE (heredado de
-- la tabla original solicitudes_baja, migración 008). Al aprobar la baja de
-- una capilla se borraba la capilla y, con ella, la solicitud: desaparecía de
-- "Mis solicitudes" del editor y del historial de la bandeja sin quedar como
-- "Aprobada".
--
-- Con ON DELETE SET NULL la solicitud sobrevive con lugar_id NULL. Antes de
-- borrar, la aprobación guarda nombre y departamento en datos_propuestos:
-- así se puede mostrar qué capilla era, y la policy de SELECT de
-- admin_departamento (migración 013) la sigue viendo por la rama
-- "lugar_id IS NULL → datos_propuestos ->> 'departamento'".
--
-- Idempotente: busca la FK actual por columna (el nombre real puede variar
-- en la base viva) y la reemplaza.

DO $$
DECLARE
  c text;
BEGIN
  FOR c IN
    SELECT con.conname
    FROM pg_constraint con
    JOIN pg_attribute a
      ON a.attrelid = con.conrelid AND a.attnum = ANY (con.conkey)
    WHERE con.conrelid = 'public.solicitudes'::regclass
      AND con.contype = 'f'
      AND con.confrelid = 'public.lugares'::regclass
      AND a.attname = 'lugar_id'
  LOOP
    EXECUTE format('ALTER TABLE public.solicitudes DROP CONSTRAINT %I', c);
  END LOOP;
END $$;

ALTER TABLE public.solicitudes
  ADD CONSTRAINT solicitudes_lugar_id_fkey
  FOREIGN KEY (lugar_id) REFERENCES public.lugares(id) ON DELETE SET NULL;
