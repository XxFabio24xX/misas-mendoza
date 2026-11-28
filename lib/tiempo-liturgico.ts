// Calendario litúrgico simplificado (rito romano) para el color de acento del
// sitio: los cinco tiempos más los días con color propio (Gaudete, Laetare,
// Ramos, Viernes Santo, Pentecostés). No cubre solemnidades ni fiestas de
// santos. Todo trabaja con fechas "YYYY-MM-DD" en UTC para no depender de la
// zona horaria de quien lo ejecute.

export type ColorLiturgico = "verde" | "morado" | "rosa" | "rojo" | "blanco";

export const COLORES_LITURGICOS: readonly ColorLiturgico[] = [
  "verde",
  "morado",
  "rosa",
  "rojo",
  "blanco",
];

export const COLOR_LABEL: Record<ColorLiturgico, string> = {
  verde: "Verde",
  morado: "Morado",
  rosa: "Rosa",
  rojo: "Rojo",
  blanco: "Blanco / dorado",
};

export type TramoLiturgico = {
  /** Primer día del tramo, "YYYY-MM-DD". Dura hasta el día anterior al siguiente tramo. */
  desde: string;
  color: ColorLiturgico;
  nombre: string;
};

const DIA_MS = 86_400_000;

function utc(año: number, mes: number, dia: number): Date {
  return new Date(Date.UTC(año, mes - 1, dia));
}

function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getTime() + dias * DIA_MS);
}

