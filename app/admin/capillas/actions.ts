"use server";

import { ejecutar, ErrorUsuario } from "@/lib/acciones";
import { camposCambiados, ETIQUETAS_CAMPOS_CAPILLA } from "@/lib/capilla-campos";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { HorarioData } from "@/app/components/horarios-grid";
import { requirePerfil, assertDepartamentoAccess, AuthError } from "@/lib/auth-server";

const ESTADOS_VERIFICACION_VALIDOS = ["sin_verificar", "en_revision", "verificada"];

/** Ground-truth department for a lugar — never trust a department string from the client. */
async function getLugarDepartamento(lugarId: string): Promise<string | null> {
  const { data } = await supabaseAdmin
    .from("lugares")
    .select("departamento")
    .eq("id", lugarId)
    .maybeSingle();
  return data?.departamento ?? null;
}

/**
 * Junta los campos del form de capilla en el mismo shape que espera
 * crear_lugar/actualizar_lugar. Los horarios solo viajan en las altas: en una
 * edición se manejan aparte, desde el editor de horarios.
 */
function buildDatosPropuestos(formData: FormData, lat: number | null, lng: number | null) {
  const horariosJson = formData.get("horarios_json") as string | null;
  return {
    ...datosDeCapilla(formData, lat, lng),
    horarios: horariosJson ? (JSON.parse(horariosJson) as HorarioData[]) : [],
  };
}

function datosDeCapilla(formData: FormData, lat: number | null, lng: number | null) {
  return {
    nombre: formData.get("nombre"),
    tipo: formData.get("tipo"),
    departamento: formData.get("departamento"),
    direccion: formData.get("direccion"),
    lat,
    lng,
    decanato: formData.get("decanato") || null,
    telefono: formData.get("telefono") || null,
    email: formData.get("email") || null,
    sitio_web: formData.get("sitio_web") || null,
    horario_secretaria: formData.get("horario_secretaria") || null,
    descripcion: formData.get("descripcion") || null,
    imagen_url: formData.get("imagen_url") || null,
    hay_confesiones: formData.get("hay_confesiones") === "on",
    activo: formData.get("activo") === "on",
    notas_horarios: formData.get("notas_horarios") || null,
    recibe_caritas: formData.get("recibe_caritas") === "on",
  };
}

/** Lee y valida un horario suelto del form del editor de horarios. */
function leerHorarioForm(formData: FormData) {
  const diaSemanaRaw = formData.get("dia_semana") as string | null;
  const diaMesRaw = formData.get("dia_mes") as string | null;
  const dia_semana = diaSemanaRaw ? parseInt(diaSemanaRaw) : null;
  const dia_mes = diaMesRaw ? parseInt(diaMesRaw) : null;
  const hora = ((formData.get("hora") as string | null) ?? "").trim();

  if ((dia_semana === null) === (dia_mes === null)) {
    throw new ErrorUsuario("Elegí un día de la semana o un día del mes.");
  }
  if (dia_semana !== null && !(dia_semana >= 0 && dia_semana <= 6)) {
    throw new ErrorUsuario("El día de la semana no es válido.");
  }
  if (dia_mes !== null && !(dia_mes >= 1 && dia_mes <= 31)) {
    throw new ErrorUsuario("El día del mes tiene que estar entre 1 y 31.");
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora.slice(0, 5))) {
    throw new ErrorUsuario("La hora no es válida.");
  }

  return {
    dia_semana,
    dia_mes,
    hora: hora.slice(0, 5),
    tipo_actividad: (formData.get("tipo_actividad") as string) || "Misa",
    temporada: (formData.get("temporada") as string) || "Todo el año",
    // Solo tiene sentido en las misas mensuales: esa fecha, solo esta misa.
    reemplaza_dia: dia_mes !== null && formData.get("reemplaza_dia") === "on",
    observacion: ((formData.get("observacion") as string | null) ?? "").trim() || null,
  };
}

/** Copia legible de un horario, para que quien aprueba vea qué se toca. */
async function fotoHorario(horarioId: string) {
  const { data } = await supabaseAdmin
    .from("horarios")
    .select("dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion")
    .eq("id", horarioId)
    .maybeSingle();
  return data;
}

