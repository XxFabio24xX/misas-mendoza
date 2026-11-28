import { notFound, redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Articulo } from "@/lib/noticias";
import { Breadcrumb } from "@/app/admin/components/breadcrumb";
import { perfilDelPanel } from "../../perfil";
import { NotaForm } from "../../nota-form";
import { actualizarNota } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditarNotaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const perfil = await perfilDelPanel();

  // Service role para poder abrir borradores; el alcance se chequea acá y de
  // nuevo en la Server Action al guardar.
  const { data } = await supabaseAdmin.from("articulos").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const nota = data as Articulo;
  const puede =
    perfil.rol === "super_admin" ||
    (nota.departamento !== null && nota.departamento === perfil.departamento_asignado);
  if (!puede) redirect("/admin/noticias");

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumb items={[{ label: "Noticias", href: "/admin/noticias" }, { label: "Editar nota" }]} />
      <h1 className="text-xl font-semibold text-on-surface md:text-2xl">Editar nota</h1>
      <NotaForm
        nota={nota}
        rol={perfil.rol}
        departamentoAsignado={perfil.departamento_asignado}
        guardar={actualizarNota.bind(null, id)}
      />
    </div>
  );
}
