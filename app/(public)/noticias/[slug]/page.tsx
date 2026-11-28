import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { supabasePublic } from "@/lib/supabase-public";
import { SITE_URL } from "@/lib/site";
import { imagenPropia } from "@/lib/imagenes";
import { minutosDeLectura } from "@/lib/markdown";
import {
  COLUMNAS_LISTADO,
  SECCION_ETIQUETA,
  SECCION_LABEL,
  fechaPublicacion,
  type Articulo,
  type ArticuloListado,
} from "@/lib/noticias";
import { BackButton } from "@/app/components/back-button";
import { ShareButton } from "@/app/components/share-button";
import { Markdown } from "@/app/components/markdown";
import { TarjetaNota } from "../tarjeta-nota";

// Nota completa, servida desde caché; se revalida al publicar o editar.
export const revalidate = 3600;

export async function generateStaticParams() {
  const { data } = await supabasePublic.from("articulos").select("slug").eq("publicado", true);
  return (data ?? []).map((a) => ({ slug: a.slug as string }));
}

const getNota = cache(async (slug: string): Promise<Articulo | null> => {
  const { data } = await supabasePublic
    .from("articulos")
    .select("*")
    .eq("slug", slug)
    .eq("publicado", true)
    .maybeSingle();
  return (data as Articulo) ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const nota = await getNota(slug);
  if (!nota) return {};
  const foto = imagenPropia(nota.imagen_url);
  const description = nota.bajada.slice(0, 160) || undefined;
  return {
    title: nota.titulo,
    description,
    alternates: { canonical: `/noticias/${nota.slug}` },
    openGraph: {
      type: "article",
      title: nota.titulo,
      description,
      publishedTime: nota.publicado_at ?? undefined,
      images: foto ? [{ url: foto }] : [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
  };
}

export default async function NotaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const nota = await getNota(slug);
  if (!nota) notFound();

  const { data: relacionadas } = await supabasePublic
    .from("articulos")
    .select(COLUMNAS_LISTADO)
    .eq("publicado", true)
    .eq("seccion", nota.seccion)
    .neq("id", nota.id)
    .order("publicado_at", { ascending: false })
    .limit(2);

  const foto = imagenPropia(nota.imagen_url);
  const url = `${SITE_URL}/noticias/${nota.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": nota.seccion === "noticia" ? "NewsArticle" : "Article",
    headline: nota.titulo,
    description: nota.bajada || undefined,
    datePublished: nota.publicado_at,
    dateModified: nota.updated_at,
    image: foto ? [foto] : undefined,
    author: nota.autor ? { "@type": "Person", name: nota.autor } : { "@type": "Organization", name: "Misas Mendoza" },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: url,
  };

  return (
    <article className="mx-auto max-w-3xl px-5 py-8 md:px-6 md:py-10">
      <div className="flex items-center justify-between gap-3">
        <BackButton />
        <ShareButton title={nota.titulo} />
      </div>

      <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-primary">
        <Link href="/noticias" className="hover:underline">
          {SECCION_ETIQUETA[nota.seccion]}
        </Link>
        {nota.departamento && (
          <span className="font-medium normal-case tracking-normal text-on-surface-variant"> · {nota.departamento}</span>
        )}
      </p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight text-on-surface md:text-4xl">{nota.titulo}</h1>
      {nota.bajada && (
        <p className="mt-4 text-lg leading-relaxed text-on-surface-variant">{nota.bajada}</p>
      )}
      <p className="mt-4 text-sm text-on-surface-variant">
        {nota.autor && <span className="font-medium text-on-surface">{nota.autor} · </span>}
        {fechaPublicacion(nota.publicado_at)} · {minutosDeLectura(nota.cuerpo)} min de lectura
      </p>

      {foto && (
        <div className="relative mt-6 aspect-video overflow-hidden rounded-xl">
          <Image src={foto} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      )}

      <div className="mt-8">
        <Markdown fuente={nota.cuerpo} />
      </div>

      {nota.fuente_url && (
        <p className="mt-8 border-t border-outline-variant/40 pt-4 text-sm text-on-surface-variant">
          Fuente:{" "}
          <a
            href={nota.fuente_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            {(() => {
              try {
                return new URL(nota.fuente_url).host.replace(/^www\./, "");
              } catch {
                return "nota original";
              }
            })()}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </p>
      )}

      {relacionadas && relacionadas.length > 0 && (
        <section className="mt-12 border-t border-outline-variant/40 pt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            Más en {SECCION_LABEL[nota.seccion]}
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {(relacionadas as ArticuloListado[]).map((n) => (
              <TarjetaNota key={n.id} nota={n} />
            ))}
          </div>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </article>
  );
}