/** Ground-truth parent lugar for a horario — never trust a lugarId string from the client. */
async function getHorarioLugarId(horarioId: string): Promise<string | null> {
  const { data } = await supabaseAdmin
    .from("horarios")
    .select("lugar_id")
    .eq("id", horarioId)
    .maybeSingle();
  return data?.lugar_id ?? null;
}

export async function crearCapilla(formData: FormData) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const departamento = formData.get("departamento") as string;
    assertDepartamentoAccess(perfil, departamento);

    const lat = parseFloat(formData.get("lat") as string) || null;
    const lng = parseFloat(formData.get("lng") as string) || null;

    if (perfil.rol === "editor") {
      const { error: solError } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "alta",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: null,
        motivo: "Solicitud de alta de nueva capilla",
        datos_propuestos: buildDatosPropuestos(formData, lat, lng),
      });
      if (solError) throw new Error(solError.message);

      revalidatePath("/admin/solicitudes");
      redirect("/admin/capillas?enviado=alta");
    }

    const { data, error } = await supabaseAdmin.rpc("crear_lugar", {
      p_nombre: formData.get("nombre"),
      p_tipo: formData.get("tipo"),
      p_departamento: formData.get("departamento"),
      p_direccion: formData.get("direccion"),
      p_lat: lat,
      p_lng: lng,
      p_decanato: formData.get("decanato") || null,
      p_telefono: formData.get("telefono") || null,
      p_email: formData.get("email") || null,
      p_sitio_web: formData.get("sitio_web") || null,
      p_horario_secretaria: formData.get("horario_secretaria") || null,
      p_descripcion: formData.get("descripcion") || null,
      p_imagen_url: formData.get("imagen_url") || null,
      p_hay_confesiones: formData.get("hay_confesiones") === "on",
      p_activo: formData.get("activo") === "on",
      p_notas_horarios: formData.get("notas_horarios") || null,
      p_recibe_caritas: formData.get("recibe_caritas") === "on",
      p_estado_verificacion: "sin_verificar",
    });

    if (error) throw new Error(error.message);

    const lugarId = (data as { id?: string })?.id;
    if (!lugarId) throw new ErrorUsuario("La RPC crear_lugar no devolvió un ID. Verificá que la migración 005 esté aplicada en Supabase.");
    if (lugarId) {
      const horariosJson = formData.get("horarios_json") as string;
      if (horariosJson) {
        const horarios: HorarioData[] = JSON.parse(horariosJson);
        if (horarios.length > 0) {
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
          const { error: horError } = await supabaseAdmin.from("horarios").insert(rows);
          if (horError) throw new Error(horError.message);
        }
      }
    }

    revalidatePath("/admin/capillas");
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/mapa");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
    redirect("/admin/capillas?guardado=alta");
  });
}