export function isoFecha(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

/** Domingo de Pascua (algoritmo gregoriano anónimo, Meeus/Jones/Butcher). */
export function calcularPascua(año: number): Date {
  const a = año % 19;
  const b = Math.floor(año / 100);
  const c = año % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(año, mes, dia);
}

/** Bautismo del Señor: domingo siguiente al 6 de enero. */
function bautismoDelSeñor(año: number): Date {
  const epifania = utc(año, 1, 6);
  return sumarDias(epifania, 7 - epifania.getUTCDay());
}

/** Primer domingo de Adviento: el cuarto domingo antes de Navidad. */
function primerDomingoAdviento(año: number): Date {
  const navidad = utc(año, 12, 25);
  const domingoPrevio = sumarDias(navidad, -(navidad.getUTCDay() || 7));
  return sumarDias(domingoPrevio, -21);
}

/** Fechas móviles y fijas clave del año civil `año`, como "YYYY-MM-DD". */
export function fechasClave(año: number) {
  const pascua = calcularPascua(año);
  const p = (dias: number) => isoFecha(sumarDias(pascua, dias));
  return {
    bautismo: isoFecha(bautismoDelSeñor(año)),
    ceniza: p(-46),
    ramos: p(-7),
    juevesSanto: p(-3),
    pascua: p(0),
    pentecostes: p(49),
    // En Argentina Corpus Christi se celebra el domingo siguiente a la Trinidad.
    corpus: p(63),
    adviento: isoFecha(primerDomingoAdviento(año)),
  };
}

/** Suma días a una fecha "YYYY-MM-DD". */
export function sumarDiasIso(iso: string, dias: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  return isoFecha(sumarDias(utc(a, m, d), dias));
}

function tramosDelAño(año: number): TramoLiturgico[] {
  const pascua = calcularPascua(año);
  const p = (dias: number) => isoFecha(sumarDias(pascua, dias));
  const adviento = primerDomingoAdviento(año);
  const gaudete = sumarDias(adviento, 14);
  return [
    { desde: isoFecha(sumarDias(bautismoDelSeñor(año), 1)), color: "verde", nombre: "Tiempo Ordinario" },
    { desde: p(-46), color: "morado", nombre: "Cuaresma" },
    { desde: p(-21), color: "rosa", nombre: "Domingo Laetare" },
    { desde: p(-20), color: "morado", nombre: "Cuaresma" },
    { desde: p(-7), color: "rojo", nombre: "Domingo de Ramos" },
    { desde: p(-6), color: "morado", nombre: "Semana Santa" },
    { desde: p(-2), color: "rojo", nombre: "Viernes Santo" },
    { desde: p(-1), color: "morado", nombre: "Sábado Santo" },
    { desde: p(0), color: "blanco", nombre: "Tiempo Pascual" },
    { desde: p(49), color: "rojo", nombre: "Pentecostés" },
    { desde: p(50), color: "verde", nombre: "Tiempo Ordinario" },
    { desde: isoFecha(adviento), color: "morado", nombre: "Adviento" },
    { desde: isoFecha(gaudete), color: "rosa", nombre: "Domingo Gaudete" },
    { desde: isoFecha(sumarDias(gaudete, 1)), color: "morado", nombre: "Adviento" },
    { desde: `${año}-12-25`, color: "blanco", nombre: "Navidad" },
  ];
}

/**
 * Tramos ordenados desde el 1 de enero de `desde` hasta fin de `hasta`. El
 * primero arrastra la Navidad del año anterior.
 */
export function rangosLiturgicos(desde: number, hasta: number): TramoLiturgico[] {
  const tramos: TramoLiturgico[] = [{ desde: `${desde}-01-01`, color: "blanco", nombre: "Navidad" }];
  for (let año = desde; año <= hasta; año++) tramos.push(...tramosDelAño(año));
  // Cierra la última Navidad: pasado el rango, queda en verde y no en blanco.
  tramos.push({
    desde: isoFecha(sumarDias(bautismoDelSeñor(hasta + 1), 1)),
    color: "verde",
    nombre: "Tiempo Ordinario",
  });
  return tramos;
}

/** Índice del tramo vigente en `fecha` ("YYYY-MM-DD"), o -1 si es anterior a todos. */
function indiceVigente(rangos: TramoLiturgico[], fecha: string): number {
  let indice = -1;
  for (let i = 0; i < rangos.length; i++) {
    if (rangos[i].desde <= fecha) indice = i;
    else break;
  }
  return indice;
}

/**
 * Tramo vigente en `fecha`. El script inline de app/layout.tsx replica este
 * mismo recorrido en el navegador: si cambia acá, cambiarlo allá.
 */
export function tramoParaFecha(rangos: TramoLiturgico[], fecha: string): TramoLiturgico | null {
  const i = indiceVigente(rangos, fecha);
  return i >= 0 ? rangos[i] : null;
}

export function colorParaFecha(rangos: TramoLiturgico[], fecha: string): ColorLiturgico {
  return tramoParaFecha(rangos, fecha)?.color ?? "verde";
}

/** Próximo tramo con un color distinto al vigente. */
export function proximoCambio(rangos: TramoLiturgico[], fecha: string): TramoLiturgico | null {
  const i = indiceVigente(rangos, fecha);
  const actual = i >= 0 ? rangos[i].color : null;
  for (let j = i + 1; j < rangos.length; j++) {
    if (rangos[j].color !== actual) return rangos[j];
  }
  return null;
}

export type DiaLiturgico = {
  /** "Adviento", "Tiempo Ordinario", "Cuaresma", "Triduo Pascual"… */
  tiempo: string;
  /** "1.º domingo", "34.ª semana", "Viernes Santo"… */
  detalle: string | null;
  /** Ciclo de lecturas dominicales del año litúrgico en curso. */
  ciclo: "A" | "B" | "C";
  color: ColorLiturgico;
};

function fechaDesdeIso(iso: string): Date {
  const [a, m, d] = iso.split("-").map(Number);
  return utc(a, m, d);
}

function diasEntre(desde: Date, hasta: Date): number {
  return Math.round((hasta.getTime() - desde.getTime()) / DIA_MS);
}

/** "3.º domingo" o "3.ª semana", contando semanas desde `inicio` (un domingo). */
function semana(inicio: Date, fecha: Date, n = Math.floor(diasEntre(inicio, fecha) / 7) + 1): string {
  return fecha.getUTCDay() === 0 ? `${n}.º domingo` : `${n}.ª semana`;
}

/**
 * Descripción del día litúrgico: tiempo, semana o día propio, y ciclo
 * dominical (A/B/C). El año litúrgico empieza el primer domingo de Adviento.
 */
export function describirDia(iso: string): DiaLiturgico {
  const fecha = fechaDesdeIso(iso);
  const año = fecha.getUTCFullYear();
  const color = colorParaFecha(rangosLiturgicos(año, año), iso);
  const adviento = primerDomingoAdviento(año);
  const añoLiturgico = fecha >= adviento ? año + 1 : año;
  const ciclo = (["C", "A", "B"] as const)[añoLiturgico % 3];
  const base = { ciclo, color };

  const pascua = calcularPascua(año);
  const p = (dias: number) => sumarDias(pascua, dias);
  const bautismo = bautismoDelSeñor(año);
  const navidad = utc(año, 12, 25);

  if (fecha >= navidad || fecha <= bautismo) {
    const detalle =
      iso.endsWith("-12-25") ? "Natividad del Señor"
      : fecha.getTime() === bautismo.getTime() ? "Bautismo del Señor"
      : null;
    return { tiempo: "Tiempo de Navidad", detalle, ...base };
  }
  if (fecha >= adviento) {
    const detalle = diasEntre(adviento, fecha) === 14 ? "Domingo Gaudete" : semana(adviento, fecha);
    return { tiempo: "Adviento", detalle, ...base };
  }
  if (fecha < p(-46)) {
    return { tiempo: "Tiempo Ordinario", detalle: semana(bautismo, fecha), ...base };
  }
  if (fecha < p(-42)) {
    const detalle = fecha.getTime() === p(-46).getTime() ? "Miércoles de Ceniza" : "después de Ceniza";
    return { tiempo: "Cuaresma", detalle, ...base };
  }
  if (fecha < p(-7)) {
    const detalle = fecha.getTime() === p(-21).getTime() ? "Domingo Laetare" : semana(p(-42), fecha);
    return { tiempo: "Cuaresma", detalle, ...base };
  }
  if (fecha < p(-3)) {
    const detalle = fecha.getTime() === p(-7).getTime() ? "Domingo de Ramos" : null;
    return { tiempo: "Semana Santa", detalle, ...base };
  }
  if (fecha < pascua) {
    const detalle = ["Jueves Santo", "Viernes Santo", "Sábado Santo"][diasEntre(p(-3), fecha)];
    return { tiempo: "Triduo Pascual", detalle, ...base };
  }
  if (fecha < p(49)) {
    const detalle = fecha.getTime() === pascua.getTime() ? "Domingo de Resurrección" : semana(pascua, fecha);
    return { tiempo: "Tiempo Pascual", detalle, ...base };
  }
  if (fecha.getTime() === p(49).getTime()) {
    return { tiempo: "Pentecostés", detalle: null, ...base };
  }
  // Después de Pentecostés el Tiempo Ordinario se numera hacia atrás desde la
  // 34.ª semana (la de Cristo Rey), que termina el sábado antes de Adviento.
  const n = 35 - Math.ceil(diasEntre(fecha, adviento) / 7);
  return { tiempo: "Tiempo Ordinario", detalle: semana(adviento, fecha, n), ...base };
}

/** Fecha local del navegador "YYYY-MM-DD" (misma regla que el script de app/layout.tsx). */
export function hoyLocal(ahora: Date = new Date()): string {
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
}

/** Fecha de hoy "YYYY-MM-DD" en Mendoza (para código de servidor). */
export function hoyEnMendoza(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Mendoza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}
