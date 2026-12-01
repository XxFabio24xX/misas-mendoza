"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Calendar, ChevronRight, MapPin } from "lucide-react";
import { tipoEventoColor, tipoEventoLabel } from "@/lib/eventos-tipos";
import { fechaTexto, proximosAvisos } from "@/lib/agenda-liturgica";
import { hoyLocal } from "@/lib/tiempo-liturgico";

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
export function Agenda({ eventos, slugsLiturgia = [] }: { eventos: EventoAgenda[]; slugsLiturgia?: string[] }) {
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
        <SinActividades slugsLiturgia={slugsLiturgia} />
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

/**
 * Sin actividades de parroquias cargadas, la Agenda no queda vacía: muestra las
 * próximas fechas del calendario de la Iglesia (se calculan solas cada año).
 */
function SinActividades({ slugsLiturgia }: { slugsLiturgia: string[] }) {
  const hoy = useSyncExternalStore(sinSuscripcion, () => hoyLocal(), () => null);
  const fechas = hoy ? proximosAvisos(hoy, 3) : [];

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest">
      <p className="px-4 pt-4 text-xs font-semibold text-on-surface-variant">Próximas fechas de la Iglesia</p>
      {/* El espacio se reserva en el HTML del servidor: la fecha de hoy se calcula en el navegador. */}
      <ul className="min-h-36 divide-y divide-outline-variant/40">
        {fechas.map((a) => {
          // Solo se linkea a notas publicadas; si no, al buscador de horarios (o nada).
          const href = a.slug && slugsLiturgia.includes(a.slug) ? `/noticias/${a.slug}` : a.href;
          const contenido = (
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-on-surface">{a.titulo}</span>
              <span className="block text-xs text-on-surface-variant">{fechaTexto(a.hasta)}</span>
            </span>
          );
          return (
            <li key={a.id}>
              {href ? (
                <Link href={href} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-container-high">
                  {contenido}
                  <ChevronRight className="h-4 w-4 shrink-0 text-on-surface-variant" />
                </Link>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3">{contenido}</div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="border-t border-outline-variant/40 px-4 py-3 text-xs text-on-surface-variant">
        ¿Tu parroquia organiza una actividad?{" "}
        <Link href="/contacto" className="font-medium text-primary hover:underline">
          Contanos
        </Link>{" "}
        y la sumamos.
      </p>
    </div>
  );
}
