import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { formatDistancia, type HorarioBase } from "@/lib/misas-utils";
import { ProximaMisaCorta } from "@/app/components/proxima-misa";

export type CapillaCercana = {
  id: string;
  nombre: string;
  slug: string;
  tipo: string;
  direccion: string;
  distancia: number;
  temporada_actual: string | null;
  horarios: HorarioBase[];
};

const TIPO: Record<string, string> = { parroquia: "Parroquia", capilla: "Capilla", santuario: "Santuario" };

/**
 * Las capillas más cercanas a la de la ficha, con su próxima misa: si esta no
 * tiene un horario que le sirva, la persona encuentra otra al lado sin volver
 * al buscador. La lista sale del servidor (es fija); la próxima misa de cada
 * una se calcula en el navegador porque la ficha sale de caché.
 */
export function CapillasCercanas({ capillas }: { capillas: CapillaCercana[] }) {
  if (capillas.length === 0) return null;

  return (
    <section id="cercanas" aria-labelledby="titulo-cercanas" className="mt-8 scroll-mt-24">
      <h2 id="titulo-cercanas" className="flex items-center gap-2 text-lg font-semibold text-on-surface">
        <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
        Capillas cercanas
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {capillas.map((c) => (
          <li key={c.id}>
            <Link
              href={`/capilla/${c.slug}`}
              className="group flex h-full items-center gap-3 rounded-xl border border-outline-variant/40 bg-surface-container-low p-4 transition-colors hover:border-primary/50 hover:bg-surface-container"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs text-on-surface-variant">
                  {TIPO[c.tipo] ?? "Capilla"} · a {formatDistancia(c.distancia)}
                </p>
                <p className="mt-0.5 font-medium leading-snug text-on-surface group-hover:text-primary">
                  {c.nombre}
                </p>
                <p className="mt-0.5 truncate text-xs text-on-surface-variant">{c.direccion}</p>
                <ProximaMisaCorta horarios={c.horarios} forzada={c.temporada_actual} />
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-on-surface-variant group-hover:text-primary" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
