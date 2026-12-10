"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ChevronRight } from "lucide-react";
import { describirDia, hoyLocal } from "@/lib/tiempo-liturgico";
import { avisosParaFecha } from "@/lib/agenda-liturgica";

const sinSuscripcion = () => () => {};

// Depende de la fecha y la portada sale de caché (ISR): se calcula en el
// navegador. El servidor deja el recuadro con su encabezado y un alto mínimo,
// así que al completarse no empuja el resto de la página.
export function HoyEnLaIglesia({ slugsLiturgia }: { slugsLiturgia: string[] }) {
  const hoy = useSyncExternalStore(sinSuscripcion, () => hoyLocal(), () => null);
  const dia = hoy ? describirDia(hoy) : null;
  const avisos = hoy ? avisosParaFecha(hoy) : [];

  return (
    <section
      aria-labelledby="hoy-titulo"
      className="rounded-xl bg-secondary-container p-5"
    >
      <h2 id="hoy-titulo" className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
        Hoy en la Iglesia
      </h2>
      <div className="mt-2 min-h-12">
        {dia && (
          <p className="flex items-center gap-2 text-sm text-on-surface">
            <span
              data-liturgia={dia.color}
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary ring-1 ring-outline-variant/60"
            />
            <span>
              <span className="font-semibold">{dia.tiempo}</span>
              {dia.detalle && <> · {dia.detalle}</>} · Ciclo {dia.ciclo}
            </span>
          </p>
        )}
      </div>

      {avisos.length > 0 && (
        <ul className="mt-1 space-y-3">
          {avisos.map((a) => {
            const href = a.slug && slugsLiturgia.includes(a.slug) ? `/noticias/${a.slug}` : a.href;
            return (
              <li
                key={a.id}
                data-liturgia={a.color}
                className="rounded-lg border-l-4 border-primary bg-surface-container-lowest/70 p-3"
              >
                <p className="text-sm font-semibold text-on-surface">{a.titulo}</p>
                <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">{a.texto}</p>
                {href && (
                  <Link
                    href={href}
                    className="mt-2 inline-flex items-center gap-0.5 text-sm font-medium text-primary hover:underline"
                  >
                    {href === "/" ? "Buscar horarios de misa" : href === "/navidad" ? "Ver misas de Navidad" : "Leer más"}
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
