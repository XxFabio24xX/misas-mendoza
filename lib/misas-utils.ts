export const DAYS_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export type HorarioBase = {
  dia_semana: number | null;
  hora: string;
  dia_mes?: number | null;
  temporada?: string | null;
  reemplaza_dia?: boolean | null;
};

export type Temporada = "Invierno" | "Verano";

/**
 * Temporada según la fecha: invierno del 1/4 al 30/9, verano del 1/10 al 31/3.
 * Es el corte que más usan las parroquias de Mendoza ("Del 1 de Abril al 30 de
 * Septiembre"). Una parroquia que cambia en otra fecha se fuerza desde el panel
 * (lugares.temporada_actual).
 */
export function temporadaPorFecha(fecha: Date = new Date()): Temporada {
  const mes = fecha.getMonth(); // 0 = enero
  return mes >= 3 && mes <= 8 ? "Invierno" : "Verano";
}

/**
 * Temporada que rige para un lugar: la forzada en el panel si hay una, si no la
 * de la fecha. Depende del día: en páginas cacheadas (ISR) calcularla en el
 * navegador, nunca en el servidor.
 */
export function temporadaEfectiva(forzada: string | null | undefined, fecha: Date = new Date()): Temporada {
  return forzada === "Invierno" || forzada === "Verano" ? forzada : temporadaPorFecha(fecha);
}

export type FindNextMisaOpts = {
  /** Temporada que rige ('Invierno' / 'Verano'), normalmente temporadaEfectiva(); null = no filtrar. */
  temporadaActual?: string | null;
  /** Inyectable para tests. */
  ahora?: Date;
};

/** Un horario aplica si es de todo el año, o si coincide con la temporada vigente.
 *  Si la capilla no tiene temporada definida, no se oculta nada. */
export function temporadaVigente(
  horario: Pick<HorarioBase, "temporada">,
  temporadaActual: string | null | undefined,
): boolean {
  if (!horario.temporada || horario.temporada === "Todo el año") return true;
  if (!temporadaActual) return true;
  return horario.temporada === temporadaActual;
}

/**
 * Próxima misa recorriendo fechas concretas: respeta la temporada vigente,
 * incluye misas mensuales fijas (dia_mes) y aplica el reemplazo del día
 * cuando una mensual está marcada con reemplaza_dia (ej.: misa de los
 * enfermos que cancela las misas normales cuando cae sábado o domingo).
 */
export type ProximaMisaInfo = {
  /** Minutos desde ahora hasta esa misa (para ordenar). */
  minutos: number;
  /** "Hoy, 19:00" / "Sáb, 18:00". */
  etiqueta: string;
};

/** La próxima misa de un lugar, o null si no tiene ninguna en la temporada vigente. */
export function proximaMisa(horarios: HorarioBase[], opts?: FindNextMisaOpts): ProximaMisaInfo | null {
  const ahora = opts?.ahora ?? new Date();
  const vigentes = horarios.filter((h) => temporadaVigente(h, opts?.temporadaActual));
  if (!vigentes.length) return null;

  const horaActual = `${String(ahora.getHours()).padStart(2, "0")}:${String(
    ahora.getMinutes(),
  ).padStart(2, "0")}`;
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();

  // 62 días cubre dos ciclos mensuales completos (incluye dia_mes = 31).
  for (let offset = 0; offset < 62; offset++) {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + offset);
    const mensuales = vigentes.filter((h) => h.dia_mes != null && h.dia_mes === fecha.getDate());
    const semanales = vigentes.filter(
      (h) => h.dia_semana != null && h.dia_semana === fecha.getDay(),
    );

    const hayReemplazo = mensuales.some((h) => h.reemplaza_dia);
    let candidatas = hayReemplazo ? mensuales : [...semanales, ...mensuales];

    if (offset === 0) {
      candidatas = candidatas.filter((h) => h.hora.slice(0, 5) > horaActual);
    }
    if (!candidatas.length) continue;

    candidatas.sort((a, b) => a.hora.localeCompare(b.hora));
    const hora = candidatas[0].hora.slice(0, 5);
    const [hh, mm] = hora.split(":").map(Number);
    const label = offset === 0 ? "Hoy" : DAYS_SHORT[fecha.getDay()];
    return { minutos: offset * 1440 + hh * 60 + mm - minutosAhora, etiqueta: `${label}, ${hora}` };
  }

  return null;
}

