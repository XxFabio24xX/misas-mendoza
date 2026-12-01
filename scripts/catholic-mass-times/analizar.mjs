// Paso 2: cruza lo leído de la app (datos/recorrido.json) con nuestra base y arma
// el informe. Solo lectura.
//
//   node --env-file=.env.local scripts/catholic-mass-times/analizar.mjs [--entrada datos/recorrido.json]
//
// Salidas en datos/: analisis.json (lo usa cargar.mjs) e informe.md (para leer).
// Categorías:
//   completar  → lugar nuestro SIN horarios; la app sí tiene (candidato a cargar)
//   distintos  → los dos tienen horarios y no coinciden (revisar a mano)
//   iguales    → coinciden
//   nuevos     → la app lo tiene y nosotros no (alta manual: falta ubicación precisa)
//   sinDatos   → la app no trae horarios semanales legibles
import { readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parsearHorarios } from "./parser.mjs";

const arg = (nombre, def) => { const i = process.argv.indexOf(`--${nombre}`); return i > 0 ? process.argv[i + 1] : def; };
const AQUI = dirname(fileURLToPath(import.meta.url));
const ENTRADA = arg("entrada", `${AQUI}/datos/recorrido.json`);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (usá --env-file=.env.local).");
const db = await (await fetch(`${url}/rest/v1/lugares?select=id,nombre,direccion,departamento,activo,estado_verificacion,horarios(dia_semana,hora,temporada,tipo_actividad)`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
})).json();

const N = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const STOP = new Set("parroquia capilla santuario basilica cuasiparroquia iglesia templo centro pastoral comunidad oratorio de del la las los el y n s nuestra senora ntra sra nra virgen".split(" "));
const T = (s) => new Set(N(s).replace(/\(.*?\)|\[.*?\]/g, " ").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)));
const sim = (a, b) => { const A = T(a), B = T(b); if (!A.size || !B.size) return 0; let i = 0; A.forEach((x) => B.has(x) && i++); return i / Math.max(A.size, B.size); };
const DIR_GENERICAS = new Set(["calle", "barrio", "mendoza", "esquina", "entre", "ruta", "carril", "avenida", "provincial", "nacional", "pcial", "acceso", "manzana", "casa", "lote"]);
const dirT = (s) => new Set(N(s).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => (w.length > 3 && !DIR_GENERICAS.has(w)) || /^\d{2,}$/.test(w)));
const dirSim = (a, b) => { const A = dirT(a), B = dirT(b); let i = 0; A.forEach((x) => B.has(x) && i++); return i; };
const DEPTOS = ["Godoy Cruz", "Guaymallén", "Las Heras", "Luján de Cuyo", "Maipú", "Lavalle"];
const deptoDe = (ciudad) => DEPTOS.find((d) => N(ciudad).includes(N(d).split(" ")[0])) ?? (/^(mendoza|m55\d\d|ciudad)/.test(N(ciudad).trim()) ? "Capital" : null);
const noDisp = (v) => (!v || /no disponible/i.test(v) ? null : v);

// Una ficha leída dos veces (p. ej. con y sin dirección en la lista) cuenta una vez.
const vistas = new Set();
const leidas = JSON.parse(readFileSync(ENTRADA, "utf8")).filter((c) => {
  const k = `${c.ficha?.long_name ?? c.nombre}|${c.ficha?.address ?? ""}`;
  if (vistas.has(k)) return false;
  vistas.add(k);
  return true;
});
const app = leidas.map((c) => {
  const f = c.ficha ?? {};
  const { filas: horarios, dudas } = parsearHorarios(f.mass_times);
  return {
    nombre: f.long_name || c.nombre, direccion: f.address || "", ciudad: f.city_and_state || "",
    depto: deptoDe(f.city_and_state || c.direccion_lista), distancia: c.distancia,
    telefono: f.button_tel1 || null, email: noDisp(f.emailAddress), web: noDisp(f.website), instagram: f.instagram_handle || null,
    misas_texto: noDisp(f.mass_times), confesiones: noDisp(f.confession_times),
    confirmado: (f.last_conf_date || "").replace(/^Última confirmación:\s*/i, "") || null,
    horarios, dudas,
  };
});

