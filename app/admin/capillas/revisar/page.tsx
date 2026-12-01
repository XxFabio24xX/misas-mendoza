import { redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { Breadcrumb } from "@/app/admin/components/breadcrumb";
import { RevisionOculta, type LugarOculto } from "./revision-oculta";

export const dynamic = "force-dynamic";

/**
 * Revisión rápida de capillas ocultas (activo = false), una por una: ubicación
 * en un mapa grande, datos y horarios, y botones para activar o pasar a la
 * siguiente. Primero las que ya tienen horarios (son las más rápidas de activar).
 */
export default async function RevisarOcultasPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: perfil } = await supabase.from("perfiles").select("rol, departamento_asignado").eq("id", user.id).maybeSingle();
  if (!perfil || perfil.rol === "editor") redirect("/admin/capillas");

  let query = supabase
    .from("lugares")
    .select("id, nombre, tipo, departamento, direccion, lat, lng, descripcion, telefono, horarios(dia_semana, dia_mes, hora, temporada, tipo_actividad)")
    .eq("activo", false);
  if (perfil.rol !== "super_admin" && perfil.departamento_asignado) query = query.eq("departamento", perfil.departamento_asignado);
  const { data } = await query;

  const ocultas = ((data ?? []) as unknown as LugarOculto[]).sort((a, b) => {
    const ha = a.horarios.length > 0 ? 0 : 1, hb = b.horarios.length > 0 ? 0 : 1;
    return ha - hb || a.departamento.localeCompare(b.departamento, "es") || a.nombre.localeCompare(b.nombre, "es");
  });

  const { id } = await searchParams;
  const i = Math.max(0, ocultas.findIndex((l) => l.id === id));
  const actual = ocultas[i];

  return (
    <div className="mx-auto max-w-5xl">
      <Breadcrumb items={[{ label: "Capillas", href: "/admin/capillas" }, { label: "Revisar ocultas" }]} />
      <h1 className="text-xl font-semibold text-on-surface md:text-2xl">Revisar capillas ocultas</h1>
      <p className="mt-0.5 text-sm text-on-surface-variant">
        No se ven en el sitio porque su ubicación es aproximada. Corregí el pin (arrastralo o tocá el mapa),
        revisá los horarios y activala.
      </p>

      {actual ? (
        <RevisionOculta
          key={actual.id}
          lugar={actual}
          posicion={i + 1}
          total={ocultas.length}
          conHorarios={ocultas.filter((l) => l.horarios.length > 0).length}
          anteriorId={ocultas[i - 1]?.id ?? null}
          siguienteId={ocultas[i + 1]?.id ?? ocultas[0]?.id ?? null}
        />
      ) : (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-xl bg-surface-container-low py-14 text-center">
          <CheckCircle2 className="h-10 w-10 text-primary" />
          <p className="font-medium text-on-surface">No quedan capillas ocultas.</p>
          <Link href="/admin/capillas" className="text-sm font-medium text-primary hover:underline">Volver a capillas</Link>
        </div>
      )}
    </div>
  );
}
