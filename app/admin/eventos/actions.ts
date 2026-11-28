"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePerfil, assertDepartamentoAccess } from "@/lib/auth-server";

/** Ground-truth department for an evento — never trust a department string from the client. */
async function getEventoDepartamento(eventoId: string): Promise<string | null> {
  const { data } = await supabaseAdmin
    .from("eventos")
    .select("departamento")
    .eq("id", eventoId)
    .maybeSingle();
  return data?.departamento ?? null;
}

export async function crearEvento(formData: FormData) {
  const perfil = await requirePerfil();
  const titulo = formData.get("titulo") as string;
  const tipo = formData.get("tipo") as string;
  const departamento = formData.get("departamento") as string;
  assertDepartamentoAccess(perfil, departamento);
  const lugar_id = (formData.get("lugar_id") as string) || null;
  const ubicacion = formData.get("ubicacion") as string;
  const fecha_inicio = formData.get("fecha_inicio") as string;
  const fecha_fin = formData.get("fecha_fin") as string;
  const descripcion = (formData.get("descripcion") as string) || "";
  const activo = formData.get("activo") === "on";

  if (perfil.rol === "editor") {
    const { error } = await supabaseAdmin.from("solicitudes").insert({
      tipo: "alta",
      estado: "pendiente",
      solicitado_por: perfil.id,
      lugar_id: null,
      campo_editado: "evento",
      motivo: "Solicitud de nuevo evento",
      datos_propuestos: {
        titulo,
        tipo,
        departamento,
        lugar_id,
        ubicacion,
        descripcion,
        fecha_inicio,
        fecha_fin: fecha_fin || null,
        activo,
      },
    });
    if (error) throw new Error(error.message);

    revalidatePath("/admin/solicitudes");
    revalidatePath("/admin/eventos");
    redirect("/admin/eventos?enviado=alta_evento");
  }

  const { error } = await supabaseAdmin.from("eventos").insert({
    titulo,
    tipo,
    departamento,
    lugar_id,
    ubicacion,
    fecha_inicio: new Date(fecha_inicio).toISOString(),
    fecha_fin: fecha_fin ? new Date(fecha_fin).toISOString() : null,
    descripcion,
    activo,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/admin/eventos");
  revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
  redirect("/admin/eventos");
}

export async function actualizarEvento(id: string, formData: FormData) {
  const perfil = await requirePerfil();
  const departamentoActual = await getEventoDepartamento(id);
  if (!departamentoActual) throw new Error("El evento no existe.");
  assertDepartamentoAccess(perfil, departamentoActual);

  const titulo = formData.get("titulo") as string;
  const tipo = formData.get("tipo") as string;
  const departamento = formData.get("departamento") as string;
  assertDepartamentoAccess(perfil, departamento);
  const lugar_id = (formData.get("lugar_id") as string) || null;
  const ubicacion = formData.get("ubicacion") as string;
  const fecha_inicio = formData.get("fecha_inicio") as string;
  const fecha_fin = formData.get("fecha_fin") as string;
  const descripcion = (formData.get("descripcion") as string) || "";
  const activo = formData.get("activo") === "on";

  if (perfil.rol === "editor") {
    const { error } = await supabaseAdmin.from("solicitudes").insert({
      tipo: "edicion",
      estado: "pendiente",
      solicitado_por: perfil.id,
      lugar_id: null,
      campo_editado: "evento",
      motivo: "Solicitud de edición de evento",
      datos_propuestos: {
        evento_id: id,
        titulo,
        tipo,
        departamento,
        lugar_id,
        ubicacion,
        descripcion,
        fecha_inicio,
        fecha_fin: fecha_fin || null,
        activo,
      },
    });
    if (error) throw new Error(error.message);

    revalidatePath("/admin/solicitudes");
    revalidatePath("/admin/eventos");
    redirect("/admin/eventos?enviado=edicion_evento");
  }

  const { error } = await supabaseAdmin
    .from("eventos")
    .update({
      titulo,
      tipo,
      departamento,
      lugar_id,
      ubicacion,
      fecha_inicio: new Date(fecha_inicio).toISOString(),
      fecha_fin: fecha_fin ? new Date(fecha_fin).toISOString() : null,
      descripcion,
      activo,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/eventos");
  revalidatePath(`/admin/eventos/${id}/editar`);
  revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
  redirect("/admin/eventos");
}

export async function eliminarEvento(id: string) {
  const perfil = await requirePerfil();
  const departamento = await getEventoDepartamento(id);
  if (!departamento) throw new Error("El evento no existe.");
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
    return;
  }

  const { error } = await supabaseAdmin.from("eventos").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/eventos");
  revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
}