// Emparejar: nombre + dirección (+ departamento si la ciudad lo indica). Uno a uno.
const pares = [];
for (const a of app) for (const d of db) {
  const nombre = sim(a.nombre, d.nombre), dir = dirSim(a.direccion, d.direccion);
  const mismoDepto = a.depto && a.depto === d.departamento;
  // Hay muchos templos con el mismo nombre: sin coincidencia de dirección,
  // solo se aceptan si además coincide el departamento.
  if (!dir && !(mismoDepto && nombre >= 0.85)) continue;
  const s = nombre + 0.2 * Math.min(dir, 3) + (mismoDepto ? 0.1 : 0) - (a.depto && d.departamento && !mismoDepto ? 0.3 : 0);
  if (s >= 0.65) pares.push({ a, d, s });
}
pares.sort((x, y) => y.s - x.s);
const par = new Map(), usados = new Set();
for (const p of pares) { if (par.has(p.a) || usados.has(p.d.id)) continue; par.set(p.a, p); usados.add(p.d.id); }

const clave = (x) => `${x.dia_semana}|${x.hora.slice(0, 5)}`;
const r = { completar: [], distintos: [], iguales: [], nuevos: [], sinDatos: [] };
for (const a of app) {
  const p = par.get(a);
  if (!p) { (a.horarios.length ? r.nuevos : r.sinDatos).push({ app: a }); continue; }
  const nuestro = { id: p.d.id, nombre: p.d.nombre, depto: p.d.departamento, activo: p.d.activo, verif: p.d.estado_verificacion };
  const nuestros = p.d.horarios.filter((x) => x.dia_semana != null && (x.tipo_actividad ?? "Misa") === "Misa");
  if (!a.horarios.length) { r.sinDatos.push({ app: a, nuestro }); continue; }
  if (!nuestros.length) { r.completar.push({ app: a, nuestro, score: p.s }); continue; }
  const A = new Set(a.horarios.map(clave)), B = new Set(nuestros.map(clave));
  const iguales = A.size === B.size && [...A].every((x) => B.has(x));
  (iguales ? r.iguales : r.distintos).push({ app: a, nuestro, soloApp: [...A].filter((x) => !B.has(x)), soloNuestro: [...B].filter((x) => !A.has(x)), score: p.s });
}
writeFileSync(`${AQUI}/datos/analisis.json`, JSON.stringify(r, null, 1));

const fmt = (hs) => hs.map((x) => { const [d, h] = x.split("|"); return "DLMXJVS"[d] + " " + h; }).join(", ") || "—";
const md = [
  `# Cruce con Catholic Mass Times`,
  ``,
  `Fuente: ${ENTRADA} (${app.length} lugares leídos de la app). Emparejados con nuestra base: ${par.size}.`,
  ``,
  `| Categoría | Cantidad |`, `|---|---|`,
  ...Object.entries(r).map(([k, v]) => `| ${k} | ${v.length} |`),
  ``,
  `## Completar (nuestros sin horarios; la app tiene)`,
  ...r.completar.map((x) => `- **${x.nuestro.nombre}**${x.nuestro.activo ? "" : " _(oculta)_"} ← ${x.app.nombre}: ${fmt(x.app.horarios.map(clave))} · confirmado ${x.app.confirmado ?? "?"}${x.app.dudas.length ? ` · ⚠ ${x.app.dudas.join(" / ")}` : ""}`),
  ``,
  `## Distintos (revisar)`,
  ...r.distintos.map((x) => `- **${x.nuestro.nombre}** (${x.nuestro.verif}) · solo en la app: ${fmt(x.soloApp)} · solo nuestro: ${fmt(x.soloNuestro)} · confirmado ${x.app.confirmado ?? "?"}`),
  ``,
  `## Nuevos (no están en nuestra base)`,
  ...r.nuevos.map((x) => `- **${x.app.nombre}** · ${x.app.direccion}, ${x.app.ciudad} (${x.app.distancia}) · ${fmt(x.app.horarios.map(clave))} · confirmado ${x.app.confirmado ?? "?"}`),
  ``,
  `## Sin horarios semanales legibles`,
  ...r.sinDatos.map((x) => `- ${x.app.nombre}${x.nuestro ? ` (= ${x.nuestro.nombre})` : ""}: ${(x.app.misas_texto ?? "—").replace(/\n+/g, " / ")}`),
].join("\n");
writeFileSync(`${AQUI}/datos/informe.md`, md + "\n");
console.log(`${app.length} lugares de la app · emparejados ${par.size}`);
for (const [k, v] of Object.entries(r)) console.log(`  ${k}: ${v.length}`);
console.log(`Informe: ${AQUI}/datos/informe.md`);
