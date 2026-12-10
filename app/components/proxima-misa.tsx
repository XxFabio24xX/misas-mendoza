"use client";

import { useSyncExternalStore } from "react";
import { Clock } from "lucide-react";
import { findNextMisa, temporadaEfectiva, type HorarioBase } from "@/lib/misas-utils";

const sinSuscripcion = () => () => {};

/**
 * "Próxima misa: hoy 19:00" arriba de los horarios de una capilla. La ficha
 * sale de caché (ISR), así que se calcula en el navegador; el servidor manda
 * el mismo bloque con un texto neutro para no mover el layout al hidratar.
 */
export function ProximaMisa({ horarios, forzada }: { horarios: HorarioBase[]; forzada: string | null }) {
  const proxima = useSyncExternalStore(
    sinSuscripcion,
    () => findNextMisa(horarios, { temporadaActual: temporadaEfectiva(forzada) }),
    () => null,
  );
  if (proxima === "—") return null; // sin misas en la temporada vigente: la grilla lo explica

  return (
    <div className="mt-6 flex items-center gap-3 rounded-2xl bg-primary px-5 py-4 text-on-primary">
      <Clock className="h-6 w-6 shrink-0" aria-hidden="true" />
      <p className="leading-tight">
        <span className="block text-xs font-semibold uppercase tracking-wider opacity-80">Próxima misa</span>
        <span className="block min-h-7 text-xl font-semibold tabular-nums" aria-live="polite">
          {proxima ?? "Calculando…"}
        </span>
      </p>
    </div>
  );
}

/**
 * Versión de una línea para listas ("Próxima misa: Hoy, 19:00"). El servidor
 * manda la línea con un texto neutro, para que no salte el layout al hidratar.
 */
export function ProximaMisaCorta({ horarios, forzada }: { horarios: HorarioBase[]; forzada: string | null }) {
  const proxima = useSyncExternalStore(
    sinSuscripcion,
    () => findNextMisa(horarios, { temporadaActual: temporadaEfectiva(forzada) }),
    () => null,
  );
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-primary">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {proxima === "—" ? (
        <span className="text-on-surface-variant">Ver horarios</span>
      ) : (
        <span className="tabular-nums">Próxima misa: {proxima ?? "…"}</span>
      )}
    </p>
  );
}

/**
 * Marca "Hoy" al lado de la fila de la grilla que incluye el día de hoy, solo
 * en el bloque de temporada que rige (o "Todo el año").
 */
export function MarcaHoy({ dias, temporada, forzada }: { dias: number[]; temporada: string; forzada: string | null }) {
  const esHoy = useSyncExternalStore(
    sinSuscripcion,
    () =>
      dias.includes(new Date().getDay()) &&
      (temporada === "Todo el año" || temporada === temporadaEfectiva(forzada)),
    () => false,
  );
  if (!esHoy) return null;
  return (
    <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-on-primary">
      Hoy
    </span>
  );
}
