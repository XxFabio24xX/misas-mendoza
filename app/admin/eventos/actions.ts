"use server";

import { ejecutar, ErrorUsuario } from "@/lib/acciones";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePerfil, assertDepartamentoAccess } from "@/lib/auth-server";
import { mendozaAIso } from "@/lib/fecha-mendoza";

/** Ground-truth department for an evento — never trust a department string from the client. */
async function getEventoDepartamento(eventoId: string): Promise<string | null> {
  const { data } = await supabaseAdmin
    .from("eventos")
    .select("departamento")
    .eq("id", eventoId)
    .maybeSingle();
  return data?.departamento ?? null;
}


/**
 * Lee y valida los campos del form de evento. Las fechas llegan como hora de
 * Mendoza sin zona ("2026-12-08T19:00:00") y se guardan como instante UTC: el
 * servidor corre en UTC y `new Date(texto)` las corría 3 horas.
 */
function leerEvento(formData: FormData) {
  const titulo = ((formData.get("titulo") as string | null) ?? "").trim();
  if (!titulo) throw new ErrorUsuario("El título es obligatorio.");

  const fecha_inicio = mendozaAIso((formData.get("fecha_inicio") as string | null) ?? "");
  if (!fecha_inicio) throw new ErrorUsuario("La fecha de inicio no es válida.");
  const finTexto = ((formData.get("fecha_fin") as string | null) ?? "").trim();
  const fecha_fin = finTexto ? mendozaAIso(finTexto) : null;
  if (finTexto && !fecha_fin) throw new ErrorUsuario("La fecha de fin no es válida.");
  if (fecha_fin && fecha_fin < fecha_inicio) {
    throw new ErrorUsuario("La fecha de fin no puede ser anterior a la de inicio.");
  }

  return {
    titulo,
    tipo: formData.get("tipo") as string,
    departamento: formData.get("departamento") as string,
    lugar_id: (formData.get("lugar_id") as string) || null,
    ubicacion: ((formData.get("ubicacion") as string | null) ?? "").trim(), // NOT NULL DEFAULT ''
    descripcion: (formData.get("descripcion") as string) || "",
    fecha_inicio,
    fecha_fin,
    activo: formData.get("activo") === "on",
  };
}

export async function crearEvento(formData: FormData) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const evento = leerEvento(formData);
    assertDepartamentoAccess(perfil, evento.departamento);

    if (perfil.rol === "editor") {
      const { error } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "alta",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: null,
        campo_editado: "evento",
        motivo: "Solicitud de nuevo evento",
        datos_propuestos: evento,
      });
      if (error) throw new Error(error.message);

      revalidatePath("/admin/solicitudes");
      revalidatePath("/admin/eventos");
      redirect("/admin/eventos?enviado=alta_evento");
    }

    const { error } = await supabaseAdmin.from("eventos").insert(evento);

    if (error) throw new Error(error.message);

    revalidatePath("/admin/eventos");
    revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
    redirect("/admin/eventos?guardado=alta");
  });
}

export async function actualizarEvento(id: string, formData: FormData) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const departamentoActual = await getEventoDepartamento(id);
    if (!departamentoActual) throw new ErrorUsuario("El evento no existe.");
    assertDepartamentoAccess(perfil, departamentoActual);

    const evento = leerEvento(formData);
    assertDepartamentoAccess(perfil, evento.departamento);

    if (perfil.rol === "editor") {
      const { error } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "edicion",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: null,
        campo_editado: "evento",
        motivo: "Solicitud de edición de evento",
        datos_propuestos: { evento_id: id, ...evento },
      });
      if (error) throw new Error(error.message);

      revalidatePath("/admin/solicitudes");
      revalidatePath("/admin/eventos");
      redirect("/admin/eventos?enviado=edicion_evento");
    }

    const { error } = await supabaseAdmin
      .from("eventos")
      .update(evento)
      .eq("id", id);

    if (error) throw new Error(error.message);

    revalidatePath("/admin/eventos");
    revalidatePath(`/admin/eventos/${id}/editar`);
    revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
    redirect("/admin/eventos?guardado=edicion");
  });
}

export async function eliminarEvento(id: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const departamento = await getEventoDepartamento(id);
    if (!departamento) throw new ErrorUsuario("El evento no existe.");
    assertDepartamentoAccess(perfil, departamento);

    if (perfil.rol === "editor") {
      const { error } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "baja",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: null,
        campo_editado: "evento",
        motivo: "Solicitud de baja de evento",
        datos_propuestos: { evento_id: id, departamento },
      });
      if (error) throw new Error(error.message);

      revalidatePath("/admin/solicitudes");
      revalidatePath("/admin/eventos");
      return { solicitud: true as const };
    }

    const { error } = await supabaseAdmin.from("eventos").delete().eq("id", id);

    if (error) throw new Error(error.message);

    revalidatePath("/admin/eventos");
    revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
  });
}
