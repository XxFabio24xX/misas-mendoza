"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Calendar, ChevronRight, MapPin } from "lucide-react";
import { tipoEventoColor, tipoEventoLabel } from "@/lib/eventos-tipos";

export type EventoAgenda = {
  id: string;
  slug: string;
  titulo: string;
  tipo: string;
  fecha_inicio: string;
  fecha_fin: string | null;
  ubicacion: string | null;
  lugares: { nombre: string } | null;
};

const sinSuscripcion = () => () => {};

// Siempre en hora de Mendoza: el servidor (UTC) y el navegador tienen que
// producir el mismo texto, si no la hidratación no coincide.
const TZ = "America/Argentina/Mendoza";
const fmtDia = new Intl.DateTimeFormat("es-AR", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
const fmtHora = new Intl.DateTimeFormat("es-AR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });
const fmtClave = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });

function cuando(inicio: string, fin: string | null): string {
  const s = new Date(inicio);
  if (!fin) return `${fmtDia.format(s)} • ${fmtHora.format(s)}`;
  const e = new Date(fin);
  return fmtClave.format(s) === fmtClave.format(e)
    ? `${fmtDia.format(s)} • ${fmtHora.format(s)}–${fmtHora.format(e)}`
    : `${fmtDia.format(s)} – ${fmtDia.format(e)}`;
}

// La lista viene del servidor (cacheada) y se filtra acá contra la hora real:
// así una actividad que ya pasó no queda visible hasta la próxima revalidación.
export function Agenda({ eventos }: { eventos: EventoAgenda[] }) {
  const ahora = useSyncExternalStore(sinSuscripcion, () => Math.floor(Date.now() / 60_000), () => null);
  const proximos =
    ahora === null
      ? eventos
      : eventos.filter((e) => new Date(e.fecha_fin ?? e.fecha_inicio).getTime() >= ahora * 60_000);

  return (
    <section id="agenda" aria-labelledby="agenda-titulo" className="scroll-mt-24">
      <h2 id="agenda-titulo" className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
        Agenda
      </h2>
      {proximos.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-outline-variant/60 p-4 text-sm text-on-surface-variant">
          No hay actividades próximas cargadas. ¿Tu parroquia organiza algo?{" "}
          <Link href="/contacto" className="font-medium text-primary hover:underline">
            Contanos
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-outline-variant/40 overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest">
          {proximos.map((e) => (
            <li key={e.id}>
              <Link
                href={`/eventos/${e.slug}`}
                className="flex items-start gap-3 p-4 transition-colors hover:bg-surface-container-high"
              >
                <div className="min-w-0 flex-1">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${tipoEventoColor(e.tipo)}`}>
                    {tipoEventoLabel(e.tipo)}
                  </span>
                  <p className="mt-1.5 text-sm font-semibold text-on-surface">{e.titulo}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-on-surface-variant">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    {cuando(e.fecha_inicio, e.fecha_fin)}
                  </p>
                  {(e.lugares?.nombre || e.ubicacion) && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-on-surface-variant">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {e.lugares?.nombre ?? e.ubicacion}
                    </p>
                  )}
                </div>
                <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-on-surface-variant" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
