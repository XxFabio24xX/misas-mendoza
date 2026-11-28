import "server-only";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export type PerfilPanel = {
  id: string;
  rol: "super_admin" | "admin_departamento" | "editor";
  departamento_asignado: string | null;
};

/** Perfil de la sesión para las páginas de /admin/noticias (proxy.ts ya exige sesión). */
export async function perfilDelPanel(): Promise<PerfilPanel> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("id, rol, departamento_asignado, activo")
    .eq("id", user.id)
    .maybeSingle();
  if (!perfil || !perfil.activo) redirect("/login");
  return perfil as PerfilPanel;
}
