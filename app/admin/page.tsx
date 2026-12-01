import Link from "next/link";
import { redirect } from "next/navigation";
import { Church, Calendar, Inbox, Users, Clock, EyeOff, MessageSquare, CheckCircle2, ChevronRight, XCircle } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { nombreSolicitud } from "@/lib/solicitudes";

export const dynamic = "force-dynamic";

/**
 * Ids de capillas con al menos un horario, a partir de un conteo por capilla
 * (lugares + horarios(count)). Antes se traían todas las filas de horarios y la
 * consulta se cortaba en 1000, marcando capillas como "sin horarios" por error.
 */
function conHorarios(filas: { id: string; horarios: { count: number }[] }[] | null): Set<string> {
  return new Set((filas ?? []).filter((l) => (l.horarios[0]?.count ?? 0) > 0).map((l) => l.id));
}

type Lugar = {
  id: string;
  nombre: string;
  departamento: string;
  slug: string;
  activo: boolean;
};

type Estado = "pendiente" | "aprobada" | "rechazada";

type Solicitud = {
  id: string;
  tipo: "alta" | "baja" | "edicion";
  campo_editado: string | null;
  datos_propuestos: unknown;
  motivo: string;
  estado: Estado;
  created_at: string;
  lugares: { nombre: string; slug: string } | null;
};

function tiempoRelativo(fecha: string): string {
  const diff = Date.now() - new Date(fecha).getTime();
  const horas = Math.floor(diff / 3_600_000);
  if (horas < 1) return "hace un momento";
  if (horas < 24) return `hace ${horas}h`;
  const dias = Math.floor(horas / 24);
  if (dias === 1) return "ayer";
  return `hace ${dias} días`;
}

function estadoLabel(estado: Estado): string {
  if (estado === "aprobada") return "Aprobada";
  if (estado === "rechazada") return "Rechazada";
  return "Pendiente";
}

function estadoBadgeClass(estado: Estado): string {
  if (estado === "aprobada") return "bg-primary/10 text-primary";
  if (estado === "rechazada") return "bg-error-container text-on-error-container";
  return "bg-surface-container text-on-surface-variant";
}