export function findNextMisa(horarios: HorarioBase[], opts?: FindNextMisaOpts): string {
  return proximaMisa(horarios, opts)?.etiqueta ?? "—";
}

/** Minúsculas y sin tildes/diacríticos, para búsquedas ("señora" ≈ "senora"). */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function formatDistancia(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

// dia_semana sigue la convención de Date.getDay() (0 = domingo), pero se
// muestra empezando el lunes para que coincida con el uso cotidiano.
export const DIAS_SEMANA = [
  { value: 1, label: "Lun" },
  { value: 2, label: "Mar" },
  { value: 3, label: "Mié" },
  { value: 4, label: "Jue" },
  { value: 5, label: "Vie" },
  { value: 6, label: "Sáb" },
  { value: 0, label: "Dom" },
] as const;

export const GRUPOS_DIAS = {
  semana: [1, 2, 3, 4, 5],
  sabado: [6],
  domingo: [0],
} as const;

export type FranjaHoraria = "manana" | "tarde" | "noche";

export const FRANJAS_HORARIAS: {
  value: FranjaHoraria;
  label: string;
  start: string;
  end: string;
}[] = [
  { value: "manana", label: "Mañana", start: "00:00:00", end: "12:00:00" },
  { value: "tarde", label: "Tarde", start: "12:00:00", end: "19:00:00" },
  { value: "noche", label: "Noche", start: "19:00:00", end: "24:00:00" },
];

export function horaEnFranja(hora: string, franja: FranjaHoraria): boolean {
  const banda = FRANJAS_HORARIAS.find((f) => f.value === franja);
  if (!banda) return false;
  return hora >= banda.start && hora < banda.end;
}

export type FiltroDiaHorario = {
  selectedDias: Set<number>;
  horarioFilter: FranjaHoraria | null;
  /** Temporada vigente del lugar; ver temporadaVigente(). */
  temporadaActual?: string | null;
  /** Inyectable para tests. */
  ahora?: Date;
};

/**
 * True si el lugar tiene al menos una misa que cae en el día y/o franja
 * horaria pedidos, respetando la temporada vigente. Si el filtro de día es
 * exactamente "hoy" (un solo día == hoy), descarta las misas que ya
 * pasaron. Sin selectedDias ni horarioFilter, siempre true (sin filtro,
 * pasan todos los lugares aunque no tengan horarios cargados).
 *
 * Extraída del filtro inline de app/(public)/page.tsx para poder
 * reusar el mismo criterio en el mapa.
 */
export function lugarPasaFiltro(
  horarios: HorarioBase[],
  { selectedDias, horarioFilter, temporadaActual, ahora }: FiltroDiaHorario,
): boolean {
  if (selectedDias.size === 0 && horarioFilter === null) return true;

  const now = ahora ?? new Date();
  const hoy = now.getDay();
  const minutosAhora = now.getHours() * 60 + now.getMinutes();
  const esFiltroPorHoy = selectedDias.size === 1 && selectedDias.has(hoy);

  return horarios.some((h) => {
    if (!temporadaVigente(h, temporadaActual)) return false;
    if (selectedDias.size > 0 && (h.dia_semana == null || !selectedDias.has(h.dia_semana))) {
      return false;
    }
    if (horarioFilter !== null && !horaEnFranja(h.hora, horarioFilter)) {
      return false;
    }
    // Si el filtro es HOY, descartar misas que ya pasaron.
    if (esFiltroPorHoy) {
      const [hs, ms] = h.hora.split(":").map(Number);
      const minutosMisa = hs * 60 + ms;
      if (minutosMisa <= minutosAhora) return false;
    }
    return true;
  });
}

/**
 * Nombres de grupo de día usados en la URL (?dia=hoy|semana|sabado|domingo)
 * para compartir el filtro entre Inicio y Mapa. "hoy" es relativo al
 * momento en que se decodifica, no un día fijo.
 */
export const GRUPO_DIA_LABELS: Record<string, string> = {
  hoy: "Hoy",
  semana: "Lun-Vie",
  sabado: "Sábado",
  domingo: "Domingo",
};

/** Decodifica ?dia=... a un Set de dia_semana. Valor inválido/ausente → sin filtro. */
export function diasDesdeGrupoParam(
  grupo: string | null | undefined,
  ahora: Date = new Date(),
): Set<number> {
  switch (grupo) {
    case "hoy":
      return new Set([ahora.getDay()]);
    case "semana":
      return new Set(GRUPOS_DIAS.semana);
    case "sabado":
      return new Set(GRUPOS_DIAS.sabado);
    case "domingo":
      return new Set(GRUPOS_DIAS.domingo);
    default:
      return new Set();
  }
}

/** Codifica un Set de dia_semana al nombre de grupo para la URL. Si no matchea
 *  exactamente ninguno de los 4 grupos conocidos, devuelve null (sin param). */
export function grupoParamDesdeDias(
  selectedDias: Set<number>,
  ahora: Date = new Date(),
): string | null {
  if (selectedDias.size === 0) return null;
  const hoy = ahora.getDay();
  if (selectedDias.size === 1 && selectedDias.has(hoy)) return "hoy";
  if (
    selectedDias.size === GRUPOS_DIAS.semana.length &&
    GRUPOS_DIAS.semana.every((d) => selectedDias.has(d))
  ) {
    return "semana";
  }
  if (selectedDias.size === 1 && selectedDias.has(6)) return "sabado";
  if (selectedDias.size === 1 && selectedDias.has(0)) return "domingo";
  return null;
}

/** Decodifica ?horario=... a FranjaHoraria. Valor inválido/ausente → null (sin filtro). */
export function franjaDesdeParam(v: string | null | undefined): FranjaHoraria | null {
  return FRANJAS_HORARIAS.some((f) => f.value === v) ? (v as FranjaHoraria) : null;
}

const DIAS_NOMBRE = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export type GrupoDias = { dias: number[]; label: string; horas: string[] };

/**
 * Agrupa días consecutivos con las mismas horas: "Martes a Sábado: 19:00".
 * Solo horarios semanales (ignora los mensuales con dia_mes).
 */
export function agruparPorDias(horarios: HorarioBase[]): GrupoDias[] {
  const porDia = new Map<number, Set<string>>();
  for (const h of horarios) {
    if (h.dia_semana == null) continue;
    if (!porDia.has(h.dia_semana)) porDia.set(h.dia_semana, new Set());
    porDia.get(h.dia_semana)!.add(h.hora.slice(0, 5));
  }
  const grupos: { dias: number[]; horas: string[] }[] = [];
  for (const [dia, set] of [...porDia.entries()].sort(([a], [b]) => a - b)) {
    const horas = [...set].sort();
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.horas.join() === horas.join() && ultimo.dias[ultimo.dias.length - 1] === dia - 1) {
      ultimo.dias.push(dia);
    } else {
      grupos.push({ dias: [dia], horas });
    }
  }
  return grupos.map((g) => ({
    ...g,
    label:
      g.dias.length === 1
        ? DIAS_NOMBRE[g.dias[0]]
        : `${DIAS_NOMBRE[g.dias[0]]} a ${DIAS_NOMBRE[g.dias[g.dias.length - 1]]}`,
  }));
}

