/**
 * Fechas "de pared" en Mendoza ↔ instantes UTC.
 *
 * Los formularios de eventos mandan "2026-12-08T19:00:00" sin zona. En Vercel
 * el servidor corre en UTC, así que `new Date(texto)` lo leía como 19:00 UTC y
 * el sitio (que muestra la hora de Mendoza) terminaba mostrando 16:00. Estas
 * funciones fijan la zona explícitamente, sin depender de dónde corra el código.
 */

export const ZONA_MENDOZA = "America/Argentina/Mendoza";

const LOCAL_RE = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?$/;

/** Minutos que hay que sumar a UTC para obtener la hora de Mendoza en ese instante. */
function offsetMinutos(instante: number): number {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONA_MENDOZA,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instante));
  const v = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value);
  const comoUtc = Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"), v("second"));
  return Math.round((comoUtc - instante) / 60000);
}

/**
 * "YYYY-MM-DDTHH:mm[:ss]" en hora de Mendoza → ISO UTC. Una fecha sola se toma
 * a las 00:00. Si el texto ya trae zona (Z o ±hh:mm) se respeta tal cual.
 * Devuelve null si el texto no es una fecha válida.
 */
export function mendozaAIso(local: string): string | null {
  const texto = local.trim();
  const m = texto.match(LOCAL_RE);
  if (!m) {
    const d = new Date(texto);
    return /[zZ]|[+-]\d{2}:?\d{2}$/.test(texto) && !Number.isNaN(d.getTime()) ? d.toISOString() : null;
  }
  const [, y, mo, d, h = "00", mi = "00", s = "00"] = m;
  const comoUtc = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  if (Number.isNaN(comoUtc)) return null;
  // Dos pasadas por si el offset cambia justo en ese momento (hoy Argentina no
  // tiene horario de verano, pero no cuesta nada ser correcto).
  let instante = comoUtc - offsetMinutos(comoUtc) * 60000;
  instante = comoUtc - offsetMinutos(instante) * 60000;
  return new Date(instante).toISOString();
}

/** ISO (cualquier zona) → fecha "YYYY-MM-DD" y hora "HH:mm" en Mendoza. */
export function isoAPartesMendoza(iso: string | null | undefined): { fecha: string; hora: string } {
  if (!iso) return { fecha: "", hora: "" };
  const instante = new Date(iso).getTime();
  if (Number.isNaN(instante)) return { fecha: "", hora: "" };
  const local = new Date(instante + offsetMinutos(instante) * 60000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    fecha: `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}`,
    hora: `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`,
  };
}
