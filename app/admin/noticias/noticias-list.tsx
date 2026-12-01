"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Newspaper, Pencil, Search, Star, Trash2 } from "lucide-react";
import ConfirmDialog from "@/app/components/confirm-dialog";
import { normalizeText } from "@/lib/misas-utils";
import { SECCION_ETIQUETA, fechaPublicacion, type Seccion } from "@/lib/noticias";
import { eliminarNota } from "./actions";

export type NotaPanel = {
  id: string;
  slug: string;
  titulo: string;
  seccion: Seccion;
  departamento: string | null;
  publicado: boolean;
  destacado: boolean;
  publicado_at: string | null;
  updated_at: string;
};

export function NoticiasList({ notas, esEditor = false }: { notas: NotaPanel[]; esEditor?: boolean }) {
  const router = useRouter();
  const [busqueda, setBusqueda] = useState("");
  const [aBorrar, setABorrar] = useState<NotaPanel | null>(null);
  const [borrando, setBorrando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const visibles = useMemo(
    () => (busqueda.trim() ? notas.filter((n) => normalizeText(n.titulo).includes(normalizeText(busqueda))) : notas),
    [notas, busqueda],
  );

  async function borrar() {
    if (!aBorrar) return;
    setBorrando(true);
    const res = await eliminarNota(aBorrar.id);
    setBorrando(false);
    setABorrar(null);
    if (res.error) setAviso(res.error);
    else if (res.enviado) setAviso("Pedido de baja enviado para aprobación.");
    else setAviso(null);
    router.refresh();
  }

  return (
    <>
      <div className="mt-6 flex items-center gap-2 border-b border-outline-variant px-1 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-on-surface-variant" />
        <input
          type="text"
          placeholder="Buscar por título..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="flex-1 bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant/50"
        />
      </div>

      {aviso && (
        <p role="status" className="mt-4 rounded-lg bg-secondary-container px-4 py-3 text-sm text-on-secondary-container">
          {aviso}
        </p>
      )}

      {visibles.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-xl bg-surface-container-low py-12 text-center">
          <Newspaper className="h-8 w-8 text-on-surface-variant/50" />
          <p className="text-sm text-on-surface-variant">
            {notas.length === 0 ? "Todavía no hay notas. Escribí la primera." : "No hay notas con ese título."}
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {visibles.map((n) => (
            <li key={n.id} className="flex flex-col gap-3 rounded-xl bg-secondary-container p-4 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold uppercase tracking-wider text-primary">{SECCION_ETIQUETA[n.seccion]}</span>
                  <span className={`rounded-full px-2 py-0.5 font-medium ${n.publicado ? "bg-primary/10 text-primary" : "bg-surface-container-highest text-on-surface-variant"}`}>
                    {n.publicado ? "Publicada" : "Borrador"}
                  </span>
                  {n.destacado && (
                    <span className="inline-flex items-center gap-1 text-on-surface-variant">
                      <Star className="h-3 w-3" /> Destacada
                    </span>
                  )}
                  <span className="text-on-surface-variant">{n.departamento ?? "Toda la arquidiócesis"}</span>
                </p>
                <p className="mt-1 font-medium text-on-surface">{n.titulo}</p>
                {n.publicado_at && (
                  <p className="mt-0.5 text-xs text-on-surface-variant">Publicada el {fechaPublicacion(n.publicado_at)}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {n.publicado && (
                  <a href={`/noticias/${n.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`Ver "${n.titulo}" en el sitio`}
                    className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <Link href={`/admin/noticias/${n.id}/editar`} aria-label={`Editar "${n.titulo}"`}
                  className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary">
                  <Pencil className="h-4 w-4" />
                </Link>
                <button type="button" onClick={() => setABorrar(n)} aria-label={`Eliminar "${n.titulo}"`}
                  className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-error-container hover:text-on-error-container">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={aBorrar !== null}
        title={esEditor ? "Pedir que se quite la nota" : "Eliminar nota"}
        message={
          esEditor
            ? `"${aBorrar?.titulo ?? ""}" se quita cuando un administrador apruebe tu pedido.`
            : `Se va a eliminar "${aBorrar?.titulo ?? ""}". Esta acción no se puede deshacer.`
        }
        confirmLabel={esEditor ? "Enviar pedido" : "Eliminar"}
        variant={esEditor ? "primario" : "peligro"}
        loadingLabel={esEditor ? "Enviando..." : "Eliminando..."}
        loading={borrando}
        onConfirm={borrar}
        onCancel={() => setABorrar(null)}
      />
    </>
  );
}
