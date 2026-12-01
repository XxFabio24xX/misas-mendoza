import type { Metadata } from "next";
import { supabasePublic } from "@/lib/supabase-public";
import { SITE_URL } from "@/lib/site";
import { COLUMNAS_LISTADO, type ArticuloListado } from "@/lib/noticias";
import { Portada } from "./portada";
import { HoyEnLaIglesia } from "./hoy-en-la-iglesia";
import { Agenda, type EventoAgenda } from "./agenda";

// Portada del diario. Se sirve desde caché y se revalida al publicar (ver
// app/admin/noticias/actions.ts). Todo lo que depende de la fecha de hoy
// (día litúrgico, avisos, qué actividades ya pasaron) se resuelve en el
// navegador.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Noticias de la Iglesia en Mendoza",
  description:
    "Noticias, reflexiones, liturgia y agenda de actividades de las parroquias y capillas de Mendoza.",
  alternates: { canonical: "/noticias" },
  openGraph: {
    title: "Noticias de la Iglesia en Mendoza",
    description: "Noticias, reflexiones, liturgia y agenda de la comunidad católica de Mendoza.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
};

async function cargar() {
  // Ventana amplia hacia atrás: el navegador oculta lo que ya terminó.
  const desde = new Date(Date.now() - 30 * 86_400_000).toISOString();
  return Promise.all([
    supabasePublic
      .from("articulos")
      .select(COLUMNAS_LISTADO)
      .eq("publicado", true)
      .order("publicado_at", { ascending: false })
      .limit(40),
    supabasePublic
      .from("eventos")
      .select("id, slug, titulo, tipo, fecha_inicio, fecha_fin, ubicacion, lugares(nombre)")
      .eq("activo", true)
      .or(`fecha_fin.gte.${desde},and(fecha_fin.is.null,fecha_inicio.gte.${desde})`)
      .order("fecha_inicio", { ascending: true })
      .limit(30),
  ]);
}

export default async function NoticiasPage() {
  const [{ data: notas }, { data: eventos }] = await cargar();
  const lista = (notas ?? []) as ArticuloListado[];
  const slugsLiturgia = lista.filter((n) => n.seccion === "liturgia").map((n) => n.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Noticias de la Iglesia en Mendoza",
    url: `${SITE_URL}/noticias`,
    hasPart: lista.slice(0, 20).map((n) => ({
      "@type": "NewsArticle",
      headline: n.titulo,
      url: `${SITE_URL}/noticias/${n.slug}`,
      datePublished: n.publicado_at,
    })),
  };

  return (
    <div className="mx-auto max-w-280 px-5 py-8 md:px-6 md:py-10">
      <header className="border-b border-outline-variant/50 pb-5">
        <h1 className="text-2xl font-semibold text-on-surface md:text-3xl">Noticias</h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Lo que pasa en la Iglesia de Mendoza: noticias, reflexiones, liturgia y agenda.
        </p>
      </header>

      {/* Celular: Hoy → notas → agenda. Escritorio: notas a la izquierda y
          Hoy + agenda en la columna derecha. */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-2 lg:row-start-1">
          <HoyEnLaIglesia slugsLiturgia={slugsLiturgia} />
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <Portada notas={lista} />
        </div>
        <div className="self-start lg:col-start-2 lg:row-start-2">
          <Agenda eventos={(eventos ?? []) as unknown as EventoAgenda[]} slugsLiturgia={slugsLiturgia} />
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
