/**
 * Campos editables de una capilla y cómo detectar cuáles cambió una propuesta.
 * Lo usan la acción que arma la solicitud del editor, la aprobación (que aplica
 * solo esos campos) y el drawer de la bandeja (que muestra antes → después).
 */

/** Campo → etiqueta legible. "ubicacion" agrupa lat y lng. */
export const ETIQUETAS_CAMPOS_CAPILLA: Record<string, string> = {
  nombre: "Nombre",
  tipo: "Tipo",
  departamento: "Departamento",
  direccion: "Dirección",
  ubicacion: "Ubicación en el mapa",
  decanato: "Decanato",
  telefono: "Teléfono",
  email: "Email",
  sitio_web: "Sitio web",
  horario_secretaria: "Horario de secretaría",
  descripcion: "Descripción",
  imagen_url: "Imagen",
  hay_confesiones: "Confesiones",
  activo: "Visible en el sitio",
  notas_horarios: "Notas de horarios",
  recibe_caritas: "Recibe Cáritas",
};

const norm = (v: unknown) => (v === "" || v === undefined || v === null ? "" : String(v));

/** Diferencia de coordenadas que se considera "la misma" (el round-trip por geography mueve decimales). */
const TOLERANCIA_COORD = 1e-6;

function distintaUbicacion(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  return (
    Math.abs(Number(a.lat) - Number(b.lat)) > TOLERANCIA_COORD ||
    Math.abs(Number(a.lng) - Number(b.lng)) > TOLERANCIA_COORD
  );
}

/** Claves (de ETIQUETAS_CAMPOS_CAPILLA) que difieren entre la capilla y la propuesta. */
export function camposCambiados(actual: Record<string, unknown>, propuesto: Record<string, unknown>): string[] {
  return Object.keys(ETIQUETAS_CAMPOS_CAPILLA).filter((campo) => {
    if (campo === "ubicacion") return "lat" in propuesto && distintaUbicacion(actual, propuesto);
    return campo in propuesto && norm(actual[campo]) !== norm(propuesto[campo]);
  });
}

/**
 * Datos finales al aprobar: los actuales de la capilla, con solo los campos que
 * la propuesta cambió. Así no se pisan cambios que otro hizo después de que el
 * editor envió la propuesta. Sin `_cambios` (solicitudes viejas) se aplica todo.
 */
export function aplicarCambios(
  actual: Record<string, unknown>,
  propuesto: Record<string, unknown>,
): Record<string, unknown> {
  const cambios = Array.isArray(propuesto._cambios) ? (propuesto._cambios as string[]) : null;
  if (!cambios) return { ...actual, ...propuesto };
  const final = { ...actual };
  for (const campo of cambios) {
    if (campo === "ubicacion") {
      final.lat = propuesto.lat;
      final.lng = propuesto.lng;
    } else if (campo in ETIQUETAS_CAMPOS_CAPILLA) {
      final[campo] = propuesto[campo];
    }
  }
  return final;
}

/**
 * La descripción tal como se publica en la ficha: sin el aviso interno
 * "Ubicación aproximada…" que dejó la carga de capillas ocultas (migración 030),
 * que algunas conservan si se activaron desde Editar en vez de Revisar ocultas.
 * Devuelve null si no queda texto.
 */
export function descripcionPublica(descripcion: string | null | undefined): string | null {
  const limpia = (descripcion ?? "").replace(/\s*Ubicación aproximada[^]*$/, "").trim();
  return limpia || null;
}
