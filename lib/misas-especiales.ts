/**
 * Misas especiales con fecha puntual (tabla misas_especiales, migración 036):
 * Nochebuena, Navidad, Fin de año, Año Nuevo… Lógica pura, sin Supabase.
 */

export type MisaEspecial = {
  id: string;
  lugar_id: string;
  fecha: string; // "YYYY-MM-DD"
  hora: string; // "HH:MM[:SS]"
  celebracion: string;
  tipo_actividad: string;
  observacion: string | null;
};

/** Celebraciones de las fiestas, por día del año ("MM-DD"). */
export const CELEBRACIONES_NAVIDAD = [
  { mesDia: "12-24", nombre: "Nochebuena" },
  { mesDia: "12-25", nombre: "Navidad" },
  { mesDia: "12-31", nombre: "Fin de año" },
  { mesDia: "01-01", nombre: "Año Nuevo" },
] as const;

/** Nombre sugerido para una fecha de las fiestas, o null si no es una de ellas. */
export function celebracionDeFecha(fecha: string): string | null {
  return CELEBRACIONES_NAVIDAD.find((c) => fecha.slice(5) === c.mesDia)?.nombre ?? null;
}

/**
 * Las fechas de las fiestas que corresponden a `hoy` ("YYYY-MM-DD"): las del
 * diciembre de este año; en enero, las del diciembre que pasó (el 1/1 es parte
 * de esas fiestas).
 */
export function fiestasDe(hoy: string): { anio: number; fechas: { fecha: string; nombre: string }[] } {
  const anioHoy = Number(hoy.slice(0, 4));
  const anio = hoy.slice(5, 7) === "01" ? anioHoy - 1 : anioHoy;
  return {
    anio,
    fechas: CELEBRACIONES_NAVIDAD.map((c) => ({
      fecha: `${c.mesDia === "01-01" ? anio + 1 : anio}-${c.mesDia}`,
      nombre: c.nombre,
    })),
  };
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "miércoles 24 de diciembre" (sin depender de la zona horaria del servidor). */
export function fechaLarga(fecha: string): string {
  const [a, m, d] = fecha.split("-").map(Number);
  const dia = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  return `${DIAS[dia]} ${d} de ${MESES[m - 1]}`;
}

export type LugarDeMisa = { id: string; nombre: string; slug: string; departamento: string };

export type GrupoFecha = {
  fecha: string;
  celebracion: string;
  departamentos: {
    departamento: string;
    lugares: { lugar: LugarDeMisa; misas: MisaEspecial[] }[];
  }[];
};

/**
 * Agrupa las misas por fecha → departamento → capilla, en orden: fechas y horas
 * ascendentes, departamentos y capillas alfabéticos. Las misas de capillas que
 * no están en `lugares` (ocultas) se descartan.
 */
export function agruparPorFecha(misas: MisaEspecial[], lugares: LugarDeMisa[]): GrupoFecha[] {
  const porId = new Map(lugares.map((l) => [l.id, l]));
  const porFecha = new Map<string, MisaEspecial[]>();
  for (const m of misas) {
    if (!porId.has(m.lugar_id)) continue;
    if (!porFecha.has(m.fecha)) porFecha.set(m.fecha, []);
    porFecha.get(m.fecha)!.push(m);
  }
  return [...porFecha.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([fecha, delDia]) => {
      const porDepto = new Map<string, Map<string, MisaEspecial[]>>();
      for (const m of delDia) {
        const l = porId.get(m.lugar_id)!;
        if (!porDepto.has(l.departamento)) porDepto.set(l.departamento, new Map());
        const d = porDepto.get(l.departamento)!;
        if (!d.has(l.id)) d.set(l.id, []);
        d.get(l.id)!.push(m);
      }
      return {
        fecha,
        celebracion: celebracionDeFecha(fecha) ?? delDia[0].celebracion,
        departamentos: [...porDepto.entries()]
          .sort(([a], [b]) => a.localeCompare(b, "es"))
          .map(([departamento, porLugar]) => ({
            departamento,
            lugares: [...porLugar.entries()]
              .map(([id, ms]) => ({ lugar: porId.get(id)!, misas: ms.sort((a, b) => a.hora.localeCompare(b.hora)) }))
              .sort((a, b) => a.lugar.nombre.localeCompare(b.lugar.nombre, "es")),
          })),
      };
    });
}
