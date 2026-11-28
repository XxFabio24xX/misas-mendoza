"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requirePerfil, assertAdmin, AuthError } from "@/lib/auth-server";
import { COLORES_LITURGICOS } from "@/lib/tiempo-liturgico";

const VALORES = ["auto", ...COLORES_LITURGICOS];

export async function guardarColorLiturgico(valor: string) {
  let perfilId: string;
  try {
    const perfil = await requirePerfil();
    assertAdmin(perfil);
    perfilId = perfil.id;
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : "No autorizado." };
  }

  if (!VALORES.includes(valor)) {
    return { error: "Color no válido." };
  }

  const { error } = await supabaseAdmin.from("ajustes_sitio").upsert({
    id: true,
    color_liturgico: valor,
    actualizado_por: perfilId,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error("ERROR AL GUARDAR COLOR LITÚRGICO:", error);
    return { error: "No se pudo guardar el color. Intentá de nuevo." };
  }

  // El color vive en el root layout: invalida todas las páginas, incluidas
  // las ISR (/capilla/[slug], /capillas…) y las estáticas.
  revalidatePath("/", "layout");
  return { success: true };
}
