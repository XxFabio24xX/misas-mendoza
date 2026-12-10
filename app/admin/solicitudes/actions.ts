"use server";

import { ejecutar, ErrorUsuario } from "@/lib/acciones";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { revalidatePath } from "next/cache";
import { requirePerfil, AuthError, type Perfil } from "@/lib/auth-server";
import type { HorarioData } from "@/app/components/horarios-grid";
import {
  actualizarNotaEnBd,
  borrarNotaEnBd,
  insertarNota,
  revalidarNoticias,
  validarNota,
} from "@/lib/noticias-server";
import { mendozaAIso } from "@/lib/fecha-mendoza";
import { aplicarCambios } from "@/lib/capilla-campos";

/**
 * Fechas de un evento propuesto. Las solicitudes nuevas ya traen el instante
 * UTC; las viejas traen la hora de Mendoza sin zona. mendozaAIso resuelve las dos.
 */
function fechasEvento(datos: Record<string, unknown>) {
  const fecha_inicio = mendozaAIso(String(datos.fecha_inicio ?? ""));
  if (!fecha_inicio) throw new ErrorUsuario("La fecha de inicio del evento no es válida.");
  const fecha_fin = datos.fecha_fin ? mendozaAIso(String(datos.fecha_fin)) : null;
  return { fecha_inicio, fecha_fin };
}

async function marcarAprobada(solicitudId: string, revisor: string) {
  await supabaseAdmin
    .from("solicitudes")
    .update({ estado: "aprobada", revisado_por: revisor })
    .eq("id", solicitudId);
  revalidatePath("/admin/solicitudes");
}

/**
 * Super admin puede gestionar cualquier solicitud; admin_departamento solo
 * las de su propio departamento. Las de tipo "alta" todavía no tienen
 * lugar_id (la capilla no existe hasta que se aprueban), así que el
 * departamento sale de datos_propuestos en ese caso.
 */
async function assertPuedeGestionarSolicitud(perfil: Perfil, solicitudId: string) {
  if (perfil.rol === "super_admin") return;

  if (perfil.rol !== "admin_departamento") {
    throw new AuthError("No tenés permisos para gestionar solicitudes.");
  }

  const { data: solicitud } = await supabaseAdmin
    .from("solicitudes")
    .select("lugar_id, datos_propuestos, lugares(departamento)")
    .eq("id", solicitudId)
    .maybeSingle();

  if (!solicitud) throw new ErrorUsuario("La solicitud no existe.");

  const departamento =
    (solicitud.lugares as { departamento?: string } | null)?.departamento ??
    (solicitud.datos_propuestos as { departamento?: string } | null)?.departamento;

  if (perfil.departamento_asignado !== departamento) {
    throw new AuthError("Esta solicitud no pertenece a tu departamento.");
  }
}

/**
 * Aprueba la solicitud eliminando la capilla. La solicitud queda en el
 * historial con lugar_id NULL y el nombre en datos_propuestos (migración 035).
 */
