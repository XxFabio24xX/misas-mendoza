"use client";

import { useSyncExternalStore } from "react";
import { describirDia, hoyLocal } from "@/lib/tiempo-liturgico";

const sinSuscripcion = () => () => {};

// El día litúrgico depende de la fecha, y la home sale de caché (ISR): se
// calcula en el navegador. En el HTML del servidor (y en el primer render de
// hidratación) queda un hueco del mismo alto para que nada salte al aparecer.
export function TiempoLiturgicoChip() {
  const hoy = useSyncExternalStore(sinSuscripcion, () => hoyLocal(), () => null);
  const dia = hoy ? describirDia(hoy) : null;

  return (
    <p className="relative z-10 mb-3 flex h-6 items-center gap-2 text-xs font-medium text-on-surface-variant md:text-sm">
      {dia && (
        <>
          {/* data-liturgia: el punto muestra el color del día según el
              calendario, aunque el acento de la página esté forzado. */}
          <span
            data-liturgia={dia.color}
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary ring-1 ring-outline-variant/60"
          />
          <span>
            <span className="text-on-surface">{dia.tiempo}</span>
            {dia.detalle && <> · {dia.detalle}</>}
            <span className="hidden sm:inline"> · Ciclo {dia.ciclo}</span>
          </span>
        </>
      )}
    </p>
  );
}
