// Paso 3: carga en la base lo que dice analisis.json, según las opciones.
//
//   node --env-file=.env.local scripts/catholic-mass-times/cargar.mjs [opciones] [--aplicar]
//
//   --desde 2025-01-01   solo datos confirmados en la app desde esa fecha (default 2025-01-01)
//   --reemplazar         también reemplaza los horarios de lugares "distintos" que nadie
//                        verificó (estado sin_verificar). Los verificados no se tocan nunca.
//   --nuevos             da de alta las iglesias que no tenemos (geocodificadas; visibles si la
//                        ubicación es precisa, ocultas si es aproximada)
//   --excluir "A;B"     nombres (de la app o nuestros) que no se tocan, separados por ;
//   --sql ruta.sql       dónde escribir el SQL equivalente (default datos/carga.sql)
//   --aplicar            escribe en la base. Sin esto solo muestra qué haría.
//
// Siempre:
//   - "completar": lugares nuestros SIN horarios → se cargan los de la app.
//   - Se cargan solo los horarios semanales que el parser entendió; las líneas dudosas
//     (misas mensuales, rangos raros) van a la nota interna (notas_horarios).
//   - Un "distinto" con líneas dudosas NO se reemplaza: los horarios de la app quedarían
//     incompletos. Queda en el informe para revisar a mano.
//   - Al reemplazar, los horarios anteriores quedan copiados en la nota interna.
//   - estado_verificacion no cambia: lo de la app sigue siendo "sin verificar".
import { readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const arg = (nombre, def) => { const i = process.argv.indexOf(`--${nombre}`); return i > 0 ? process.argv[i + 1] : def; };
const flag = (nombre) => process.argv.includes(`--${nombre}`);
const AQUI = dirname(fileURLToPath(import.meta.url));
const DESDE = new Date(`${arg("desde", "2025-01-01")}T00:00:00Z`);
const APLICAR = flag("aplicar"), REEMPLAZAR = flag("reemplazar"), NUEVOS = flag("nuevos");
const EXCLUIR = new Set((arg("excluir", "") || "").split(";").map((x) => x.trim()).filter(Boolean));
const excluido = (c) => EXCLUIR.has(c.app?.nombre) || EXCLUIR.has(c.nuestro?.nombre);
const SQL = arg("sql", `${AQUI}/datos/carga.sql`);
const HOY = new Date().toISOString().slice(0, 10);
// Temporada vigente para lugares que reciben horarios por temporada (hemisferio sur)
const MES = new Date().getUTCMonth();
const TEMPORADA_HOY = MES >= 3 && MES <= 8 ? "Invierno" : "Verano";
const DEPARTAMENTOS = ["Capital", "Godoy Cruz", "Guaymallén", "Junín", "Las Heras", "Luján de Cuyo", "Maipú", "Rivadavia", "San Martín"];
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (usá --env-file=.env.local).");
const H = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
const api = async (ruta, { headers, ...opts } = {}) => {
  // Ojo: los headers propios se combinan con los de autenticación, no los reemplazan.
  const r = await fetch(`${url}/rest/v1/${ruta}`, { ...opts, headers: { ...H, ...(headers ?? {}) } });
  if (!r.ok) throw new Error(`${ruta}: ${r.status} ${await r.text()}`);
  // POST/PATCH/DELETE sin "return=representation" responden sin cuerpo.
  const texto = await r.text();
  return texto ? JSON.parse(texto) : null;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function fechaConfirmacion(txt) {
  const m = (txt || "").toLowerCase().match(/(\d{1,2}) de (\w+) de (\d{4})/);
  const mes = m ? MESES_ES.indexOf(m[2]) : -1;
  return mes < 0 ? null : new Date(Date.UTC(Number(m[3]), mes, Number(m[1])));
}
const reciente = (x) => { const f = fechaConfirmacion(x.app.confirmado); return f && f >= DESDE; };

const q = (v) => (v == null ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const fmtH = (hs) => hs.map((h) => `${DIAS[h.dia_semana]} ${h.hora.slice(0, 5)}${h.temporada && h.temporada !== "Todo el año" ? ` (${h.temporada})` : ""}`).join(", ");
function nota(app, anteriores) {
  let t = `Horarios tomados de la app Catholic Mass Times (última confirmación en la app: ${app.confirmado}), cargados el ${HOY}. Sin verificar por un voluntario.`;
  if (app.dudas.length) t += ` La app también dice (no se cargó, revisar): ${app.dudas.join(" / ")}.`;
  if (anteriores?.length) t += ` Horarios que había antes: ${fmtH(anteriores)}.`;
  return t;
}
const filasHorarios = (lugarId, app) => app.horarios.map((x) => ({
  lugar_id: lugarId, dia_semana: x.dia_semana, dia_mes: null, hora: x.hora, tipo_actividad: "Misa",
  temporada: x.temporada, reemplaza_dia: false, observacion: x.observacion,
}));
const conTemporadas = (app) => app.horarios.some((h) => h.temporada !== "Todo el año");

const analisis = JSON.parse(readFileSync(`${AQUI}/datos/analisis.json`, "utf8"));
for (const k of ["completar", "distintos", "nuevos"]) analisis[k] = analisis[k].filter((c) => !excluido(c));
const plan = { completar: [], reemplazar: [], nuevos: [], omitidos: [] };

for (const c of analisis.completar) (reciente(c) ? plan.completar : plan.omitidos).push({ ...c, motivo: "confirmación anterior a --desde" });
if (REEMPLAZAR) {
  for (const c of analisis.distintos) {
    if (!reciente(c)) plan.omitidos.push({ ...c, motivo: "confirmación anterior a --desde" });
    else if (c.nuestro.verif !== "sin_verificar") plan.omitidos.push({ ...c, motivo: `nuestro dato está ${c.nuestro.verif}` });
    else if (c.app.dudas.length) plan.omitidos.push({ ...c, motivo: `la app tiene líneas dudosas: ${c.app.dudas.join(" / ")}` });
    else plan.reemplazar.push(c);
  }
}

// ── Nuevos: geocodificar, filtrar por departamento y descartar duplicados cercanos ──
if (NUEVOS) {
  const UA = { headers: { "User-Agent": "MisasMendoza/1.0 (misasmendoza.com.ar)" } };
  const todos = await api("lugares?select=nombre,lat,lng");
  const km = (a, b) => { const R = 6371, dl = ((b.lat - a.lat) * Math.PI) / 180, dg = ((b.lng - a.lng) * Math.PI) / 180;
    return 2 * R * Math.asin(Math.sqrt(Math.sin(dl / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dg / 2) ** 2)); };
  const nominatim = async (texto) => {
    const r = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ar&addressdetails=1&q=${encodeURIComponent(texto)}`, UA)).json();
    await sleep(1100);
    return r[0] ?? null;
  };
  const deptoDe = (g) => { const d = (g?.display_name ?? "").match(/Departamento ([^,]+)/)?.[1]?.trim(); return /Capital/i.test(d ?? "") || /Ciudad de Mendoza/.test(g?.display_name ?? "") && !d ? "Capital" : d; };
  const PRECISO = new Set(["place_of_worship", "church", "chapel", "house", "building", "yes", "school"]);
  for (const c of analisis.nuevos) {
    if (!reciente(c)) { plan.omitidos.push({ ...c, motivo: "confirmación anterior a --desde" }); continue; }
    const ciudad = c.app.ciudad.replace(/M\d{4}\w*/g, "").trim();
    let g = await nominatim(`${c.app.nombre}, ${ciudad}, Argentina`);
    if (g && !["place_of_worship", "church", "chapel"].includes(g.type)) g = null;
    if (!g && c.app.direccion) g = await nominatim(`${c.app.direccion}, ${ciudad}, Argentina`);
    const depto = deptoDe(g);
    if (!g || !depto) { plan.omitidos.push({ ...c, motivo: `sin ubicación (${c.app.direccion}, ${c.app.ciudad})` }); continue; }
    const deptoOk = DEPARTAMENTOS.find((d) => d.normalize("NFD").replace(/[̀-ͯ]/g, "") === depto.normalize("NFD").replace(/[̀-ͯ]/g, ""));
    if (!deptoOk) { plan.omitidos.push({ ...c, motivo: `departamento no habilitado: ${depto}` }); continue; }
    const punto = { lat: Number(g.lat), lng: Number(g.lon) };
    const cerca = todos.find((l) => l.lat != null && km(punto, l) < 0.15);
    if (cerca) { plan.omitidos.push({ ...c, motivo: `posible duplicado de "${cerca.nombre}" (a menos de 150 m)` }); continue; }
    const n = c.app.nombre;
    const tipo = /^(parroquia|cuasiparroquia|catedral)/i.test(n) ? "parroquia" : /^(santuario|bas[ií]lica)/i.test(n) ? "santuario" : "capilla";
    plan.nuevos.push({ ...c, depto: deptoOk, tipo, ...punto, precisa: PRECISO.has(g.type), geo: `${g.type}: ${g.display_name.slice(0, 80)}` });
  }
}

// ── SQL equivalente (para dejar como migración) ─────────────────────────────
let sql = `-- Horarios de la app Catholic Mass Times (Catholia, Inc.), con autorización de sus responsables.\n-- Generado por scripts/catholic-mass-times/cargar.mjs el ${HOY}: confirmados en la app desde ${DESDE.toISOString().slice(0, 10)}.\n-- Lo cargado queda "sin verificar"; el origen y los horarios anteriores quedan en notas_horarios.\n\n`;
const sqlHorarios = (idSql, app) => `INSERT INTO public.horarios (lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, reemplaza_dia, observacion)\nSELECT ${idSql}, v.dia, NULL, v.hora::time, 'Misa', v.temporada, false, v.obs\nFROM (VALUES\n${app.horarios.map((h) => `  (${h.dia_semana}, ${q(h.hora)}, ${q(h.temporada)}, ${q(h.observacion)})`).join(",\n")}\n) AS v(dia, hora, temporada, obs)`;
sql += `-- ── Completar: lugares sin horarios ──\n`;
for (const c of plan.completar) {
  const id = `${q(c.nuestro.id)}::uuid`;
  sql += `-- ${c.nuestro.nombre}\n${sqlHorarios(id, c.app)}\nWHERE NOT EXISTS (SELECT 1 FROM public.horarios WHERE lugar_id = ${id});\n`;
  sql += `UPDATE public.lugares SET notas_horarios = ${q(nota(c.app))}${conTemporadas(c.app) ? `, temporada_actual = COALESCE(temporada_actual, ${q(TEMPORADA_HOY)})` : ""} WHERE id = ${id};\n\n`;
}
sql += `-- ── Reemplazar: lugares sin verificar con horarios distintos ──\n`;
for (const c of plan.reemplazar) {
  const id = `${q(c.nuestro.id)}::uuid`;
  sql += `-- ${c.nuestro.nombre}\nDELETE FROM public.horarios WHERE lugar_id = ${id} AND dia_mes IS NULL AND coalesce(tipo_actividad, 'Misa') = 'Misa';\n${sqlHorarios(id, c.app)};\n`;
  sql += `UPDATE public.lugares SET notas_horarios = ${q(nota(c.app, [{ dia_semana: 0, hora: "(ver informe)", temporada: "" }]).replace(" Horarios que había antes: Dom (ver informe).", ""))}${conTemporadas(c.app) ? `, temporada_actual = COALESCE(temporada_actual, ${q(TEMPORADA_HOY)})` : ""} WHERE id = ${id};\n\n`;
}
sql += `-- ── Nuevos ──\n`;
for (const c of plan.nuevos) {
  sql += `-- ${c.app.nombre} · ${c.geo}\nWITH nuevo AS (SELECT (public.crear_lugar(p_nombre := ${q(c.app.nombre)}, p_tipo := ${q(c.tipo)}, p_departamento := ${q(c.depto)}, p_direccion := ${q(c.app.direccion)}, p_lat := ${c.lat}, p_lng := ${c.lng}, p_telefono := ${q(c.app.telefono)}, p_email := ${q(c.app.email)}, p_sitio_web := ${q(c.app.web)}, p_notas_horarios := ${q(nota(c.app))}, p_activo := ${c.precisa})->>'id')::uuid AS id\n  WHERE NOT EXISTS (SELECT 1 FROM public.lugares WHERE nombre = ${q(c.app.nombre)} AND departamento = ${q(c.depto)}))\n${sqlHorarios("(SELECT id FROM nuevo)", c.app)}\nWHERE EXISTS (SELECT 1 FROM nuevo);\n\n`;
}
writeFileSync(SQL, sql);

console.log(`Desde ${DESDE.toISOString().slice(0, 10)} · completar ${plan.completar.length} · reemplazar ${plan.reemplazar.length} · nuevos ${plan.nuevos.length} (${plan.nuevos.filter((n) => n.precisa).length} visibles) · omitidos ${plan.omitidos.length}`);
for (const c of plan.completar) console.log(`  + ${c.nuestro.nombre}${c.nuestro.activo ? "" : " (oculta)"}: ${fmtH(c.app.horarios)}`);
for (const c of plan.reemplazar) console.log(`  ~ ${c.nuestro.nombre}: ${fmtH(c.app.horarios)}`);
for (const c of plan.nuevos) console.log(`  * ${c.app.nombre} [${c.depto}, ${c.tipo}, ${c.precisa ? "visible" : "oculta"}]: ${fmtH(c.app.horarios)} · ${c.geo}`);
for (const c of plan.omitidos) console.log(`  - ${c.nuestro?.nombre ?? c.app.nombre}: ${c.motivo}`);
console.log(`SQL: ${SQL}`);
writeFileSync(`${AQUI}/datos/plan.json`, JSON.stringify(plan, null, 1));

if (!APLICAR) process.exit(0);

// ── Aplicar ──────────────────────────────────────────────────────────────────
let ok = 0, err = 0;
const notaYTemporada = async (id, app, anteriores) => {
  const cambios = { notas_horarios: nota(app, anteriores) };
  if (conTemporadas(app)) {
    const [l] = await api(`lugares?select=temporada_actual&id=eq.${id}`);
    if (!l.temporada_actual) cambios.temporada_actual = TEMPORADA_HOY;
  }
  await api(`lugares?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(cambios) });
};
const claveH = (h) => `${h.dia_semana}|${h.hora.slice(0, 5)}|${h.temporada}`;
for (const c of plan.completar) {
  try {
    const ya = await api(`horarios?select=dia_semana,hora,temporada&lugar_id=eq.${c.nuestro.id}`);
    if (ya.length) {
      // Si los que hay son justamente los de la app (corrida anterior que se cortó), completa nota y temporada.
      const mismos = ya.length === c.app.horarios.length && ya.every((h) => c.app.horarios.some((a) => claveH(a) === claveH(h)));
      const [l] = await api(`lugares?select=notas_horarios&id=eq.${c.nuestro.id}`);
      if (mismos && !(l.notas_horarios ?? "").includes("Catholic Mass Times")) { await notaYTemporada(c.nuestro.id, c.app); ok++; }
      else console.log(`  = ${c.nuestro.nombre}: ya tiene horarios`);
      continue;
    }
    await api("horarios", { method: "POST", body: JSON.stringify(filasHorarios(c.nuestro.id, c.app)) });
    await notaYTemporada(c.nuestro.id, c.app);
    ok++;
  } catch (e) { err++; console.log(`  ✗ ${c.nuestro.nombre}: ${e.message}`); }
}
for (const c of plan.reemplazar) {
  try {
    // Horarios semanales de misa actuales (los mensuales y otras actividades no se tocan)
    const anteriores = await api(`horarios?select=id,dia_semana,hora,temporada&lugar_id=eq.${c.nuestro.id}&dia_mes=is.null&or=(tipo_actividad.eq.Misa,tipo_actividad.is.null)&order=dia_semana,hora`);
    // Primero inserta los nuevos; recién si salió bien, borra exactamente los anteriores.
    await api("horarios", { method: "POST", body: JSON.stringify(filasHorarios(c.nuestro.id, c.app)), headers: { Prefer: "return=minimal" } });
    if (anteriores.length) await api(`horarios?id=in.(${anteriores.map((a) => a.id).join(",")})`, { method: "DELETE" });
    await notaYTemporada(c.nuestro.id, c.app, anteriores);
    ok++;
  } catch (e) { err++; console.log(`  ✗ ${c.nuestro.nombre}: ${e.message}`); }
}
for (const c of plan.nuevos) {
  try {
    const [ya] = await api(`lugares?select=id,notas_horarios,temporada_actual&nombre=eq.${encodeURIComponent(c.app.nombre)}&departamento=eq.${encodeURIComponent(c.depto)}`);
    if (ya) {
      // Creado por una corrida anterior que se cortó: le falta la temporada.
      if ((ya.notas_horarios ?? "").includes("Catholic Mass Times") && conTemporadas(c.app) && !ya.temporada_actual) {
        await api(`lugares?id=eq.${ya.id}`, { method: "PATCH", body: JSON.stringify({ temporada_actual: TEMPORADA_HOY }) });
        ok++;
      } else console.log(`  = ${c.app.nombre}: ya existe`);
      continue;
    }
    const res = await api("rpc/crear_lugar", { method: "POST", body: JSON.stringify({
      p_nombre: c.app.nombre, p_tipo: c.tipo, p_departamento: c.depto, p_direccion: c.app.direccion || c.app.ciudad,
      p_lat: c.lat, p_lng: c.lng, p_telefono: c.app.telefono, p_email: c.app.email, p_sitio_web: c.app.web,
      p_notas_horarios: nota(c.app), p_activo: c.precisa,
    }) });
    const id = res?.id ?? (await api(`lugares?select=id&nombre=eq.${encodeURIComponent(c.app.nombre)}&departamento=eq.${encodeURIComponent(c.depto)}`))[0].id;
    await api("horarios", { method: "POST", body: JSON.stringify(filasHorarios(id, c.app)) });
    if (conTemporadas(c.app)) await api(`lugares?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ temporada_actual: TEMPORADA_HOY }) });
    ok++;
  } catch (e) { err++; console.log(`  ✗ ${c.app.nombre}: ${e.message}`); }
}
console.log(`Aplicado: ${ok} lugares · errores: ${err}`);
