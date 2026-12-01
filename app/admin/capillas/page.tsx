import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { traerTodas } from "@/lib/paginar";
import { CapillasList } from "./capillas-list";
import { AvisoAccion } from "@/app/admin/components/aviso-accion";

export const dynamic = "force-dynamic";

export default async function CapillasPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { enviado, guardado } = await searchParams;
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  let query = supabase.from("lugares").select("*");
  if (perfil?.rol !== "super_admin" && perfil?.departamento_asignado) {
    query = query.eq("departamento", perfil.departamento_asignado);
  }
  query = query.order("nombre", { ascending: true });

  const [lugRes, horRes] = await Promise.all([
    query,
    // Por páginas: una sola consulta se corta en 1000 filas.
    traerTodas((desde, hasta) => supabase.from("horarios").select("*").order("id").range(desde, hasta)),
  ]);

  return (
    <div>
      {enviado && (
        <AvisoAccion tipo="enviado">
          {enviado === "alta"
            ? "Tu propuesta de nueva capilla quedó pendiente: la revisa un administrador de tu departamento."
            : enviado === "baja"
              ? "Tu pedido de baja quedó pendiente: la capilla se quita cuando un administrador lo aprueba."
              : "Tus cambios quedaron pendientes: se publican cuando un administrador de tu departamento los aprueba."}
        </AvisoAccion>
      )}
      {guardado && (
        <AvisoAccion tipo="guardado">
          {guardado === "alta" ? "Capilla creada." : "Cambios guardados. Ya se ven en el sitio."}
        </AvisoAccion>
      )}
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-on-surface md:text-2xl">
            Gestión de Capillas
          </h1>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Administrá las capillas, parroquias y santuarios registrados.
          </p>
        </div>
        <Link
          href="/admin/capillas/nuevo"
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container md:w-auto"
        >
          <Plus className="h-4 w-4" />
          Agregar
        </Link>
      </div>

      <CapillasList
        initialLugares={lugRes.data ?? []}
        initialHorarios={horRes.data ?? []}
        rol={perfil?.rol ?? "editor"}
      />
    </div>
  );
}
