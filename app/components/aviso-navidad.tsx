"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CalendarHeart, ChevronRight } from "lucide-react";
import { hoyLocal } from "@/lib/tiempo-liturgico";

const sinSuscripcion = () => () => {};

/**
 * Acceso a /navidad en el inicio, del 1/12 al 1/1. Se decide en el navegador
 * porque el inicio sale de caché; fuera de esas fechas no ocupa lugar.
 */
export function AvisoNavidad() {
  const visible = useSyncExternalStore(
    sinSuscripcion,
    () => {
      const mmdd = hoyLocal().slice(5);
      return mmdd >= "12-01" || mmdd === "01-01";
    },
    () => false,
  );
  if (!visible) return null;
  return (
    <Link
      href="/navidad"
      className="flex min-h-14 items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-on-primary transition-colors hover:bg-primary/90"
    >
      <CalendarHeart className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span className="flex-1">
        <span className="block font-semibold">Misas de Nochebuena y Navidad</span>
        <span className="block text-sm opacity-90">Horarios del 24, 25, 31 de diciembre y 1 de enero</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
    </Link>
  );
}
