import Link from "next/link";
import { Plus } from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { perfilDelPanel } from "./perfil";
import { NoticiasList, type NotaPanel } from "./noticias-list";

export const dynamic = "force-dynamic";

export default async function NoticiasAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ enviado?: string }>;
}) {
  const perfil = await perfilDelPanel();
  const { enviado } = await searchParams;

  // Con service role para ver también los borradores (la RLS pública solo
  // deja leer lo publicado). El alcance por departamento se aplica acá.
  let query = supabaseAdmin
    .from("articulos")
    .select("id, slug, titulo, seccion, departamento, publicado, destacado, publicado_at, updated_at")
    .order("updated_at", { ascending: false });
  if (perfil.rol !== "super_admin") {
    query = query.eq("departamento", perfil.departamento_asignado ?? "");
  }
  const { data } = await query;

  return (
    <div>
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-on-surface md:text-2xl">Noticias</h1>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Noticias, reflexiones y notas de liturgia del diario.
          </p>
        </div>
        <Link
          href="/admin/noticias/nueva"
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container md:w-auto"
        >
          <Plus className="h-4 w-4" />
          Nueva nota
        </Link>
      </div>

      {enviado && (
        <p role="status" className="mt-6 rounded-xl bg-secondary-container px-5 py-4 text-sm text-on-secondary-container">
          Listo: tu propuesta quedó pendiente de aprobación. Podés seguirla en «Mis solicitudes».
        </p>
      )}

      <NoticiasList notas={(data ?? []) as NotaPanel[]} />
    </div>
  );
}