export async function aprobarSolicitudBaja(solicitudId: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    await assertPuedeGestionarSolicitud(perfil, solicitudId);

    const { data: solicitud } = await supabaseAdmin
      .from("solicitudes")
      .select("lugar_id, campo_editado, datos_propuestos, estado")
      .eq("id", solicitudId)
      .maybeSingle();

    if (!solicitud) throw new ErrorUsuario("La solicitud no existe.");
    if (solicitud.estado !== "pendiente") {
      throw new ErrorUsuario("La solicitud ya fue resuelta.");
    }

    if (solicitud.campo_editado === "articulo") {
      const datos = solicitud.datos_propuestos as Record<string, unknown>;
      await borrarNotaEnBd(datos.articulo_id as string);
      await marcarAprobada(solicitudId, perfil.id);
      revalidarNoticias();
      return;
    }

    if (solicitud.campo_editado === "evento") {
      const datos = solicitud.datos_propuestos as Record<string, unknown>;
      const { error } = await supabaseAdmin
        .from("eventos")
        .delete()
        .eq("id", datos.evento_id as string);
      if (error) throw new Error(error.message);

      // A diferencia de la baja de capilla, acá no hay FK con CASCADE que
      // borre la solicitud sola — hay que marcarla aprobada a mano.
      await supabaseAdmin
        .from("solicitudes")
        .update({ estado: "aprobada", revisado_por: perfil.id })
        .eq("id", solicitudId);

      revalidatePath("/admin/solicitudes");
      revalidatePath("/admin/eventos");
      revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
      return;
    }

    const { data: lugar } = await supabaseAdmin
      .from("lugares")
      .select("nombre, departamento")
      .eq("id", solicitud.lugar_id)
      .maybeSingle();

    const { error } = await supabaseAdmin
      .from("lugares")
      .delete()
      .eq("id", solicitud.lugar_id);
    if (error) throw new Error(error.message);

    // Con la FK en ON DELETE SET NULL (migración 035) la solicitud sobrevive
    // con lugar_id NULL: se marca aprobada y guarda qué capilla era (el
    // departamento también lo usa la RLS de admin_departamento). Sin la 035
    // la solicitud ya se borró en cascada y este update no hace nada.
    await supabaseAdmin
      .from("solicitudes")
      .update({
        estado: "aprobada",
        revisado_por: perfil.id,
        datos_propuestos: lugar ? { nombre: lugar.nombre, departamento: lugar.departamento } : null,
      })
      .eq("id", solicitudId);

    revalidatePath("/admin/solicitudes");
    revalidatePath("/admin/mis-solicitudes");
    revalidatePath("/admin/capillas");
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/mapa");
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}

export async function rechazarSolicitudBaja(solicitudId: string, motivo?: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    await assertPuedeGestionarSolicitud(perfil, solicitudId);

    const { data, error } = await supabaseAdmin
      .from("solicitudes")
      .update({
        estado: "rechazada",
        revisado_por: perfil.id,
        motivo_rechazo: (motivo ?? "").trim().slice(0, 1000) || null,
      })
      .eq("id", solicitudId)
      .eq("estado", "pendiente")
      .select("id");
    if (error) throw new Error(error.message);
    if (!data?.length) throw new ErrorUsuario("La solicitud ya fue resuelta.");

    revalidatePath("/admin/solicitudes");
    revalidatePath("/admin/mis-solicitudes");
    revalidatePath("/admin");
  });
}

