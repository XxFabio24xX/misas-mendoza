import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { supabasePublic } from "@/lib/supabase-public";
import { SITE_URL } from "@/lib/site";
import { hoyEnMendoza } from "@/lib/tiempo-liturgico";
import { agruparPorFecha, fechaLarga, fiestasDe, type LugarDeMisa, type MisaEspecial } from "@/lib/misas-especiales";

// Página de temporada: lo que más se busca en diciembre ("misa de Nochebuena
// en Mendoza"). Sale de caché y se invalida desde las acciones de misas
// especiales (revalidatePath("/navidad")). El año se toma de la fecha del
// servidor: con la caché de una hora, a lo sumo tarda una hora en pasar al
// año siguiente, que no importa en enero.
export const revalidate = 3600;

function temporada() {
  return fiestasDe(hoyEnMendoza());
}

export function generateMetadata(): Metadata {
  const { anio } = temporada();
  const title = `Misas de Nochebuena y Navidad ${anio} en Mendoza`;
  const description = `Horarios de misa de Nochebuena (24/12), Navidad (25/12), Fin de año y Año Nuevo en las parroquias y capillas de Mendoza.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/navidad" },
    openGraph: { title, description },
  };
}

type Fila = MisaEspecial & { lugares: LugarDeMisa & { activo: boolean } };

async function getMisas(fechas: string[]) {
  const { data, error } = await supabasePublic
    .from("misas_especiales")
    .select("id, lugar_id, fecha, hora, celebracion, tipo_actividad, observacion, lugares!inner(id, nombre, slug, departamento, activo)")
    .in("fecha", fechas)
    .eq("lugares.activo", true);
  if (error) {
    console.error("misas_especiales:", error.message);
    return { misas: [] as MisaEspecial[], lugares: [] as LugarDeMisa[] };
  }
  const filas = (data ?? []) as unknown as Fila[];
  const lugares = [...new Map(filas.map((f) => [f.lugares.id, f.lugares])).values()];
  return { misas: filas, lugares };
}

export default async function NavidadPage() {
  const { anio, fechas } = temporada();
  const { misas, lugares } = await getMisas(fechas.map((f) => f.fecha));
  const grupos = agruparPorFecha(misas, lugares);
  const porFecha = new Map(grupos.map((g) => [g.fecha, g]));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Misas de Nochebuena y Navidad ${anio} en Mendoza`,
    url: `${SITE_URL}/navidad`,
    inLanguage: "es-AR",
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Navidad", item: `${SITE_URL}/navidad` },
      ],
    },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-6 md:py-16">
      <p className="text-sm font-semibold text-primary">Navidad {anio}</p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight text-on-surface md:text-4xl">
        Misas de Nochebuena y Navidad en Mendoza
      </h1>
      <p className="mt-4 leading-relaxed text-on-surface-variant">
        Los horarios de las misas de Nochebuena, Navidad, Fin de año y Año Nuevo en las parroquias y
        capillas de Mendoza, ordenados por día y por departamento. Muchas parroquias cambian sus horarios
        habituales en estas fechas: si la tuya no aparece, conviene confirmar con la secretaría.
      </p>

      <nav aria-label="Días" className="mt-6 flex flex-wrap gap-2">
        {fechas.map((f) => (
          <a
            key={f.fecha}
            href={`#dia-${f.fecha}`}
            className="inline-flex min-h-11 items-center rounded-lg border border-outline-variant/60 px-3.5 py-2 text-sm font-medium text-on-surface transition-colors hover:border-primary/50 hover:text-primary"
          >
            {f.nombre} · {Number(f.fecha.slice(8))}/{Number(f.fecha.slice(5, 7))}
          </a>
        ))}
      </nav>

      <div className="mt-10 space-y-12">
        {fechas.map((f) => {
          const grupo = porFecha.get(f.fecha);
          const cantidad = grupo?.departamentos.reduce((n, d) => n + d.lugares.length, 0) ?? 0;
          return (
            <section key={f.fecha} id={`dia-${f.fecha}`} aria-labelledby={`titulo-${f.fecha}`} className="scroll-mt-24">
              <h2 id={`titulo-${f.fecha}`} className="text-2xl font-semibold text-on-surface">
                {f.nombre}
              </h2>
              <p className="mt-1 text-sm text-on-surface-variant first-letter:uppercase">
                {fechaLarga(f.fecha)}
                {cantidad > 0 ? ` · ${cantidad} ${cantidad === 1 ? "lugar" : "lugares"}` : ""}
              </p>

              {!grupo ? (
                <p className="mt-4 rounded-xl border border-dashed border-outline-variant/60 p-4 text-sm leading-relaxed text-on-surface-variant">
                  Todavía no tenemos horarios cargados para este día. Si sabés el de tu parroquia,{" "}
                  <Link href="/contacto" className="font-medium text-primary hover:underline">
                    contanos
                  </Link>{" "}
                  y lo sumamos.
                </p>
              ) : (
                <div className="mt-5 space-y-7">
                  {grupo.departamentos.map((d) => (
                    <div key={d.departamento}>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                        {d.departamento}
                      </h3>
                      <ul className="mt-2 divide-y divide-outline-variant/30 overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-low">
                        {d.lugares.map(({ lugar, misas: ms }) => (
                          <li key={lugar.id}>
                            <Link
                              href={`/capilla/${lugar.slug}`}
                              className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-surface-container"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block font-medium text-on-surface">{lugar.nombre}</span>
                                {ms.some((m) => m.observacion || m.tipo_actividad !== "Misa") && (
                                  <span className="mt-0.5 block text-xs text-on-surface-variant">
                                    {ms
                                      .map((m) => [m.tipo_actividad !== "Misa" ? m.tipo_actividad : "", m.observacion ?? ""].filter(Boolean).join(": "))
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </span>
                                )}
                              </span>
                              <span className="shrink-0 text-right font-semibold tabular-nums text-primary">
                                {ms.map((m) => m.hora.slice(0, 5)).join(" · ")} hs
                              </span>
                              <ChevronRight className="h-4 w-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <aside className="mt-14 rounded-2xl bg-surface-container-high p-6">
        <h2 className="text-lg font-semibold text-on-surface">¿Tu parroquia no aparece?</h2>
        <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">
          Los horarios los cargan voluntarios a medida que las parroquias los publican. Si conocés el
          horario de Nochebuena o Navidad de tu comunidad, avisanos y lo agregamos.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/contacto" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary hover:bg-primary/90">
            Enviar un horario
          </Link>
          <Link href="/capillas" className="inline-flex min-h-11 items-center rounded-lg border border-outline-variant px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-surface-container">
            Ver todas las capillas
          </Link>
        </div>
      </aside>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
