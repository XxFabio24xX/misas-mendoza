import "server-only";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "./supabase-admin";
import { imagenPropia } from "./imagenes";
import { DEPARTAMENTOS } from "./departamentos";
import { esSeccion, type Seccion } from "./noticias";
import { ErrorUsuario } from "./acciones";

/** Campos editables de una nota, ya validados. */
export type DatosNota = {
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
};

function texto(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/**
 * Valida y normaliza los datos de una nota, vengan del form o de
 * solicitudes.datos_propuestos. Lanza Error con un mensaje para mostrar.
 */
export function validarNota(datos: Record<string, unknown>): DatosNota {
  const titulo = texto(datos.titulo, 200);
  if (!titulo) throw new ErrorUsuario("El título es obligatorio.");
  if (!esSeccion(datos.seccion)) throw new ErrorUsuario("Sección no válida.");

  const fuente = texto(datos.fuente_url, 500);
  if (fuente && !/^https?:\/\//i.test(fuente)) {
    throw new ErrorUsuario("El link a la fuente tiene que empezar con http:// o https://.");
  }

  const imagen = texto(datos.imagen_url, 500);
  if (imagen && !imagenPropia(imagen)) throw new ErrorUsuario("La imagen tiene que subirse desde el formulario.");

  const departamento = texto(datos.departamento, 60) || null;
  if (departamento && !DEPARTAMENTOS.includes(departamento)) {
    throw new ErrorUsuario("Departamento no válido.");
  }

  const bool = (v: unknown) => v === true || v === "on" || v === "true";

  return {
    titulo,
    bajada: texto(datos.bajada, 400),
    cuerpo: texto(datos.cuerpo, 50_000),
    seccion: datos.seccion,
    imagen_url: imagen || null,
    autor: texto(datos.autor, 120) || null,
    fuente_url: fuente || null,
    departamento,
    destacado: bool(datos.destacado),
    publicado: bool(datos.publicado),
  };
}

/** publicado_at se fija la primera vez que la nota se publica y no cambia después. */
export function publicadoAt(publicado: boolean, actual: string | null): string | null {
  if (!publicado) return actual;
  return actual ?? new Date().toISOString();
}

export async function insertarNota(datos: DatosNota, creadoPor: string | null) {
  const { data, error } = await supabaseAdmin
    .from("articulos")
    .insert({ ...datos, publicado_at: publicadoAt(datos.publicado, null), creado_por: creadoPor })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function actualizarNotaEnBd(id: string, datos: DatosNota) {
  const { data: actual } = await supabaseAdmin
    .from("articulos")
    .select("publicado_at")
    .eq("id", id)
    .maybeSingle();
  if (!actual) throw new ErrorUsuario("La nota no existe.");
  const { error } = await supabaseAdmin
    .from("articulos")
    .update({
      ...datos,
      publicado_at: publicadoAt(datos.publicado, actual.publicado_at as string | null),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function borrarNotaEnBd(id: string) {
  const { error } = await supabaseAdmin.from("articulos").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/** Departamento real de una nota existente (null = toda la arquidiócesis). */
export async function getNotaDepartamento(id: string): Promise<{ existe: boolean; departamento: string | null }> {
  const { data } = await supabaseAdmin.from("articulos").select("departamento").eq("id", id).maybeSingle();
  return { existe: !!data, departamento: (data?.departamento as string | null) ?? null };
}

/** Todas las vistas donde aparece una nota. */
export function revalidarNoticias() {
  revalidatePath("/admin/noticias");
  revalidatePath("/admin");
  revalidatePath("/noticias");
  revalidatePath("/(public)/noticias/[slug]", "page");
  revalidatePath("/sitemap.xml");
}
