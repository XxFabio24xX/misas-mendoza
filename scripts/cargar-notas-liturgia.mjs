// Carga las notas de contenido/notas-liturgia.md en la tabla `articulos` como
// BORRADORES (publicado = false), para revisarlas y publicarlas desde el panel.
// Si ya existe una nota con el mismo slug, no la toca.
//
// Uso (requiere la migración 029 aplicada):
//   node --env-file=.env.local scripts/cargar-notas-liturgia.mjs

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

const fuente = readFileSync(new URL("../contenido/notas-liturgia.md", import.meta.url), "utf8")
  .replace(/\r\n?/g, "\n")
  .replace(/<!--[\s\S]*?-->/g, "");

const notas = fuente
  .split(/^=== /m)
  .slice(1)
  .map((bloque) => {
    const [slug, ...resto] = bloque.split("\n");
    const titulo = resto.find((l) => l.startsWith("# "))?.slice(2).trim();
    const bajada = resto.find((l) => l.startsWith("> "))?.slice(2).trim() ?? "";
    const desde = resto.findIndex((l) => l.startsWith("> ")) + 1;
    const cuerpo = resto.slice(desde).join("\n").trim();
    if (!titulo) throw new Error(`La nota ${slug} no tiene título.`);
    return { slug: slug.trim(), titulo, bajada, cuerpo };
  });

for (const n of notas) {
  const { data: existe } = await supabase.from("articulos").select("id").eq("slug", n.slug).maybeSingle();
  if (existe) {
    console.log(`= ${n.slug} (ya existe, no se toca)`);
    continue;
  }
  const { error } = await supabase.from("articulos").insert({
    ...n,
    seccion: "liturgia",
    autor: "Misas Mendoza",
    publicado: false,
  });
  if (error) {
    console.error(`✗ ${n.slug}: ${error.message}`);
    process.exitCode = 1;
  } else {
    console.log(`+ ${n.slug} (borrador)`);
  }
}