/** Aprueba una solicitud de alta: crea la capilla con los datos propuestos. */
export async function aprobarSolicitudAlta(solicitudId: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    await assertPuedeGestionarSolicitud(perfil, solicitudId);

    const { data: solicitud } = await supabaseAdmin
      .from("solicitudes")
      .select("campo_editado, datos_propuestos, estado")
      .eq("id", solicitudId)
      .maybeSingle();

    if (!solicitud) throw new ErrorUsuario("La solicitud no existe.");
    if (solicitud.estado !== "pendiente") {
      throw new ErrorUsuario("La solicitud ya fue resuelta.");
    }

    const datos = solicitud.datos_propuestos as Record<string, unknown>;

    if (solicitud.campo_editado === "articulo") {
      const { data: s } = await supabaseAdmin
        .from("solicitudes")
        .select("solicitado_por")
        .eq("id", solicitudId)
        .maybeSingle();
      await insertarNota(validarNota(datos), (s?.solicitado_por as string | null) ?? null);
      await marcarAprobada(solicitudId, perfil.id);
      revalidarNoticias();
      return;
    }

    if (solicitud.campo_editado === "evento") {
      const { error } = await supabaseAdmin.from("eventos").insert({
        titulo: datos.titulo,
        tipo: datos.tipo,
        departamento: datos.departamento,
        lugar_id: datos.lugar_id ?? null,
        ubicacion: (datos.ubicacion as string | null) ?? "",
        descripcion: datos.descripcion,
        ...fechasEvento(datos),
        activo: datos.activo ?? true,
      });
      if (error) throw new Error(error.message);

      await supabaseAdmin
        .from("solicitudes")
        .update({ estado: "aprobada", revisado_por: perfil.id })
        .eq("id", solicitudId);

      revalidatePath("/admin/solicitudes");
      revalidatePath("/admin/eventos");
      revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
      return;
    }

    const { data: lugar, error } = await supabaseAdmin.rpc("crear_lugar", {
      p_nombre: datos.nombre,
      p_tipo: datos.tipo,
      p_departamento: datos.departamento,
      p_direccion: datos.direccion,
      p_lat: datos.lat,
      p_lng: datos.lng,
      p_decanato: datos.decanato ?? null,
      p_telefono: datos.telefono ?? null,
      p_email: datos.email ?? null,
      p_sitio_web: datos.sitio_web ?? null,
      p_horario_secretaria: datos.horario_secretaria ?? null,
      p_descripcion: datos.descripcion ?? null,
      p_imagen_url: datos.imagen_url ?? null,
      p_hay_confesiones: datos.hay_confesiones ?? false,
      p_activo: datos.activo ?? true,
      p_notas_horarios: datos.notas_horarios ?? null,
      p_recibe_caritas: datos.recibe_caritas ?? false,
    });
    if (error) throw new Error(error.message);

    const lugarId = (lugar as { id?: string } | null)?.id;
    const horarios = (datos.horarios as HorarioData[] | undefined) ?? [];
    if (lugarId && horarios.length > 0) {
      const rows = horarios.map((h) => ({
        lugar_id: lugarId,
        dia_semana: h.tipo === "semanal" ? h.dia_semana : null,
        dia_mes: h.tipo === "mensual" ? h.dia_mes : null,
        hora: h.hora,
        temporada: h.temporada,
        tipo_actividad: "Misa",
        reemplaza_dia: h.tipo === "mensual" ? (h.reemplaza_dia ?? false) : false,
        observacion: h.observacion ?? null,
      }));
      await supabaseAdmin.from("horarios").insert(rows);
    }

    await supabaseAdmin
      .from("solicitudes")
      .update({ estado: "aprobada", revisado_por: perfil.id })
      .eq("id", solicitudId);

    revalidatePath("/admin/solicitudes");
    revalidatePath("/admin/capillas");
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/mapa");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}

/**
 * Aplica una solicitud de horario suelto (propuesta desde el editor avanzado
 * de horarios, no desde el form completo de capilla). `datos_propuestos` trae
 * `accion` ("agregar" | "eliminar" | "editar") en vez de los campos de lugar.
 */
async function aplicarSolicitudHorario(datos: Record<string, unknown>) {
  const accion = datos.accion as string;

  if (accion === "agregar") {
    // Una propuesta puede traer varios días de una vez (datos.horarios) o uno solo (datos.horario).
    const filas = Array.isArray(datos.horarios) ? datos.horarios : [datos.horario];
    const { error } = await supabaseAdmin.from("horarios").insert(filas as Record<string, unknown>[]);
    if (error) throw new Error(error.message);
    return;
  }

  // Si el horario ya no existe (lo borró o cambió otra persona), el delete/update
  // no afecta ninguna fila y no da error: hay que avisarlo en vez de dar la
  // solicitud por aprobada sin haber hecho nada.
  const yaNoExiste = new ErrorUsuario(
    "Ese horario ya no existe: alguien lo cambió después de la propuesta. Rechazala y pedí que la vuelvan a enviar.",
  );

  if (accion === "eliminar") {
    const { data, error } = await supabaseAdmin
      .from("horarios")
      .delete()
      .eq("id", datos.horario_id as string)
      .select("id");
    if (error) throw new Error(error.message);
    if (!data?.length) throw yaNoExiste;
    return;
  }

  if (accion === "editar") {
    const { data, error } = await supabaseAdmin
      .from("horarios")
      .update(datos.datos as Record<string, unknown>)
      .eq("id", datos.horario_id as string)
      .select("id");
    if (error) throw new Error(error.message);
    if (!data?.length) throw yaNoExiste;
    return;
  }

  throw new ErrorUsuario(`Acción de horario desconocida: ${accion}`);
}

/** Aprueba una solicitud de edición: aplica los datos propuestos a la capilla existente. */
export async function aprobarSolicitudEdicion(solicitudId: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    await assertPuedeGestionarSolicitud(perfil, solicitudId);

    const { data: solicitud } = await supabaseAdmin
      .from("solicitudes")
      .select("lugar_id, campo_editado, datos_propuestos, estado")
      .eq("id", solicitudId)
      .maybeSingle();

    if (!solicitud) throw new ErrorUsuario("La solicitud no existe.");
    if (solicitud.estado !== "pendiente") {
      throw new ErrorUsuario("La solicitud ya fue resuelta.");
    }

    const datos = solicitud.datos_propuestos as Record<string, unknown>;

    if (solicitud.campo_editado === "articulo") {
      await actualizarNotaEnBd(datos.articulo_id as string, validarNota(datos));
      await marcarAprobada(solicitudId, perfil.id);
      revalidarNoticias();
      return;
    }

    if (solicitud.campo_editado === "horarios") {
      await aplicarSolicitudHorario(datos);
    } else if (solicitud.campo_editado === "misa_especial") {
      // Misa con fecha puntual (Navidad…), migración 036.
      if (datos.accion === "agregar") {
        const { error } = await supabaseAdmin.from("misas_especiales").insert(datos.misa as Record<string, unknown>);
        if (error) throw new Error(error.message);
      } else if (datos.accion === "eliminar") {
        const { data, error } = await supabaseAdmin
          .from("misas_especiales")
          .delete()
          .eq("id", datos.misa_id as string)
          .select("id");
        if (error) throw new Error(error.message);
        if (!data?.length) throw new ErrorUsuario("Esa misa ya no existe: alguien la quitó antes. Rechazá la solicitud.");
      } else {
        throw new ErrorUsuario("Acción de misa especial desconocida.");
      }
      revalidatePath("/navidad");
    } else if (solicitud.campo_editado === "evento") {
      const { error } = await supabaseAdmin
        .from("eventos")
        .update({
          titulo: datos.titulo,
          tipo: datos.tipo,
          departamento: datos.departamento,
          lugar_id: datos.lugar_id ?? null,
          ubicacion: (datos.ubicacion as string | null) ?? "",
          descripcion: datos.descripcion,
          ...fechasEvento(datos),
          activo: datos.activo ?? true,
        })
        .eq("id", datos.evento_id as string);
      if (error) throw new Error(error.message);
    } else {
      const { data: actual } = await supabaseAdmin
        .from("lugares")
        .select("*")
        .eq("id", solicitud.lugar_id)
        .maybeSingle();
      if (!actual) throw new ErrorUsuario("La capilla ya no existe.");
      // Solo los campos que cambió el editor, sobre los datos de hoy.
      const final = aplicarCambios(actual, datos);
      const { error } = await supabaseAdmin.rpc("actualizar_lugar", {
        p_id: solicitud.lugar_id,
        p_nombre: final.nombre,
        p_tipo: final.tipo,
        p_departamento: final.departamento,
        p_direccion: final.direccion,
        p_lat: final.lat,
        p_lng: final.lng,
        p_decanato: final.decanato ?? null,
        p_telefono: final.telefono ?? null,
        p_email: final.email ?? null,
        p_sitio_web: final.sitio_web ?? null,
        p_horario_secretaria: final.horario_secretaria ?? null,
        p_descripcion: final.descripcion ?? null,
        p_imagen_url: final.imagen_url ?? null,
        p_hay_confesiones: final.hay_confesiones ?? false,
        p_activo: final.activo ?? true,
        p_notas_horarios: final.notas_horarios ?? null,
        p_recibe_caritas: final.recibe_caritas ?? false,
        // Sin esto la RPC vuelve a 'sin_verificar' (es su valor por defecto) y
        // aprobar cualquier edición borraba la verificación de la capilla.
        p_estado_verificacion: final.estado_verificacion ?? "sin_verificar",
      });
      if (error) throw new Error(error.message);
      // Los horarios no se tocan: una edición de capilla trae solo sus datos. Los
      // horarios se proponen uno por uno (campo_editado === "horarios").
    }

    await supabaseAdmin
      .from("solicitudes")
      .update({ estado: "aprobada", revisado_por: perfil.id })
      .eq("id", solicitudId);

    revalidatePath("/admin/solicitudes");
    revalidatePath("/admin/capillas");
    if (solicitud.lugar_id) {
      revalidatePath(`/admin/capillas/${solicitud.lugar_id}/horarios`);
    }
    if (solicitud.campo_editado === "evento") {
      revalidatePath("/admin/eventos");
      revalidatePath("/noticias"); // la Agenda vive en la portada de Noticias
    }
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/");
    revalidatePath("/mapa");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}
