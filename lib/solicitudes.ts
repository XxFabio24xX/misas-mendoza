/**
 * Cómo nombrar una solicitud y qué recurso toca. Sin "use client" a propósito:
 * lo usan tanto la bandeja (cliente) como el dashboard (Server Component).
 */

export type SolicitudBase = {
  tipo: "alta" | "baja" | "edicion";
  campo_editado: string | null;
  datos_propuestos: unknown;
  lugares: { nombre: string } | null;
};

export type Recurso = "capilla" | "horarios" | "evento" | "articulo" | "misa_especial";

export function recursoDe(s: Pick<SolicitudBase, "campo_editado">): Recurso {
  if (s.campo_editado === "horarios" || s.campo_editado === "evento" || s.campo_editado === "articulo" || s.campo_editado === "misa_especial") {
    return s.campo_editado;
  }
  return "capilla";
}

function datosDe(s: Pick<SolicitudBase, "datos_propuestos">): Record<string, unknown> {
  return s.datos_propuestos && typeof s.datos_propuestos === "object"
    ? (s.datos_propuestos as Record<string, unknown>)
    : {};
}

export function nombreSolicitud(s: SolicitudBase): string {
  const datos = datosDe(s);
  const recurso = recursoDe(s);
  if (recurso === "articulo" || recurso === "evento") {
    const tipo = recurso === "articulo" ? "Nota" : "Actividad";
    return typeof datos.titulo === "string" && datos.titulo ? `${tipo}: ${datos.titulo}` : tipo;
  }
  if (s.lugares && recurso === "misa_especial") return `Misa especial en ${s.lugares.nombre}`;
  if (s.lugares) return recurso === "horarios" ? `Horarios de ${s.lugares.nombre}` : s.lugares.nombre;
  if (s.tipo === "alta") return typeof datos.nombre === "string" ? `Nueva capilla: ${datos.nombre}` : "Nueva capilla";
  // Baja aprobada: la capilla ya no existe, el nombre quedó guardado al aprobar.
  if (typeof datos.nombre === "string") return `${datos.nombre} (eliminada)`;
  return "Capilla que ya no existe";
}
