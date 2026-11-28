import { Breadcrumb } from "@/app/admin/components/breadcrumb";
import { perfilDelPanel } from "../perfil";
import { NotaForm } from "../nota-form";
import { crearNota } from "../actions";

export const dynamic = "force-dynamic";

export default async function NuevaNotaPage() {
  const perfil = await perfilDelPanel();
  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumb items={[{ label: "Noticias", href: "/admin/noticias" }, { label: "Nueva nota" }]} />
      <h1 className="text-xl font-semibold text-on-surface md:text-2xl">Nueva nota</h1>
      <p className="mt-0.5 text-sm text-on-surface-variant">
        Una noticia, una reflexión o una nota de liturgia para el diario.
      </p>
      <NotaForm rol={perfil.rol} departamentoAsignado={perfil.departamento_asignado} guardar={crearNota} />
    </div>
  );
}
