"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CalendarHeart } from "lucide-react";
import { hoyLocal } from "@/lib/tiempo-liturgico";
import { celebracionDeFecha, fechaLarga, type MisaEspecial } from "@/lib/misas-especiales";

const sinSuscripcion = () => () => {};

/**
 * Misas con fecha puntual de la capilla (Nochebuena, Navidad…). La ficha sale
 * de caché (ISR), así que las que ya pasaron se ocultan en el navegador; el
 * HTML del servidor trae las próximas según la fecha en que se generó.
 */
export function MisasEspecialesFicha({ misas }: { misas: MisaEspecial[] }) {
  const hoy = useSyncExternalStore(sinSuscripcion, () => hoyLocal(), () => null);
  const proximas = hoy ? misas.filter((m) => m.fecha >= hoy) : misas;
  if (proximas.length === 0) return null;

  const porFecha = new Map<string, MisaEspecial[]>();
  for (const m of proximas) {
    if (!porFecha.has(m.fecha)) porFecha.set(m.fecha, []);
    porFecha.get(m.fecha)!.push(m);
  }
  const esNavidad = proximas.some((m) => celebracionDeFecha(m.fecha));

  return (
    <section aria-labelledby="titulo-especiales" className="mt-6 rounded-2xl border border-primary/30 bg-primary/5 p-4">
      <h2 id="titulo-especiales" className="flex items-center gap-2 text-base font-semibold text-on-surface">
        <CalendarHeart className="h-5 w-5 text-primary" aria-hidden="true" />
        Misas especiales
      </h2>
      <ul className="mt-2 divide-y divide-outline-variant/30">
        {[...porFecha.entries()].map(([fecha, ms]) => (
          <li key={fecha} className="flex items-baseline justify-between gap-4 py-2.5">
            <span className="min-w-0">
              <span className="block text-sm font-medium text-on-surface">{ms[0].celebracion}</span>
              <span className="block text-xs text-on-surface-variant">
                {fechaLarga(fecha)}
                {ms.some((m) => m.observacion) ? ` · ${ms.map((m) => m.observacion).filter(Boolean).join(" · ")}` : ""}
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold tabular-nums text-primary">
              {ms.map((m) => m.hora.slice(0, 5)).join(" · ")} hs
            </span>
          </li>
        ))}
      </ul>
      {esNavidad && (
        <Link href="/navidad" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
          Ver las misas de Navidad en todo Mendoza →
        </Link>
      )}
    </section>
  );
}
