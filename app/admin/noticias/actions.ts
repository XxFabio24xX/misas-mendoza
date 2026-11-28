"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requirePerfil, assertDepartamentoAccess, assertAdmin, AuthError, type Perfil } from "@/lib/auth-server";
import {
  actualizarNotaEnBd,
  borrarNotaEnBd,
  getNotaDepartamento,
  insertarNota,
  revalidarNoticias,
  validarNota,
  type DatosNota,
} from "@/lib/noticias-server";

type Resultado = { error?: string; enviado?: boolean };

/** Notas de toda la arquidiócesis (sin departamento): solo super_admin. */
function assertAccesoNota(perfil: Perfil, departamento: string | null) {
  if (departamento === null) assertAdmin(perfil);
  else assertDepartamentoAccess(perfil, departamento);
}

function datosDelForm(formData: FormData): DatosNota {
  return validarNota(Object.fromEntries(formData.entries()));
}

async function solicitar(perfil: Perfil, tipo: "alta" | "edicion" | "baja", datos: Record<string, unknown>, motivo: string) {
  const { error } = await supabaseAdmin.from("solicitudes").insert({
    tipo,
    estado: "pendiente",
    solicitado_por: perfil.id,
    lugar_id: null,
    campo_editado: "articulo",
    motivo,
    datos_propuestos: datos,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/solicitudes");
  revalidatePath("/admin/mis-solicitudes");
}

function mensaje(e: unknown): string {
  if (e instanceof AuthError) return e.message;
  return e instanceof Error ? e.message : "Error inesperado.";
}

export async function crearNota(formData: FormData): Promise<Resultado> {
  try {
    const perfil = await requirePerfil();
    const datos = datosDelForm(formData);
    assertAccesoNota(perfil, datos.departamento);

    if (perfil.rol === "editor") {
      await solicitar(perfil, "alta", datos, `Propuesta de nota: "${datos.titulo}"`);
      return { enviado: true };
    }

    await insertarNota(datos, perfil.id);
    revalidarNoticias();
    return {};
  } catch (e) {
    return { error: mensaje(e) };
  }
}

export async function actualizarNota(id: string, formData: FormData): Promise<Resultado> {
  try {
    const perfil = await requirePerfil();
    // Departamento de la BD, nunca el del form, para chequear el recurso existente.
    const actual = await getNotaDepartamento(id);
    if (!actual.existe) throw new Error("La nota no existe.");
    assertAccesoNota(perfil, actual.departamento);

    const datos = datosDelForm(formData);
    assertAccesoNota(perfil, datos.departamento);

    if (perfil.rol === "editor") {
      await solicitar(perfil, "edicion", { ...datos, articulo_id: id }, `Edición de la nota "${datos.titulo}"`);
      return { enviado: true };
    }

    await actualizarNotaEnBd(id, datos);
    revalidarNoticias();
    return {};
  } catch (e) {
    return { error: mensaje(e) };
  }
}

export async function eliminarNota(id: string): Promise<Resultado> {
  try {
    const perfil = await requirePerfil();
    const actual = await getNotaDepartamento(id);
    if (!actual.existe) throw new Error("La nota no existe.");
    assertAccesoNota(perfil, actual.departamento);

    if (perfil.rol === "editor") {
      const { data } = await supabaseAdmin.from("articulos").select("titulo").eq("id", id).maybeSingle();
      await solicitar(
        perfil,
        "baja",
        { articulo_id: id, departamento: actual.departamento, titulo: data?.titulo ?? "" },
        `Baja de la nota "${data?.titulo ?? ""}"`,
      );
      return { enviado: true };
    }

    await borrarNotaEnBd(id);
    revalidarNoticias();
    return {};
  } catch (e) {
    return { error: mensaje(e) };
  }
}