function StatCard({
  icon: Icon,
  label,
  sublabel,
  count,
  error,
}: {
  icon: typeof Church;
  label: string;
  sublabel: string;
  count: number;
  error?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl bg-surface-container-high p-4 md:p-5 ${
        error ? "ring-1 ring-error/30" : ""
      }`}
    >
      <div className="mb-3 flex items-start justify-between">
        <span
          className={`text-xs font-semibold uppercase tracking-wider ${
            error ? "text-error" : "text-on-surface-variant"
          }`}
        >
          {label}
        </span>
        <Icon className="h-4 w-4 text-on-surface-variant/50" />
      </div>
      <p className={`text-3xl font-bold md:text-4xl ${error ? "text-error" : "text-on-surface"}`}>
        {count}
      </p>
      <p className="mt-1 text-sm text-on-surface-variant">{sublabel}</p>
    </div>
  );
}

export default async function AdminDashboard() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const isSuperAdmin = perfil?.rol === "super_admin";
  const isAdminDepartamento = perfil?.rol === "admin_departamento";
  const departamento = perfil?.departamento_asignado ?? "";

  let lugares: Lugar[] = [];
  let lugarIdsConHorarios = new Set<string>();
  let totalEventos = 0;
  let totalVoluntarios = 0;
  let totalSolicitudes = 0;
  let solicitudes: Solicitud[] = [];

  // Actividades que todavía no terminaron (las de hoy cuentan aunque ya hayan empezado).
  const ahora = new Date();
  const ahoraIso = ahora.toISOString();
  const hoyIso = new Date(ahora.getTime() - 24 * 3_600_000).toISOString();

  if (isSuperAdmin) {
    const [lugaresRes, horariosRes, eventosRes, voluntariosRes, totalSolicitudesRes, solicitudesRes] =
      await Promise.all([
        supabase
          .from("lugares")
          .select("id, nombre, departamento, slug, activo")
          .eq("activo", true)
          .order("nombre"),
        supabase.from("lugares").select("id, horarios(count)").eq("activo", true),
        supabase
          .from("eventos")
          .select("*", { count: "exact", head: true })
          .eq("activo", true)
          .or(`fecha_fin.gte.${ahoraIso},and(fecha_fin.is.null,fecha_inicio.gte.${hoyIso})`),
        supabase
          .from("perfiles")
          .select("*", { count: "exact", head: true })
          .eq("activo", true),
        supabase
          .from("solicitudes")
          .select("*", { count: "exact", head: true })
          .eq("estado", "pendiente"),
        supabase
          .from("solicitudes")
          .select("id, tipo, campo_editado, datos_propuestos, motivo, estado, created_at, lugares(nombre, slug)")
          .eq("estado", "pendiente")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

    lugares = (lugaresRes.data ?? []) as Lugar[];
    lugarIdsConHorarios = conHorarios(horariosRes.data);
    totalEventos = eventosRes.count ?? 0;
    totalVoluntarios = voluntariosRes.count ?? 0;
    totalSolicitudes = totalSolicitudesRes.count ?? 0;
    solicitudes = (solicitudesRes.data ?? []) as unknown as Solicitud[];
  } else if (isAdminDepartamento) {
    // RLS ya restringe "solicitudes" a las del departamento de este perfil.
    const [lugaresRes, horariosRes, eventosRes, totalSolicitudesRes, solicitudesRes] =
      await Promise.all([
        supabase
          .from("lugares")
          .select("id, nombre, departamento, slug, activo")
          .eq("activo", true)
          .eq("departamento", departamento)
          .order("nombre"),
        supabase.from("lugares").select("id, horarios(count)").eq("activo", true),
        supabase
          .from("eventos")
          .select("*", { count: "exact", head: true })
          .eq("activo", true)
          .or(`fecha_fin.gte.${ahoraIso},and(fecha_fin.is.null,fecha_inicio.gte.${hoyIso})`)
          .eq("departamento", departamento),
        supabase
          .from("solicitudes")
          .select("*", { count: "exact", head: true })
          .eq("estado", "pendiente"),
        supabase
          .from("solicitudes")
          .select("id, tipo, campo_editado, datos_propuestos, motivo, estado, created_at, lugares(nombre, slug)")
          .eq("estado", "pendiente")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

    lugares = (lugaresRes.data ?? []) as Lugar[];
    lugarIdsConHorarios = conHorarios(horariosRes.data);
    totalEventos = eventosRes.count ?? 0;
    totalSolicitudes = totalSolicitudesRes.count ?? 0;
    solicitudes = (solicitudesRes.data ?? []) as unknown as Solicitud[];
  } else {
    // editor: stats de su departamento + estado de sus propias solicitudes.
    const [lugaresRes, horariosRes, eventosRes, misSolicitudesRes] = await Promise.all([
      supabase
        .from("lugares")
        .select("id, nombre, departamento, slug, activo")
        .eq("activo", true)
        .eq("departamento", departamento)
        .order("nombre"),
      supabase.from("lugares").select("id, horarios(count)").eq("activo", true),
      supabase
        .from("eventos")
        .select("*", { count: "exact", head: true })
        .eq("activo", true)
          .or(`fecha_fin.gte.${ahoraIso},and(fecha_fin.is.null,fecha_inicio.gte.${hoyIso})`)
        .eq("departamento", departamento),
      supabase
        .from("solicitudes")
        .select("id, tipo, campo_editado, datos_propuestos, motivo, estado, created_at, lugares(nombre, slug)")
        .eq("solicitado_por", user.id)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    lugares = (lugaresRes.data ?? []) as Lugar[];
    lugarIdsConHorarios = conHorarios(horariosRes.data);
    totalEventos = eventosRes.count ?? 0;
    solicitudes = (misSolicitudesRes.data ?? []) as unknown as Solicitud[];
  }

  const capillasSinHorarios = lugares.filter((l) => !lugarIdsConHorarios.has(l.id));

  // "Para hacer": lo que espera una acción de quien entra al panel.
  let mensajesNuevos = 0;
  let ocultas = 0;
  let misPendientes = 0;
  let misRechazadas = 0;
  if (isSuperAdmin || isAdminDepartamento) {
    let qMensajes = supabase.from("mensajes").select("*", { count: "exact", head: true }).eq("estado", "nuevo");
    let qOcultas = supabase.from("lugares").select("*", { count: "exact", head: true }).eq("activo", false);
    if (isAdminDepartamento) {
      qMensajes = qMensajes.eq("departamento", departamento);
      qOcultas = qOcultas.eq("departamento", departamento);
    }
    const [m, o] = await Promise.all([qMensajes, qOcultas]);
    mensajesNuevos = m.count ?? 0;
    ocultas = o.count ?? 0;
  } else {
    const [p, r] = await Promise.all([
      supabase.from("solicitudes").select("*", { count: "exact", head: true }).eq("solicitado_por", user.id).eq("estado", "pendiente"),
      supabase.from("solicitudes").select("*", { count: "exact", head: true }).eq("solicitado_por", user.id).eq("estado", "rechazada"),
    ]);
    misPendientes = p.count ?? 0;
    misRechazadas = r.count ?? 0;
  }

  const tareas: { href: string; icon: typeof Inbox; texto: string; urgente?: boolean }[] =
    isSuperAdmin || isAdminDepartamento
      ? [
          totalSolicitudes > 0 && {
            href: "/admin/solicitudes",
            icon: Inbox,
            texto: `${totalSolicitudes} ${totalSolicitudes === 1 ? "solicitud espera" : "solicitudes esperan"} tu aprobación`,
            urgente: true,
          },
          mensajesNuevos > 0 && {
            href: "/admin/mensajes",
            icon: MessageSquare,
            texto: `${mensajesNuevos} ${mensajesNuevos === 1 ? "mensaje nuevo" : "mensajes nuevos"} del sitio`,
            urgente: true,
          },
          ocultas > 0 && {
            href: "/admin/capillas/revisar",
            icon: EyeOff,
            texto: `${ocultas} ${ocultas === 1 ? "capilla oculta" : "capillas ocultas"} para revisar y publicar`,
          },
          capillasSinHorarios.length > 0 && {
            href: "#sin-horarios",
            icon: Clock,
            texto: `${capillasSinHorarios.length} ${capillasSinHorarios.length === 1 ? "capilla visible no tiene" : "capillas visibles no tienen"} horarios`,
          },
        ].filter((t) => t !== false)
      : [
          misRechazadas > 0 && {
            href: "/admin/mis-solicitudes",
            icon: XCircle,
            texto: `${misRechazadas} ${misRechazadas === 1 ? "propuesta tuya fue rechazada" : "propuestas tuyas fueron rechazadas"}: mirá el motivo`,
            urgente: true,
          },
          misPendientes > 0 && {
            href: "/admin/mis-solicitudes",
            icon: Clock,
            texto: `${misPendientes} ${misPendientes === 1 ? "propuesta espera" : "propuestas esperan"} aprobación`,
          },
          capillasSinHorarios.length > 0 && {
            href: "#sin-horarios",
            icon: Clock,
            texto: `${capillasSinHorarios.length} ${capillasSinHorarios.length === 1 ? "capilla de tu zona no tiene" : "capillas de tu zona no tienen"} horarios`,
          },
        ].filter((t) => t !== false);

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-on-surface md:text-3xl">
            Hola, {perfil?.nombre_completo ?? "Voluntario"}
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Resumen de la actividad en Misas Mendoza.
          </p>
        </div>
        <Link
          href="/admin/capillas/nuevo"
          className="shrink-0 rounded-lg border border-outline-variant px-4 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container"
        >
          + Agregar capilla
        </Link>
      </div>

      <section aria-labelledby="para-hacer" className="mt-6">
        <h2 id="para-hacer" className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
          Para hacer
        </h2>
        {tareas.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
            <CheckCircle2 className="h-4 w-4" /> Todo al día. No hay nada pendiente.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 md:grid-cols-2">
            {tareas.map((t) => (
              <li key={t.texto}>
                <Link
                  href={t.href}
                  className={`flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    t.urgente
                      ? "bg-primary text-on-primary hover:bg-primary/90"
                      : "bg-surface-container-high text-on-surface hover:bg-surface-container-highest"
                  }`}
                >
                  <t.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{t.texto}</span>
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div
        className={`mt-8 grid grid-cols-1 gap-3 md:gap-4 ${
          isSuperAdmin ? "md:grid-cols-4" : isAdminDepartamento ? "md:grid-cols-3" : "md:grid-cols-2"
        }`}
      >
        {isSuperAdmin ? (
          <>
            <StatCard icon={Church} label="Activas" sublabel="Capillas" count={lugares.length} />
            <StatCard icon={Calendar} label="Próximas" sublabel="Actividades" count={totalEventos} />
            <StatCard
              icon={Inbox}
              label="Pendientes"
              sublabel="Solicitudes"
              count={totalSolicitudes}
              error={totalSolicitudes > 0}
            />
            <StatCard icon={Users} label="Registrados" sublabel="Voluntarios" count={totalVoluntarios} />
          </>
        ) : isAdminDepartamento ? (
          <>
            <StatCard
              icon={Church}
              label={`En ${departamento || "tu zona"}`}
              sublabel="Capillas"
              count={lugares.length}
            />
            <StatCard icon={Calendar} label="Próximas" sublabel="Actividades" count={totalEventos} />
            <StatCard
              icon={Inbox}
              label="Pendientes"
              sublabel="Solicitudes"
              count={totalSolicitudes}
              error={totalSolicitudes > 0}
            />
          </>
        ) : (
          <>
            <StatCard
              icon={Church}
              label={`En ${departamento || "tu zona"}`}
              sublabel="Capillas"
              count={lugares.length}
            />
            <StatCard icon={Calendar} label="Próximas" sublabel="Actividades" count={totalEventos} />
          </>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div id="sin-horarios" className="scroll-mt-24 rounded-2xl bg-surface-container-high p-6">
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-on-surface-variant" />
            <h2 className="text-base font-semibold text-on-surface">Capillas sin horarios</h2>
          </div>

          {capillasSinHorarios.length === 0 ? (
            <p className="py-2 text-sm text-on-surface-variant">
              Todas las capillas tienen horarios cargados.
            </p>
          ) : (
            <div className="divide-y divide-outline-variant/20">
              {capillasSinHorarios.map((lugar) => (
                <div key={lugar.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-on-surface">{lugar.nombre}</p>
                    <p className="text-xs text-on-surface-variant">Sin horarios cargados</p>
                  </div>
                  <Link
                    href={`/admin/capillas/${lugar.id}/horarios`}
                    className="ml-auto shrink-0 text-sm text-primary hover:underline"
                  >
                    Cargar →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {isSuperAdmin || isAdminDepartamento ? (
          <div className="rounded-2xl bg-surface-container-high p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Inbox className="h-4 w-4 text-on-surface-variant" />
                <h2 className="text-base font-semibold text-on-surface">Solicitudes pendientes</h2>
              </div>
              <Link href="/admin/solicitudes" className="text-xs text-primary hover:underline">
                Ver todas
              </Link>
            </div>

            {solicitudes.length === 0 ? (
              <p className="py-2 text-sm text-on-surface-variant">
                No hay solicitudes pendientes.
              </p>
            ) : (
              <div className="divide-y divide-outline-variant/20">
                {solicitudes.map((solicitud) => (
                  <Link
                    key={solicitud.id}
                    href="/admin/solicitudes"
                    className="-mx-2 flex items-start gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-surface-container"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-on-surface">{nombreSolicitud(solicitud)}</p>
                      <p className="truncate text-xs text-on-surface-variant">{solicitud.motivo}</p>
                    </div>
                    <span className="ml-auto shrink-0 rounded-full bg-surface-container px-2 py-0.5 text-xs text-on-surface-variant">
                      {tiempoRelativo(solicitud.created_at)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface-container-high p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Inbox className="h-4 w-4 text-on-surface-variant" />
                <h2 className="text-base font-semibold text-on-surface">Mis solicitudes</h2>
              </div>
              <Link href="/admin/mis-solicitudes" className="text-xs text-primary hover:underline">
                Ver todas
              </Link>
            </div>

            {solicitudes.length === 0 ? (
              <p className="py-2 text-sm text-on-surface-variant">
                Todavía no enviaste solicitudes.
              </p>
            ) : (
              <div className="divide-y divide-outline-variant/20">
                {solicitudes.map((solicitud) => (
                  <div key={solicitud.id} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-on-surface">{nombreSolicitud(solicitud)}</p>
                      <p className="truncate text-xs text-on-surface-variant">{solicitud.motivo}</p>
                    </div>
                    <span
                      className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-xs ${estadoBadgeClass(solicitud.estado)}`}
                    >
                      {estadoLabel(solicitud.estado)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
