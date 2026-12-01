// Paso 1: recorre la lista "Buscar Iglesias" de Catholic Mass Times (ordenada por
// distancia al centro del mapa), abre cada ficha, la lee completa y vuelve.
// Solo lectura. Guarda a medida que avanza: si se corta, se vuelve a correr y sigue.
//
//   node scripts/catholic-mass-times/recorrer.mjs [--lugar "Maipu, Mendoza"] [--max-km 45] [--salida datos/recorrido.json]
//
// --lugar   centra el mapa en ese lugar antes de listar (por defecto, donde esté el mapa)
// --max-km  corta cuando la lista pasa esa distancia al centro (default 45)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { adb, conectar, abrirApp, pantalla, tap, swipe, atras, escribir, centro, sleep } from "./adb.mjs";

const arg = (nombre, def) => { const i = process.argv.indexOf(`--${nombre}`); return i > 0 ? process.argv[i + 1] : def; };
const AQUI = dirname(fileURLToPath(import.meta.url));
const SALIDA = arg("salida", `${AQUI}/datos/recorrido.json`);
const MAX_KM = Number(arg("max-km", 45));
const LUGAR = arg("lugar", null);

mkdirSync(dirname(SALIDA), { recursive: true });
const res = existsSync(SALIDA) ? JSON.parse(readFileSync(SALIDA, "utf8")) : [];
const hechos = new Set(res.map((r) => r.clave));
const km = (t) => Number(String(t).replace(/[^\d,.]/g, "").replace(",", ".")) || 0;
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const tiene = (n, id) => n.some((x) => x.id === id);

/** Vuelve hasta la pantalla de lista (o del mapa, si `destino` es "mapa"). */
async function volverA(destino) {
  const id = destino === "mapa" ? "search_edit_text" : "iglesias_list";
  for (let i = 0; i < 5; i++) {
    const n = await pantalla();
    if (tiene(n, id)) return n;
    if (destino === "lista" && tiene(n, "toolbar_list_button")) {
      tap(...centro(n.find((x) => x.id === "toolbar_list_button").bounds)); await sleep(2500); continue;
    }
    atras(); await sleep(1200);
  }
  throw new Error(`No pude llegar a la pantalla de ${destino}`);
}

/** Centra el mapa con el buscador de la app (escribir + Enter). */
async function centrarEn(lugar) {
  let n = await volverA("mapa");
  const limpiar = n.find((x) => x.id === "clear_button");
  if (limpiar) { tap(...centro(limpiar.bounds)); await sleep(800); n = await pantalla(); }
  tap(...centro(n.find((x) => x.id === "search_edit_text").bounds)); await sleep(1000);
  escribir(lugar); await sleep(1500);
  adb("shell", "input", "keyevent", "66"); // Enter
  await sleep(4500);
  log(`Mapa centrado en: ${lugar}`);
}

/** Desliza hacia arriba dentro de un área (bounds), sin tocar sus bordes. */
function deslizarEn(b, fraccion = 0.6) {
  const x = Math.round((b[0] + b[2]) / 2), alto = b[3] - b[1];
  swipe(x, Math.round(b[3] - alto * 0.15), x, Math.round(b[3] - alto * (0.15 + fraccion)), 600);
}

async function leerFicha() {
  const datos = {};
  let sinNuevos = 0;
  for (let i = 0; i < 12 && sinNuevos < 2; i++) {
    const n = await pantalla();
    if (tiene(n, "iglesias_list")) break; // el toque no abrió la ficha
    let nuevos = 0;
    for (const x of n) if (x.id && x.text && !(x.id in datos)) { datos[x.id] = x.text; nuevos++; }
    sinNuevos = nuevos ? 0 : sinNuevos + 1;
    if (datos.last_conf_date) break; // último dato de la ficha
    // Desliza dentro de la zona desplazable (termina antes de los botones del pie).
    const zona = n.find((x) => x.id === "scrollview1")?.bounds ?? [224, 142, 1376, 682];
    deslizarEn(zona, 0.55); await sleep(900);
  }
  return datos;
}

conectar();
abrirApp(); await sleep(5000);
if (LUGAR) await centrarEn(LUGAR);
let lista = await volverA("lista");
const zonaLista = () => lista.find((x) => x.id === "iglesias_list")?.bounds ?? [224, 238, 1376, 742];
// Arranca desde el principio de la lista
for (let i = 0; i < 6; i++) { const b = zonaLista(); swipe(Math.round((b[0] + b[2]) / 2), b[1] + 40, Math.round((b[0] + b[2]) / 2), b[3] - 20, 200); }
await sleep(800);
lista = await volverA("lista");

let sinAvance = 0, lejos = false;
while (sinAvance < 3 && !lejos) {
  const [, arriba, , abajo] = zonaLista();
  const items = lista
    .filter((x) => x.id === "list_desc_long" && x.bounds[1] >= arriba && x.bounds[3] <= abajo)
    .map((x) => {
      const dist = lista.find((y) => y.id === "list_distance" && Math.abs(y.bounds[1] - x.bounds[1]) < 12);
      const dir = lista.find((y) => y.id === "list_address" && y.bounds[1] >= x.bounds[3] - 2 && y.bounds[1] - x.bounds[3] < 20);
      return { nombre: x.text, distancia: dist?.text ?? "", direccion_lista: dir?.text ?? "", x: centro(x.bounds)[0], y: centro(x.bounds)[1] };
    })
    // Solo tarjetas completas: si la dirección quedó fuera de pantalla, se toma en la próxima pasada
    .filter((it) => it.direccion_lista);
  let nuevos = 0;
  for (const it of items) {
    const clave = `${it.nombre}|${it.direccion_lista}`;
    if (hechos.has(clave)) continue;
    if (km(it.distancia) > MAX_KM) { lejos = true; break; }
    tap(it.x, it.y); await sleep(1800);
    const ficha = await leerFicha();
    res.push({ clave, nombre: it.nombre, distancia: it.distancia, direccion_lista: it.direccion_lista, centro: LUGAR, ficha, leido: new Date().toISOString() });
    hechos.add(clave); nuevos++;
    writeFileSync(SALIDA, JSON.stringify(res, null, 1));
    log(`${res.length}. ${it.nombre} (${it.distancia}) → misas: ${(ficha.mass_times ?? "—").replace(/\n/g, " / ").slice(0, 70)}`);
    atras(); await sleep(1300);
    lista = await volverA("lista");
  }
  sinAvance = nuevos ? 0 : sinAvance + 1;
  if (!lejos) { deslizarEn(zonaLista(), 0.6); await sleep(1200); lista = await volverA("lista"); }
}
log(lejos ? `Corte: la lista pasó los ${MAX_KM} km.` : "Fin de la lista.", `${res.length} iglesias en ${SALIDA}`);