export async function actualizarCapilla(id: string, formData: FormData) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const departamentoActual = await getLugarDepartamento(id);
    if (!departamentoActual) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamentoActual);

    const departamentoNuevo = formData.get("departamento") as string;
    assertDepartamentoAccess(perfil, departamentoNuevo);

    const lat = parseFloat(formData.get("lat") as string) || null;
    const lng = parseFloat(formData.get("lng") as string) || null;

    // Todo lo que escribe un editor pasa por aprobación (AGENTS.md). Antes solo
    // iban a solicitud ciertos campos y el resto se escribía directo.
    if (perfil.rol === "editor") {
      const propuesto = datosDeCapilla(formData, lat, lng);
      const { data: actual } = await supabaseAdmin.from("lugares").select("*").eq("id", id).single();
      const cambios = camposCambiados(actual ?? {}, propuesto);
      if (cambios.length === 0) throw new ErrorUsuario("No hay cambios para enviar.");
      const motivo = ((formData.get("motivo_editor") as string | null) ?? "").trim().slice(0, 500);

      const { error: solError } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "edicion",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: id,
        campo_editado: cambios.map((c) => ETIQUETAS_CAMPOS_CAPILLA[c].toLowerCase()).join(", "),
        motivo: motivo || "Edición de datos de la capilla",
        // _cambios: al aprobar se aplican solo estos campos (lib/capilla-campos.ts).
        datos_propuestos: { ...propuesto, _cambios: cambios },
      });
      if (solError) throw new Error(solError.message);

      revalidatePath("/admin/solicitudes");
      redirect("/admin/capillas?enviado=edicion");
    }

    const { error } = await supabaseAdmin.rpc("actualizar_lugar", {
      p_id: id,
      p_nombre: formData.get("nombre"),
      p_tipo: formData.get("tipo"),
      p_departamento: formData.get("departamento"),
      p_direccion: formData.get("direccion"),
      p_lat: lat,
      p_lng: lng,
      p_decanato: formData.get("decanato") || null,
      p_telefono: formData.get("telefono") || null,
      p_email: formData.get("email") || null,
      p_sitio_web: formData.get("sitio_web") || null,
      p_horario_secretaria: formData.get("horario_secretaria") || null,
      p_descripcion: formData.get("descripcion") || null,
      p_imagen_url: formData.get("imagen_url") || null,
      p_hay_confesiones: formData.get("hay_confesiones") === "on",
      p_activo: formData.get("activo") === "on",
      p_notas_horarios: formData.get("notas_horarios") || null,
      p_recibe_caritas: formData.get("recibe_caritas") === "on",
      p_estado_verificacion: ESTADOS_VERIFICACION_VALIDOS.includes(
        formData.get("estado_verificacion") as string,
      )
        ? (formData.get("estado_verificacion") as string)
        : "sin_verificar",
    });

    if (error) throw new Error(error.message);

    // Los horarios no se tocan acá: se editan uno por uno en [id]/horarios.
    // Reemplazarlos desde este form borraba tipos de actividad y misas mensuales.

    revalidatePath("/admin/capillas");
    revalidatePath(`/admin/capillas/${id}/editar`);
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/");
    revalidatePath("/mapa");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
    redirect("/admin/capillas?guardado=edicion");
  });
}

export async function eliminarCapilla(id: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const departamento = await getLugarDepartamento(id);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);

    if (perfil.rol === "editor") {
      throw new AuthError(
        "Los editores no pueden eliminar capillas directo. Usá 'Solicitar baja' para pedir la eliminación con un motivo.",
      );
    }

    const { error } = await supabaseAdmin.from("lugares").delete().eq("id", id);
    if (error) throw new Error(error.message);

    revalidatePath("/admin/capillas");
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/mapa");
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}

export async function solicitarBajaCapilla(lugarId: string, motivo: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const departamento = await getLugarDepartamento(lugarId);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);

    const motivoLimpio = motivo.trim();
    if (!motivoLimpio) throw new ErrorUsuario("El motivo es obligatorio.");

    const { error } = await supabaseAdmin.from("solicitudes").insert({
      lugar_id: lugarId,
      motivo: motivoLimpio,
      solicitado_por: perfil.id,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/admin/capillas");
  });
}

export async function setTemporadaActual(
  id: string,
  temporada: "Invierno" | "Verano" | null,
) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    if (perfil.rol === "editor") {
      throw new AuthError("Solo un administrador puede forzar la temporada de una capilla.");
    }
    if (temporada !== null && temporada !== "Invierno" && temporada !== "Verano") {
      throw new ErrorUsuario("Temporada inválida.");
    }
    const departamento = await getLugarDepartamento(id);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);

    const { error } = await supabaseAdmin
      .from("lugares")
      .update({ temporada_actual: temporada })
      .eq("id", id);
    if (error) throw new Error(error.message);

    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
    revalidatePath("/admin/capillas");
  });
}

/**
 * Revisión rápida de una capilla oculta (/admin/capillas/revisar): guarda la
 * ubicación corregida y, si se pide, la activa. Solo admins: los editores
 * proponen cambios por solicitudes.
 */