export type ResumenTemporada = { temporada: "Invierno" | "Verano" | null; grupos: GrupoDias[] };

/**
 * Horarios de una capilla listos para mostrar resumidos. Si tiene temporada
 * vigente, un solo bloque (todo el año + esa temporada). Si tiene horarios de
 * temporada pero no se definió cuál rige, un bloque por temporada para no
 * mezclarlos. Sin horarios de temporada, un bloque sin etiqueta.
 */
export function resumenHorarios(
  horarios: HorarioBase[],
  temporadaActual: string | null | undefined,
): ResumenTemporada[] {
  const esBase = (h: HorarioBase) => !h.temporada || h.temporada === "Todo el año";
  const base = horarios.filter(esBase);
  const temporadas = (["Invierno", "Verano"] as const).filter((t) => horarios.some((h) => h.temporada === t));
  const bloque = (t: "Invierno" | "Verano" | null): ResumenTemporada => ({
    temporada: t,
    grupos: agruparPorDias(t ? [...base, ...horarios.filter((h) => h.temporada === t)] : base),
  });

  if (temporadas.length === 0) return [bloque(null)].filter((b) => b.grupos.length > 0);
  if (temporadaActual === "Invierno" || temporadaActual === "Verano") return [bloque(temporadaActual)];
  return temporadas.map(bloque).filter((b) => b.grupos.length > 0);
}
