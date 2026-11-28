"use client";

import { useState } from "react";
import { Newspaper } from "lucide-react";
import { FilterChip } from "@/app/components/filter-chip";
import { SECCIONES, SECCION_LABEL, type ArticuloListado, type Seccion } from "@/lib/noticias";
import { TarjetaNota } from "./tarjeta-nota";

// Las notas llegan del servidor (HTML completo para Google); el filtro por
// sección es solo de presentación.
export function Portada({ notas }: { notas: ArticuloListado[] }) {
  const [seccion, setSeccion] = useState<Seccion | "todo">("todo");
  const visibles = seccion === "todo" ? notas : notas.filter((n) => n.seccion === seccion);
  const destacada = seccion === "todo" ? (visibles.find((n) => n.destacado) ?? visibles[0]) : undefined;
  const resto = visibles.filter((n) => n !== destacada);
  const secciones = SECCIONES.filter((s) => notas.some((n) => n.seccion === s));

  if (notas.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-outline-variant/60 px-6 py-14 text-center">
        <Newspaper className="h-8 w-8 text-on-surface-variant/50" />
        <p className="text-sm text-on-surface-variant">Pronto vas a encontrar acá las primeras notas.</p>
      </div>
    );
  }

  return (
    <div>
      {secciones.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <FilterChip active={seccion === "todo"} onClick={() => setSeccion("todo")}>
            Todo
          </FilterChip>
          {secciones.map((s) => (
            <FilterChip key={s} active={seccion === s} onClick={() => setSeccion(s)}>
              {SECCION_LABEL[s]}
            </FilterChip>
          ))}
        </div>
      )}

      {destacada && <TarjetaNota nota={destacada} grande />}

      {resto.length > 0 && (
        <div className={`grid gap-6 sm:grid-cols-2 ${destacada ? "mt-6" : ""}`}>
          {resto.map((n) => (
            <TarjetaNota key={n.id} nota={n} />
          ))}
        </div>
      )}
    </div>
  );
}
