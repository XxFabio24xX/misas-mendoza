import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { SolicitudesList, type Solicitud } from "./solicitudes-list";

export const dynamic = "force-dynamic";

export default async function SolicitudesPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("rol")
    .eq("id", user.id)
    .maybeSingle();

  if (perfil?.rol !== "super_admin" && perfil?.rol !== "admin_departamento") redirect("/admin");

  // RLS: super_admin lee todas, admin_departamento solo las de su depto.
  // perfiles!solicitado_por / !revisado_por: hay dos FKs de solicitudes hacia
  // perfiles — sin desambiguar, PostgREST no puede resolver el embed ("more
  // than one relationship was found") y la query falla entera.
  // lugares(*): los datos actuales, para mostrar antes → después en las ediciones.
  const columnas =
    "id, tipo, motivo, motivo_rechazo, campo_editado, estado, created_at, datos_propuestos, lugares(*), perfiles!solicitado_por(nombre_completo, email), revisor:perfiles!revisado_por(nombre_completo)";
  const [pendRes, resRes] = await Promise.all([
    supabase.from("solicitudes").select(columnas).eq("estado", "pendiente").order("created_at", { ascending: true }),
    // El historial puede crecer sin límite: alcanza con las últimas.
    supabase.from("solicitudes").select(columnas).neq("estado", "pendiente").order("created_at", { ascending: false }).limit(50),
  ]);
  const error = pendRes.error ?? resRes.error;
  const data = [...(pendRes.data ?? []), ...(resRes.data ?? [])];

  if (error) {
    console.error("ERROR AL CARGAR SOLICITUDES:", error);
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-on-surface md:text-2xl">
        Solicitudes
      </h1>
      <p className="mt-0.5 text-sm text-on-surface-variant">
        Cambios que propusieron los editores. Revisá el detalle y aprobalos o rechazalos; las más antiguas van primero.
      </p>

      {error ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-xl bg-error-container px-4 py-3 text-sm text-on-error-container"
        >
          No se pudieron cargar las solicitudes. Intentá de nuevo.
        </div>
      ) : (
        <SolicitudesList initialSolicitudes={(data ?? []) as unknown as Solicitud[]} />
      )}
    </div>
  );
}
