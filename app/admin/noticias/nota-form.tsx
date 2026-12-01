"use client";

import { useRef, useState, useTransition } from "react";
import { Bold, Heading2, Italic, Link2, List, Quote } from "lucide-react";
import { aplicarFormato, type Formato } from "@/lib/markdown-edicion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { DEPARTAMENTOS } from "@/lib/departamentos";
import { SECCIONES, SECCION_ETIQUETA, type Articulo } from "@/lib/noticias";
import { ImageUploader } from "@/app/components/image-uploader";
import { Markdown } from "@/app/components/markdown";
import { useAvisoCambiosSinGuardar } from "@/hooks/useAvisoCambiosSinGuardar";

type Rol = "super_admin" | "admin_departamento" | "editor";
type Resultado = { error?: string; enviado?: boolean };

const INPUT =
  "mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary";

const AYUDA_MARKDOWN = "Elegí un texto y tocá un botón para darle formato. Mirá cómo queda en «Vista previa».";

const BOTONES_FORMATO: { formato: Formato; etiqueta: string; Icono: typeof Bold }[] = [
  { formato: "subtitulo", etiqueta: "Subtítulo", Icono: Heading2 },
  { formato: "negrita", etiqueta: "Negrita", Icono: Bold },
  { formato: "cursiva", etiqueta: "Cursiva", Icono: Italic },
  { formato: "lista", etiqueta: "Lista", Icono: List },
  { formato: "cita", etiqueta: "Cita", Icono: Quote },
  { formato: "link", etiqueta: "Link", Icono: Link2 },
];