export async function revisarCapillaOculta(id: string, lat: number, lng: number, activar: boolean) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    if (perfil.rol === "editor") throw new AuthError("Los editores proponen cambios desde Editar.");
    const departamento = await getLugarDepartamento(id);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      throw new ErrorUsuario("Ubicación inválida.");
    }

    const { data: actual } = await supabaseAdmin.from("lugares").select("descripcion").eq("id", id).single();
    const cambios: Record<string, unknown> = {
      lat,
      lng,
      // En la base viva lat/lng se recalculan desde coordenadas: hay que mandar las dos.
      coordenadas: `SRID=4326;POINT(${lng} ${lat})`,
    };
    if (activar) {
      cambios.activo = true;
      // Saca el aviso interno "Ubicación aproximada…" que dejó la carga (va al JSON-LD público).
      const desc = (actual?.descripcion as string | null)?.replace(/\s*Ubicación aproximada[^]*$/, "").trim();
      cambios.descripcion = desc || null;
    }
    const { error } = await supabaseAdmin.from("lugares").update(cambios).eq("id", id);
    if (error) throw new Error(error.message);

    revalidatePath("/admin/capillas");
    revalidatePath("/admin/capillas/revisar");
    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath("/mapa");
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}

export async function toggleCapillaActiva(id: string, activo: boolean) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    if (perfil.rol === "editor") {
      throw new AuthError("Los editores proponen ocultar o mostrar una capilla desde Editar.");
    }
    const departamento = await getLugarDepartamento(id);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);

    await supabaseAdmin.from("lugares").update({ activo }).eq("id", id);
    revalidatePath("/admin/capillas");
    revalidatePath("/");
    revalidatePath("/mapa");
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}

export async function agregarHorario(lugarId: string, formData: FormData) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const departamento = await getLugarDepartamento(lugarId);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);

    // Varios días de la semana a la vez (dia_semana="1,2,3,4,5") = una sola
    // propuesta para el editor; antes cada día era una solicitud aparte.
    const dias = ((formData.get("dia_semana") as string | null) ?? "").split(",").filter(Boolean);
    const filas = (dias.length > 1 ? dias : [null]).map((dia) => {
      const fd = new FormData();
      formData.forEach((v, k) => fd.set(k, v));
      if (dia !== null) fd.set("dia_semana", dia);
      return { lugar_id: lugarId, ...leerHorarioForm(fd) };
    });

    if (perfil.rol === "editor") {
      const { error } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "edicion",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: lugarId,
        campo_editado: "horarios",
        motivo: filas.length > 1 ? `Propuesta de ${filas.length} horarios nuevos` : "Propuesta de horario nuevo",
        datos_propuestos: filas.length > 1 ? { accion: "agregar", horarios: filas } : { accion: "agregar", horario: filas[0] },
      });
      if (error) throw new Error(error.message);

      revalidatePath(`/admin/capillas/${lugarId}/horarios`);
      revalidatePath("/admin/solicitudes");
      return { solicitud: true as const };
    }

    const { error } = await supabaseAdmin.from("horarios").insert(filas);
    if (error) throw new Error(error.message);

    revalidatePath(`/admin/capillas/${lugarId}/horarios`);
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}

export async function eliminarHorario(horarioId: string, lugarId: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const realLugarId = await getHorarioLugarId(horarioId);
    if (!realLugarId) throw new ErrorUsuario("El horario no existe.");
    const departamento = await getLugarDepartamento(realLugarId);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);

    if (perfil.rol === "editor") {
      const { error } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "edicion",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: lugarId,
        campo_editado: "horarios",
        motivo: "Solicitud de eliminación de horario",
        datos_propuestos: { accion: "eliminar", horario_id: horarioId, horario_previo: await fotoHorario(horarioId) },
      });
      if (error) throw new Error(error.message);

      revalidatePath(`/admin/capillas/${lugarId}/horarios`);
      revalidatePath("/admin/solicitudes");
      return { solicitud: true as const };
    }

    const { error } = await supabaseAdmin
      .from("horarios")
      .delete()
      .eq("id", horarioId);
    if (error) throw new Error(error.message);

    revalidatePath(`/admin/capillas/${lugarId}/horarios`);
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}

export async function editarHorario(
  horarioId: string,
  lugarId: string,
  formData: FormData,
) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const realLugarId = await getHorarioLugarId(horarioId);
    if (!realLugarId) throw new ErrorUsuario("El horario no existe.");
    const departamento = await getLugarDepartamento(realLugarId);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);

    const datos = leerHorarioForm(formData);

    if (perfil.rol === "editor") {
      const { error } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "edicion",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: lugarId,
        campo_editado: "horarios",
        motivo: "Solicitud de edición de horario",
        datos_propuestos: { accion: "editar", horario_id: horarioId, horario_previo: await fotoHorario(horarioId), datos },
      });
      if (error) throw new Error(error.message);

      revalidatePath(`/admin/capillas/${lugarId}/horarios`);
      revalidatePath("/admin/solicitudes");
      return { solicitud: true as const };
    }

    const { error } = await supabaseAdmin
      .from("horarios")
      .update(datos)
      .eq("id", horarioId);
    if (error) throw new Error(error.message);

    revalidatePath(`/admin/capillas/${lugarId}/horarios`);
    revalidatePath("/(public)/capilla/[slug]", "page");
    revalidatePath("/capillas");
    revalidatePath("/(public)/capillas/[departamento]", "page");
  });
}

