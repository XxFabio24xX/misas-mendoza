"use client";

import { useSyncExternalStore } from "react";
import { temporadaEfectiva, type Temporada } from "@/lib/misas-utils";

const sinSuscripcion = () => () => {};

const RANGO: Record<Temporada, string> = {
  Invierno: "Del 1/4 al 30/9",
  Verano: "Del 1/10 al 31/3",
};

/**
 * Al lado del título de un bloque de temporada: "Vigente ahora" si es la que
 * rige hoy, o el rango de fechas si no. Depende del día y la página del lugar
 * sale de caché (ISR), así que se decide en el navegador; el HTML del servidor
 * trae el rango, que siempre es correcto.
 */
export function EstadoTemporada({ temporada, forzada }: { temporada: Temporada; forzada: string | null }) {
  const vigente = useSyncExternalStore(sinSuscripcion, () => temporadaEfectiva(forzada), () => null);
  const esForzada = forzada === "Invierno" || forzada === "Verano";

  if (vigente === temporada) {
    return (
      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-on-primary">
        Vigente ahora
      </span>
    );
  }
  return (
    <span className="text-xs font-normal opacity-75">
      {esForzada ? "Cuando la parroquia anuncie el cambio" : RANGO[temporada]}
    </span>
  );
}
