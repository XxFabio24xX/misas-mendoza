import Image from "next/image";
import Link from "next/link";
import { imagenPropia } from "@/lib/imagenes";
import { SECCION_ETIQUETA, fechaPublicacion, type ArticuloListado } from "@/lib/noticias";

/** Tarjeta de una nota en la portada. `grande` = la nota destacada de arriba. */
export function TarjetaNota({ nota, grande = false }: { nota: ArticuloListado; grande?: boolean }) {
  const foto = imagenPropia(nota.imagen_url);
  return (
    <article className={`group overflow-hidden rounded-xl bg-surface-container-low ${grande ? "md:grid md:grid-cols-5" : "flex flex-col"}`}>
      {foto && (
        <Link
          href={`/noticias/${nota.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className={`relative block overflow-hidden ${grande ? "aspect-video md:col-span-3 md:aspect-auto md:min-h-72" : "aspect-video"}`}
        >
          <Image
            src={foto}
            alt=""
            fill
            sizes={grande ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 33vw, 100vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            priority={grande}
          />
        </Link>
      )}
      <div className={`flex flex-1 flex-col p-5 ${grande ? `md:p-7 ${foto ? "md:col-span-2" : "md:col-span-5"}` : ""}`}>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {SECCION_ETIQUETA[nota.seccion]}
          {nota.departamento && <span className="font-medium normal-case tracking-normal text-on-surface-variant"> · {nota.departamento}</span>}
        </p>
        <h3 className={`mt-2 font-semibold text-on-surface ${grande ? "text-2xl md:text-3xl" : "text-lg"}`}>
          <Link href={`/noticias/${nota.slug}`} className="hover:underline">
            {nota.titulo}
          </Link>
        </h3>
        {nota.bajada && (
          <p className={`mt-2 leading-relaxed text-on-surface-variant ${grande ? "text-base" : "line-clamp-3 text-sm"}`}>
            {nota.bajada}
          </p>
        )}
        <p className="mt-auto pt-4 text-xs text-on-surface-variant">
          {fechaPublicacion(nota.publicado_at)}
          {nota.autor && <> · {nota.autor}</>}
        </p>
      </div>
    </article>
  );
}