// ── Misas especiales con fecha (Nochebuena, Navidad, Fin de año…) ──────────
// Tabla misas_especiales (migración 036). Se muestran en /navidad y en la ficha.

function leerMisaEspecialForm(formData: FormData) {
  const fecha = ((formData.get("fecha") as string | null) ?? "").trim();
  const hora = ((formData.get("hora") as string | null) ?? "").trim().slice(0, 5);
  const celebracion = ((formData.get("celebracion") as string | null) ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(Date.parse(`${fecha}T00:00:00Z`))) {
    throw new ErrorUsuario("Elegí la fecha de la misa.");
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) throw new ErrorUsuario("La hora no es válida.");
  if (celebracion.length < 2 || celebracion.length > 80) {
    throw new ErrorUsuario("Escribí qué se celebra (por ejemplo, Nochebuena).");
  }
  const observacion = ((formData.get("observacion") as string | null) ?? "").trim().slice(0, 300) || null;
  return {
    fecha,
    hora,
    celebracion,
    tipo_actividad: ((formData.get("tipo_actividad") as string | null) ?? "").trim() || "Misa",
    observacion,
  };
}

function revalidarMisasEspeciales(lugarId: string) {
  revalidatePath(`/admin/capillas/${lugarId}/horarios`);
  revalidatePath("/navidad");
  revalidatePath("/(public)/capilla/[slug]", "page");
}

export async function agregarMisaEspecial(lugarId: string, formData: FormData) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const departamento = await getLugarDepartamento(lugarId);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);
    const misa = { lugar_id: lugarId, ...leerMisaEspecialForm(formData) };

    if (perfil.rol === "editor") {
      const { error } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "edicion",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: lugarId,
        campo_editado: "misa_especial",
        motivo: `Propuesta de misa especial: ${misa.celebracion}`,
        datos_propuestos: { accion: "agregar", misa },
      });
      if (error) throw new Error(error.message);
      revalidatePath("/admin/solicitudes");
      return { solicitud: true as const };
    }

    const { error } = await supabaseAdmin.from("misas_especiales").insert(misa);
    if (error) throw new Error(error.message);
    revalidarMisasEspeciales(lugarId);
  });
}

export async function eliminarMisaEspecial(misaId: string) {
  return ejecutar(async () => {
    const perfil = await requirePerfil();
    const { data: misa } = await supabaseAdmin
      .from("misas_especiales")
      .select("lugar_id, fecha, hora, celebracion, tipo_actividad, observacion")
      .eq("id", misaId)
      .maybeSingle();
    if (!misa) throw new ErrorUsuario("Esa misa ya no existe.");
    const departamento = await getLugarDepartamento(misa.lugar_id);
    if (!departamento) throw new ErrorUsuario("La capilla no existe.");
    assertDepartamentoAccess(perfil, departamento);

    if (perfil.rol === "editor") {
      const { error } = await supabaseAdmin.from("solicitudes").insert({
        tipo: "edicion",
        estado: "pendiente",
        solicitado_por: perfil.id,
        lugar_id: misa.lugar_id,
        campo_editado: "misa_especial",
        motivo: `Pedido para quitar la misa de ${misa.celebracion}`,
        datos_propuestos: { accion: "eliminar", misa_id: misaId, misa_previa: misa },
      });
      if (error) throw new Error(error.message);
      revalidatePath("/admin/solicitudes");
      return { solicitud: true as const };
    }

    const { error } = await supabaseAdmin.from("misas_especiales").delete().eq("id", misaId);
    if (error) throw new Error(error.message);
    revalidarMisasEspeciales(misa.lugar_id);
  });
}
