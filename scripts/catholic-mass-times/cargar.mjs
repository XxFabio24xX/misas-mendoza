// Paso 3: carga en la base los horarios de la categoría "completar" de analisis.json:
// lugares nuestros que NO tienen horarios y para los que la app trae horarios
// semanales legibles y confirmados hace poco. Nunca pisa horarios existentes.
//
//   node --env-file=.env.local scripts/catholic-mass-times/cargar.mjs [--meses 12] [--sql ruta.sql] [--aplicar]
//
// Sin --aplicar solo muestra qué haría y escribe el SQL equivalente (para dejarlo
// como migración). Con --aplicar escribe vía REST con service role.
// Cada lugar completado queda con una nota interna (notas_horarios) que dice de
// dónde salió el dato y cuándo lo confirmó la app; estado_verificacion no cambia.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const arg = (nombre, def) => { const i = process.argv.indexOf(`--${nombre}`); return i > 0 ? process.argv[i + 1] : def; };
const AQUI = dirname(fileURLToPath(import.meta.url));
const MESES = Number(arg("meses", 12));
const APLICAR = process.argv.includes("--aplicar");
const SQL = arg("sql", `${AQUI}/datos/carga.sql`);
const HOY = new Date().toISOString().slice(0, 10);

const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** "17 de noviembre de 2025" → Date */
function fechaConfirmacion(txt) {
  const m = (txt || "").toLowerCase().match(/(\d{1,2}) de (\w+) de (\d{4})/);
  if (!m) return null;
  const mes = MESES_ES.indexOf(m[2]);
  return mes < 0 ? null : new Date(Date.UTC(Number(m[3]), mes, Number(m[1])));
}
const limite = new Date(); limite.setMonth(limite.getMonth() - MESES);

const { completar } = JSON.parse(readFileSync(`${AQUI}/datos/analisis.json`, "utf8"));
const elegidos = [], descartados = [];
for (const c of completar) {
  const f = fechaConfirmacion(c.app.confirmado);
  if (!f || f < limite) descartados.push({ ...c, motivo: `confirmado ${c.app.confirmado ?? "sin fecha"}` });
  else if (c.app.dudas.length) descartados.push({ ...c, motivo: `texto ambiguo: ${c.app.dudas.join(" / ")}` });
  else elegidos.push(c);
}

const q = (v) => (v == null ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const nota = (c) => `Horarios tomados de la app Catholic Mass Times (última confirmación en la app: ${c.app.confirmado}), cargados el ${HOY}. Sin verificar por un voluntario.`;
let sql = `-- Horarios tomados de la app Catholic Mass Times (Catholia, Inc.), con autorización de sus responsables.\n-- Generado por scripts/catholic-mass-times/cargar.mjs el ${HOY}. Solo lugares sin horarios propios,\n-- confirmados en la app en los últimos ${MESES} meses. Idempotente.\n\n`;
for (const c of elegidos) {
  sql += `-- ${c.nuestro.nombre} ← ${c.app.nombre}: ${c.app.misas_texto.replace(/\n+/g, " / ")}\n`;
  sql += `INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)\nSELECT ${q(c.nuestro.id)}::uuid, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs\nFROM (VALUES\n${c.app.horarios.map((h) => `  (${h.dia_semana}, ${q(h.hora)}, ${q(h.temporada)}, ${q(h.observacion)})`).join(",\n")}\n) AS v(dia, hora, temporada, obs)\nWHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = ${q(c.nuestro.id)}::uuid);\n`;
  sql += `UPDATE public.lugares SET notas_horarios = ${q(nota(c))} WHERE id = ${q(c.nuestro.id)}::uuid AND notas_horarios IS NULL;\n\n`;
}
writeFileSync(SQL, sql);

console.log(`A cargar: ${elegidos.length} · descartados: ${descartados.length} · SQL: ${SQL}`);
for (const c of elegidos) console.log(`  + ${c.nuestro.nombre}${c.nuestro.activo ? "" : " (oculta)"}: ${c.app.horarios.length} horarios · conf. ${c.app.confirmado}`);
for (const c of descartados) console.log(`  - ${c.nuestro.nombre}: ${c.motivo}`);

if (APLICAR) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (usá --env-file=.env.local).");
  const h = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  for (const c of elegidos) {
    const ya = await (await fetch(`${url}/rest/v1/horarios?select=id&limit=1&lugar_id=eq.${c.nuestro.id}`, { headers: h })).json();
    if (ya.length) { console.log(`  = ${c.nuestro.nombre}: ya tiene horarios, no se toca`); continue; }
    const filas = c.app.horarios.map((x) => ({ lugar_id: c.nuestro.id, dia_semana: x.dia_semana, dia_mes: null, hora: x.hora, tipo_actividad: "Misa", temporada: x.temporada, reemplaza_dia: false, observacion: x.observacion }));
    const ins = await fetch(`${url}/rest/v1/horarios`, { method: "POST", headers: h, body: JSON.stringify(filas) });
    if (!ins.ok) { console.log(`  ✗ ${c.nuestro.nombre}: ${await ins.text()}`); continue; }
    await fetch(`${url}/rest/v1/lugares?id=eq.${c.nuestro.id}&notas_horarios=is.null`, { method: "PATCH", headers: h, body: JSON.stringify({ notas_horarios: nota(c) }) });
    console.log(`  ✓ ${c.nuestro.nombre}`);
  }
}
