// Tipos y etiquetas de la sección Noticias (tabla `articulos`, migración 029).

export const SECCIONES = ["noticia", "reflexion", "liturgia"] as const;
export type Seccion = (typeof SECCIONES)[number];

export const SECCION_LABEL: Record<Seccion, string> = {
  noticia: "Noticias",
  reflexion: "Reflexiones",
  liturgia: "Liturgia",
};

/** Singular, para la etiqueta de cada nota. */
export const SECCION_ETIQUETA: Record<Seccion, string> = {
  noticia: "Noticia",
  reflexion: "Reflexión",
  liturgia: "Liturgia",
};

export function esSeccion(valor: unknown): valor is Seccion {
  return typeof valor === "string" && (SECCIONES as readonly string[]).includes(valor);
}

export type Articulo = {
  id: string;
  slug: string;
  titulo: string;
  bajada: string;
  cuerpo: string;
  seccion: Seccion;
  imagen_url: string | null;
  autor: string | null;
  fuente_url: string | null;
  departamento: string | null;
  destacado: boolean;
  publicado: boolean;
  publicado_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Columnas para listados (sin el cuerpo, que puede ser largo). */
export const COLUMNAS_LISTADO =
  "id, slug, titulo, bajada, seccion, imagen_url, autor, departamento, destacado, publicado_at";

export type ArticuloListado = Pick<
  Articulo,
  "id" | "slug" | "titulo" | "bajada" | "seccion" | "imagen_url" | "autor" | "departamento" | "destacado" | "publicado_at"
>;

/** "15 de noviembre de 2026" (fecha de publicación; no depende de la hora actual). */
export function fechaPublicacion(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Argentina/Mendoza",
  });
}
