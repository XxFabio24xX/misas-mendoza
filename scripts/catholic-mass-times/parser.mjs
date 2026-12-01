// Convierte el texto libre de horarios de Catholic Mass Times en filas
// { dia_semana (0 = domingo), hora "HH:MM", temporada, observacion }.
// Criterio: ante la duda, no inventar. Lo que no es un horario semanal claro
// (misas mensuales, fechas sueltas, notas por mes, invierno/verano mezclados)
// se devuelve en `dudas` para revisarlo a mano.

const DIAS = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
const N = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function dias(segmento) {
  const t = N(segmento);
  if (/todos los dias|diariamente|lunes a domingo/.test(t)) return [0, 1, 2, 3, 4, 5, 6];
  const hallados = [...t.matchAll(/(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?/g)].map((m) => ({ d: DIAS[m[1]], i: m.index, fin: m.index + m[0].length }));
  if (!hallados.length) return null;
  const out = new Set();
  for (let k = 0; k < hallados.length; k++) {
    const a = hallados[k], b = hallados[k + 1];
    if (b && /^\s*(a|al|hasta)\s*$/.test(t.slice(a.fin, b.i))) {
      let d = a.d; out.add(d);
      while (d !== b.d) { d = (d + 1) % 7; out.add(d); }
      k++;
    } else out.add(a.d);
  }
  return [...out].sort();
}

function horas(segmento) {
  // Saca lo que está entre paréntesis (notas) y normaliza "9.30" → "9:30".
  const t = N(segmento).replace(/\([^)]*\)/g, " ").replace(/(\d)\.(\d\d)/g, "$1:$2");
  const out = [];
  // Números sueltos también cuentan ("9:30, 11 y 19 hs"), salvo ordinales y fechas.
  for (const m of t.matchAll(/\b(\d{1,2})(?::(\d{2}))?(?!\d)(?!\s*(?:°|º|er\b|ro\b|do\b|de\s+(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)))/g)) {
    const h = Number(m[1]), mi = m[2] ? Number(m[2]) : 0;
    if (h >= 6 && h <= 23 && mi < 60) out.push(`${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`);
  }
  return [...new Set(out)];
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Temporada mencionada en una línea con horarios: "(verano)", "invierno". */
function temporada(texto) {
  const t = N(texto);
  if (/invierno/.test(t) && !/verano/.test(t)) return "Invierno";
  if (/verano/.test(t) && !/invierno/.test(t)) return "Verano";
  return null;
}

/**
 * Encabezado de bloque ("Del 1 de Octubre al 28 de Febrero:", "Horario de Invierno").
 * Devuelve "Invierno"/"Verano" si el rango encaja claramente, "?" si es un rango
 * que no se puede mapear (p. ej. "18 de Febrero al 31 de Diciembre") y null si no
 * es un encabezado.
 */
function encabezado(texto) {
  const t = N(texto).replace("setiembre", "septiembre");
  const porNombre = temporada(t);
  if (porNombre) return porNombre;
  const meses = [...t.matchAll(new RegExp(MESES.join("|"), "g"))].map((m) => MESES.indexOf(m[0]));
  if (!meses.length && !/durante|horario/.test(t)) return null;
  const [desde, hasta] = [meses[0], meses[meses.length - 1]];
  if (meses.length >= 2 && [2, 3, 4].includes(desde) && [7, 8, 9].includes(hasta)) return "Invierno";
  if (meses.length >= 2 && [9, 10, 11].includes(desde) && [1, 2, 3].includes(hasta)) return "Verano";
  return "?";
}

/** @returns {{ filas: {dia_semana:number,hora:string,temporada:string,observacion:string|null}[], dudas: string[] }} */
export function parsearHorarios(texto) {
  const filas = [], dudas = [];
  if (!texto || /no disponible/i.test(texto)) return { filas, dudas };
  let tempBloque = null;
  const segmentos = [];
  for (const lineaCruda of texto.split(/\n+/)) {
    // "Sábados 19 hs. Domingos 11 y 20 hs." → un segmento por grupo de días:
    // se corta cuando aparece un día después de que ya hubo una hora.
    const l = lineaCruda.trim();
    const n = N(l);
    let ini = 0;
    for (const m of n.matchAll(/(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?/g)) {
      // Solo si ya hubo una hora de verdad ("19 hs", "9:30"), no un ordinal ("1er").
      if (m.index > ini && /\d{1,2}(:\d{2}|\s*h)/.test(n.slice(ini, m.index))) {
        segmentos.push(l.slice(ini, m.index).replace(/[\s.,;/|-]+$/, ""));
        ini = m.index;
      }
    }
    segmentos.push(l.slice(ini));
  }
  for (const seg of segmentos) {
    const linea = seg.trim();
    if (!linea) continue;
    const d = dias(linea), h = horas(linea);
    const tmp = temporada(linea);
    if (!d && !h.length) {
      const enc = encabezado(linea);
      if (enc) tempBloque = enc; else dudas.push(linea);
      continue;
    }
    if (!d || !h.length) { dudas.push(linea); continue; }
    // Bloque con un rango de fechas que no es invierno ni verano → revisar a mano
    if (tempBloque === "?" && !tmp) { dudas.push(linea); continue; }
    // "Sábados: 19:00 (invierno) / 20:00 (verano)": temporada distinta por hora → duda
    if (/invierno/i.test(linea) && /verano/i.test(linea)) { dudas.push(linea); continue; }
    // "1er sábado", "último domingo": misas mensuales → no son semanales
    if (/(\d\s*(er|ro|do|to|°|º)|primer|segundo|tercer|cuarto|ultimo)s?\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado)/.test(N(linea))) { dudas.push(linea); continue; }
    // Celebraciones de la Palabra, adoración, etc.: no son misas
    if (/celebracion|palabra|adoracion|rosario|novena/.test(N(linea))) { dudas.push(linea); continue; }
    const paren = (linea.match(/\(([^)]*)\)/) || [])[1];
    const obs = paren && !temporada(paren) ? paren.trim() : null;
    // Observaciones que restringen a meses sueltos o semanas del mes → no son horarios regulares
    if (obs && /(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|primer|1er|2do|segundo|tercer|ultimo|cada \d|quincenal|cada 15)/i.test(N(obs))) { dudas.push(linea); continue; }
    for (const dia of d) for (const hora of h) filas.push({ dia_semana: dia, hora, temporada: tmp ?? tempBloque ?? "Todo el año", observacion: obs });
  }
  return { filas, dudas };
}