export function NotaForm({
  nota,
  rol,
  departamentoAsignado,
  guardar,
}: {
  nota?: Articulo;
  rol: Rol;
  departamentoAsignado: string | null;
  guardar: (formData: FormData) => Promise<Resultado>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sucio, setSucio] = useState(false);
  useAvisoCambiosSinGuardar(sucio);
  const [cuerpo, setCuerpo] = useState(nota?.cuerpo ?? "");
  const cuerpoRef = useRef<HTMLTextAreaElement>(null);

  function formatear(formato: Formato) {
    const el = cuerpoRef.current;
    if (!el) return;
    const r = aplicarFormato(cuerpo, el.selectionStart, el.selectionEnd, formato);
    setCuerpo(r.texto);
    setSucio(true);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(r.inicio, r.fin);
    });
  }
  const [vista, setVista] = useState<"escribir" | "vista">("escribir");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(nota?.imagen_url ?? null);

  const esEditor = rol === "editor";
  const departamentos = rol === "super_admin" ? DEPARTAMENTOS : DEPARTAMENTOS.filter((d) => d === departamentoAsignado);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      formData.set("cuerpo", cuerpo);
      if (imageFile) {
        const comprimida = await imageCompression(imageFile, { maxSizeMB: 0.3, maxWidthOrHeight: 1600, useWebWorker: true });
        const ruta = `noticias/${crypto.randomUUID()}.jpg`;
        const { error: uploadError } = await supabase.storage
          .from("imagenes_capillas")
          .upload(ruta, comprimida, { upsert: false, contentType: "image/jpeg" });
        if (uploadError) {
          setError(`Error al subir la imagen: ${uploadError.message}`);
          return;
        }
        formData.set("imagen_url", supabase.storage.from("imagenes_capillas").getPublicUrl(ruta).data.publicUrl);
      } else {
        formData.set("imagen_url", imagePreview ?? "");
      }

      const res = await guardar(formData);
      if (res.error) {
        setError(res.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      router.push(res.enviado ? "/admin/noticias?enviado=1" : "/admin/noticias");
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} onChange={() => setSucio(true)} className="mt-6 space-y-5">
      {esEditor && (
        <div className="rounded-xl bg-secondary-container px-5 py-4 text-sm text-on-secondary-container">
          <strong>Modo editor:</strong> la nota se publica cuando la apruebe el administrador de tu departamento.
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="titulo" className="text-sm font-medium text-on-surface">Título</label>
        <input id="titulo" name="titulo" required maxLength={200} defaultValue={nota?.titulo}
          placeholder="Ej: Cómo armar la corona de Adviento" className={INPUT} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="seccion" className="text-sm font-medium text-on-surface">Sección</label>
          <select id="seccion" name="seccion" required defaultValue={nota?.seccion ?? "noticia"} className={`${INPUT} appearance-none pr-8`}>
            {SECCIONES.map((s) => (
              <option key={s} value={s}>{SECCION_ETIQUETA[s]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="departamento" className="text-sm font-medium text-on-surface">Departamento</label>
          <select id="departamento" name="departamento"
            defaultValue={nota ? (nota.departamento ?? "") : rol === "super_admin" ? "" : (departamentoAsignado ?? "")}
            className={`${INPUT} appearance-none pr-8`}>
            {rol === "super_admin" && <option value="">Toda la arquidiócesis</option>}
            {departamentos.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="bajada" className="text-sm font-medium text-on-surface">
          Bajada <span className="font-normal text-on-surface-variant">(resumen de 1 o 2 oraciones que aparece en la portada)</span>
        </label>
        <textarea id="bajada" name="bajada" rows={2} maxLength={400} defaultValue={nota?.bajada}
          className={`${INPUT} resize-y`} />
      </div>

      <div>
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="cuerpo" className="text-sm font-medium text-on-surface">Texto de la nota</label>
          <div className="flex gap-1 rounded-lg bg-surface-container p-1 text-xs font-medium" role="tablist">
            {(["escribir", "vista"] as const).map((v) => (
              <button key={v} type="button" role="tab" aria-selected={vista === v} onClick={() => setVista(v)}
                className={`rounded-md px-3 py-1 transition-colors ${vista === v ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}>
                {v === "escribir" ? "Escribir" : "Vista previa"}
              </button>
            ))}
          </div>
        </div>
        {vista === "escribir" ? (
          <>
            <div role="toolbar" aria-label="Formato del texto" className="mt-1.5 flex flex-wrap gap-1 rounded-t-lg border border-b-0 border-outline-variant bg-surface-container p-1">
              {BOTONES_FORMATO.map(({ formato, etiqueta, Icono }) => (
                <button
                  key={formato}
                  type="button"
                  onClick={() => formatear(formato)}
                  aria-label={etiqueta}
                  title={etiqueta}
                  className="flex h-10 w-10 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
                >
                  <Icono className="h-4 w-4" />
                </button>
              ))}
            </div>
            <textarea id="cuerpo" ref={cuerpoRef} rows={16} value={cuerpo} onChange={(e) => setCuerpo(e.target.value)}
              className={`${INPUT} mt-0! rounded-t-none resize-y leading-relaxed`} />
            <p className="mt-1.5 text-xs text-on-surface-variant">{AYUDA_MARKDOWN}</p>
          </>
        ) : (
          <div className="mt-1.5 min-h-40 rounded-lg border border-outline-variant bg-surface-container-lowest p-5">
            {cuerpo.trim() ? <Markdown fuente={cuerpo} /> : <p className="text-sm text-on-surface-variant">Todavía no hay texto.</p>}
          </div>
        )}
      </div>

      <div>
        <span className="text-sm font-medium text-on-surface">
          Imagen <span className="font-normal text-on-surface-variant">(opcional)</span>
        </span>
        <div className="mt-1.5">
          <ImageUploader value={imagePreview} aspect={16 / 9}
            onChange={(file, preview) => { setImageFile(file); setImagePreview(preview); setSucio(true); }} />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="autor" className="text-sm font-medium text-on-surface">
            Autor <span className="font-normal text-on-surface-variant">(opcional)</span>
          </label>
          <input id="autor" name="autor" maxLength={120} defaultValue={nota?.autor ?? ""}
            placeholder="Ej: P. Juan Pérez" className={INPUT} />
        </div>
        <div>
          <label htmlFor="fuente_url" className="text-sm font-medium text-on-surface">
            Link a la fuente <span className="font-normal text-on-surface-variant">(si la noticia sale de otro sitio)</span>
          </label>
          <input id="fuente_url" name="fuente_url" type="url" maxLength={500} defaultValue={nota?.fuente_url ?? ""}
            placeholder="https://arquimendoza.org.ar/…" className={INPUT} />
        </div>
      </div>
      <p className="-mt-2 text-xs text-on-surface-variant">
        Si la noticia viene de otro sitio, escribila con tus palabras y poné el link: no copies el texto original.
      </p>

      <div className="space-y-3 rounded-xl border border-outline-variant/50 p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="publicado" defaultChecked={nota ? nota.publicado : true}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-primary" />
          <span>
            <span className="block text-sm font-medium text-on-surface">Publicar</span>
            <span className="block text-xs text-on-surface-variant">Si está desmarcado, queda como borrador y no se ve en el sitio.</span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="destacado" defaultChecked={nota?.destacado ?? false}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-primary" />
          <span>
            <span className="block text-sm font-medium text-on-surface">Destacar en la portada</span>
            <span className="block text-xs text-on-surface-variant">Aparece grande arriba de todo (si hay varias, la más reciente).</span>
          </span>
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Link href="/admin/noticias"
          className="flex-1 rounded-lg border border-outline-variant px-4 py-2.5 text-center text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container">
          Cancelar
        </Link>
        <button type="submit" disabled={isPending}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container disabled:opacity-50">
          {isPending ? (<><Loader2 className="h-4 w-4 animate-spin" /> Guardando…</>) : esEditor ? "Enviar para aprobación" : "Guardar nota"}
        </button>
      </div>
    </form>
  );
}
