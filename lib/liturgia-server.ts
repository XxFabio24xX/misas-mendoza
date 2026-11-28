import "server-only";
import { cache } from "react";
import { supabasePublic } from "./supabase-public";
import { COLORES_LITURGICOS, type ColorLiturgico } from "./tiempo-liturgico";

/**
 * Color litúrgico forzado desde /admin/liturgia, o null si está en
 * "Automático". Ante cualquier error (tabla inexistente, Supabase caído)
 * devuelve null: el sitio sigue con el color del calendario.
 */
export const getColorForzado = cache(async (): Promise<ColorLiturgico | null> => {
  try {
    const { data, error } = await supabasePublic
      .from("ajustes_sitio")
      .select("color_liturgico")
      .eq("id", true)
      .maybeSingle();
    if (error || !data) return null;
    const valor = data.color_liturgico as string;
    return (COLORES_LITURGICOS as readonly string[]).includes(valor)
      ? (valor as ColorLiturgico)
      : null;
  } catch {
    return null;
  }
});
