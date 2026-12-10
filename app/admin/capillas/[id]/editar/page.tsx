"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { unstable_rethrow, useParams, useRouter } from "next/navigation";
import { Clock, Loader2, MapPin, Trash2 } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase";
import { DEPARTAMENTOS } from "@/lib/departamentos";
import imageCompression from "browser-image-compression";
import { actualizarCapilla, eliminarCapilla, solicitarBajaCapilla } from "../../actions";
import SolicitudBajaDialog from "@/app/components/solicitud-baja-dialog";
import { agruparPorDias } from "@/lib/misas-utils";
import { ImageUploader } from "@/app/components/image-uploader";
import { Breadcrumb } from "@/app/admin/components/breadcrumb";
import { CandleLoader } from "@/app/components/candle-loader";
import ConfirmDialog from "@/app/components/confirm-dialog";
import { exigirOk } from "@/lib/resultado";
import { useAvisoCambiosSinGuardar } from "@/hooks/useAvisoCambiosSinGuardar";
import { BuscadorUbicacion } from "@/app/components/buscador-ubicacion";

const LocationPicker = dynamic(
  () => import("@/app/components/location-picker"),
  { ssr: false },
);

const TIPOS_LUGAR = ["parroquia", "capilla", "santuario"];

type Lugar = {
  id: string;
  nombre: string;
  tipo: string;
  departamento: string;
  direccion: string;
  telefono?: string;
  email?: string;
  sitio_web?: string;
  horario_secretaria?: string;
  decanato?: string;
  descripcion?: string;
  imagen_url?: string;
  lat: number;
  lng: number;
  hay_confesiones: boolean;
  activo: boolean;
  notas_horarios?: string;
  recibe_caritas?: boolean;
  estado_verificacion?: string;
};

type HorarioRaw = {
  id: string;
  dia_semana: number | null;
  dia_mes: number | null;
  hora: string;
  temporada: string | null;
  tipo_actividad: string | null;
  reemplaza_dia: boolean | null;
};

const TEMPORADAS = ["Todo el año", "Invierno", "Verano"] as const;

/**
 * Resumen de solo lectura. Los horarios se editan en un solo lugar,
 * /admin/capillas/[id]/horarios: reemplazarlos desde este form borraba los
 * tipos de actividad y las misas mensuales.
 */
function ResumenHorarios({ horarios }: { horarios: HorarioRaw[] }) {
  if (horarios.length === 0) {
    return <p className="text-sm text-on-surface-variant">Esta capilla todavía no tiene horarios cargados.</p>;
  }
  const bloques = TEMPORADAS.map((t) => {
    const deTemporada = horarios.filter((h) => (h.temporada ?? "Todo el año") === t);
    const tipos = [...new Set(deTemporada.map((h) => h.tipo_actividad ?? "Misa"))].sort((a, b) =>
      a === "Misa" ? -1 : b === "Misa" ? 1 : a.localeCompare(b, "es"),
    );
    return {
      t,
      tipos: tipos.map((tipo) => {
        const delTipo = deTemporada.filter((h) => (h.tipo_actividad ?? "Misa") === tipo);
        return {
          tipo,
          grupos: agruparPorDias(delTipo),
          mensuales: delTipo.filter((h) => h.dia_mes != null).sort((a, b) => a.dia_mes! - b.dia_mes!),
        };
      }),
    };
  }).filter((b) => b.tipos.length > 0);

  return (
    <div className="space-y-4 text-sm">
      {bloques.map(({ t, tipos }) => (
        <div key={t}>
          {(bloques.length > 1 || t !== "Todo el año") && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{t}</p>
          )}
          <div className="space-y-2">
            {tipos.map(({ tipo, grupos, mensuales }) => (
              <div key={tipo}>
                {tipos.length > 1 && <p className="font-medium text-on-surface">{tipo}</p>}
                {grupos.map((g) => (
                  <p key={g.label} className="text-on-surface-variant">
                    <span className="text-on-surface">{g.label}:</span> {g.horas.join(" · ")}
                  </p>
                ))}
                {mensuales.map((h) => (
                  <p key={h.id} className="text-on-surface-variant">
                    <span className="text-on-surface">Día {h.dia_mes} de cada mes:</span> {h.hora.slice(0, 5)}
                    {h.reemplaza_dia && " (única misa de ese día)"}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function EditarCapillaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [isPending, startTransition] = useTransition();
  const [isDeleting, setIsDeleting] = useState(false);

  const [lugar, setLugar] = useState<Lugar | null>(null);
  const [horarios, setHorarios] = useState<HorarioRaw[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lat, setLat] = useState<number>(-32.8908);
  const [lng, setLng] = useState<number>(-68.8272);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [esEditor, setEsEditor] = useState(false);
  // Editor y admin de departamento solo operan en el suyo: el campo queda fijo.
  const [deptoFijo, setDeptoFijo] = useState<string | null>(null);
  const [rol, setRol] = useState<string>("editor");
  const [hayCambios, setHayCambios] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [pedirBaja, setPedirBaja] = useState(false);
  const [estadoVerif, setEstadoVerif] = useState<string>("sin_verificar");

  const marcarCambio = () => {
    if (!hayCambios) setHayCambios(true);
  };

  useAvisoCambiosSinGuardar(hayCambios);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data: perfil } = await supabase
        .from("perfiles")
        .select("rol, departamento_asignado")
        .eq("id", user.id)
        .maybeSingle();
      setEsEditor(perfil?.rol === "editor");
      const fijo = perfil && perfil.rol !== "super_admin" ? (perfil.departamento_asignado as string | null) : null;
      setDeptoFijo(fijo);
      setRol(perfil?.rol ?? "editor");
    })();
  }, []);

  const fetchLugar = useCallback(async () => {
    if (!id) {
      setError("ID de capilla inválido");
      setLoading(false);
      return;
    }
    const [{ data, error: err }, { data: horariosData }] = await Promise.all([
      supabase.from("lugares").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("horarios")
        .select("id, dia_semana, dia_mes, hora, temporada, tipo_actividad, reemplaza_dia")
        .eq("lugar_id", id)
        .order("dia_semana", { ascending: true }),
    ]);
    if (err) {
      setError(err.message);
    } else if (data) {
      const l = data as Lugar;
      setLugar(l);
      setLat(l.lat ?? -32.8908);
      setLng(l.lng ?? -68.8272);
      setEstadoVerif(l.estado_verificacion ?? "sin_verificar");
      if (l.imagen_url) setImagePreview(l.imagen_url);
      setError(null);
    } else {
      setError("No se encontró la capilla.");
    }
    if (horariosData) setHorarios(horariosData as HorarioRaw[]);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    // Initial data load on mount — fetchLugar manages its own loading/error state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchLugar();
  }, [fetchLugar]);

  function validar(formData: FormData): string | null {
    const nombre = ((formData.get("nombre") as string) ?? "").trim();
    const direccion = ((formData.get("direccion") as string) ?? "").trim();
    const departamento = formData.get("departamento") as string;
    const email = ((formData.get("email") as string) ?? "").trim();
    const sitio_web = ((formData.get("sitio_web") as string) ?? "").trim();

    if (!nombre) return "El nombre es obligatorio.";
    if (!direccion) return "La dirección es obligatoria.";
    if (!departamento) return "Seleccioná un departamento.";
    if (!lat || !lng) return "Marcá la ubicación en el mapa.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "El email no tiene un formato válido.";
    }
    if (sitio_web && sitio_web.length > 0 && !sitio_web.startsWith("http")) {
      return "El sitio web debe comenzar con http:// o https://";
    }
    return null;
  }

  async function handleSubmit(formData: FormData) {
    const errorValidacion = validar(formData);
    if (errorValidacion) {
      setError(errorValidacion);
      // El error se muestra junto a los botones: llevar la vista ahí, no arriba.
      requestAnimationFrame(() =>
        document.getElementById("form-error")?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      return;
    }
    startTransition(async () => {
      setError(null);
      formData.set("lat", String(lat));
      formData.set("lng", String(lng));

      if (imageFile) {
        const compressed = await imageCompression(imageFile, {
          maxSizeMB: 0.2,
          maxWidthOrHeight: 1280,
          useWebWorker: true,
        });
        const ext = imageFile.name.split(".").pop() ?? "jpg";
        const fileName = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("imagenes_capillas")
          .upload(fileName, compressed, { upsert: false });
        if (uploadError) {
          setError(`Error al subir la imagen: ${uploadError.message}`);
          return;
        }
        const { data: urlData } = supabase.storage
          .from("imagenes_capillas")
          .getPublicUrl(fileName);
        formData.set("imagen_url", urlData.publicUrl);
      } else if (!imagePreview) {
        formData.set("imagen_url", "");
      } else {
        formData.set("imagen_url", imagePreview);
      }

      try {
        exigirOk(await actualizarCapilla(id, formData));
        setHayCambios(false);
      } catch (e) {
        unstable_rethrow(e);
        setError(e instanceof Error ? e.message : "Error inesperado.");
      }
    });
  }

  async function handleSolicitarBaja(motivo: string) {
    setIsDeleting(true);
    setError(null);
    try {
      exigirOk(await solicitarBajaCapilla(id, motivo));
      router.push("/admin/capillas?enviado=baja");
    } catch (e) {
      setIsDeleting(false);
      setPedirBaja(false);
      setError(e instanceof Error ? e.message : "No se pudo enviar el pedido.");
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);
    try {
      exigirOk(await eliminarCapilla(id));
      router.push("/admin/capillas");
    } catch (e) {
      setIsDeleting(false);
      setConfirmarEliminar(false);
      setError(e instanceof Error ? e.message : "Error al eliminar");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <CandleLoader size="md" />
      </div>
    );
  }

  if (error && !lugar) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
        <p className="text-sm text-on-surface-variant">{error}</p>
        <Link href="/admin/capillas" className="text-sm font-medium text-primary hover:underline">Volver a capillas</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumb items={[
        { label: "Capillas", href: "/admin/capillas" },
        { label: lugar?.nombre ?? "Editar" },
      ]} />
      <div className="flex-1">
        <h1 className="text-xl font-semibold text-on-surface md:text-2xl">Editar capilla</h1>
        <p className="mt-0.5 text-sm text-on-surface-variant">Modificá los datos de la capilla.</p>
      </div>

      {esEditor && (
        <div className="mt-6 rounded-xl bg-secondary-container px-5 py-4 text-sm text-on-secondary-container">
          <strong>Modo editor:</strong> tus cambios se envían al administrador de tu departamento y se
          publican cuando los aprueba.
        </div>
      )}

      <form action={handleSubmit} onChange={marcarCambio} className="mt-6 space-y-6">
        <input type="hidden" name="estado_verificacion" value={estadoVerif} />

        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <h2 className="mb-4 text-base font-semibold text-on-surface">Información básica</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="nombre" className="text-sm font-medium text-on-surface">Nombre</label>
              <input id="nombre" name="nombre" type="text" required defaultValue={lugar?.nombre}
                placeholder="Ej: Parroquia Santiago Apóstol"
                onChange={marcarCambio}
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="tipo" className="text-sm font-medium text-on-surface">Tipo</label>
              <select id="tipo" name="tipo" required defaultValue={lugar?.tipo}
                onChange={marcarCambio}
                className="mt-1.5 block w-full appearance-none rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 pr-8 text-sm text-on-surface outline-none transition-colors focus:border-primary"
              >
                <option value="" disabled>Seleccioná...</option>
                {TIPOS_LUGAR.map((t) => (
                  <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="departamento" className="text-sm font-medium text-on-surface">Departamento</label>
              <select id="departamento" name="departamento" required defaultValue={lugar?.departamento}
                onChange={marcarCambio}
                className="mt-1.5 block w-full appearance-none rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 pr-8 text-sm text-on-surface outline-none transition-colors focus:border-primary"
              >
                <option value="" disabled>Seleccioná...</option>
                {(deptoFijo ? [deptoFijo] : DEPARTAMENTOS).map((d) => (<option key={d} value={d}>{d}</option>))}
              </select>
              {deptoFijo && (
                <p className="mt-1 text-xs text-on-surface-variant">Tu cuenta opera en {deptoFijo}.</p>
              )}
            </div>
            <div>
              <label htmlFor="decanato" className="text-sm font-medium text-on-surface">Decanato <span className="text-on-surface-variant font-normal">(opcional: la zona pastoral a la que pertenece)</span></label>
              <input id="decanato" name="decanato" type="text" defaultValue={lugar?.decanato ?? ""}
                placeholder="Ej: Decanato Centro"
                onChange={marcarCambio}
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5">
                <input
                  id="activo"
                  name="activo"
                  type="checkbox"
                  defaultChecked={lugar?.activo ?? true}
                  onChange={marcarCambio}
                  className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-on-surface">Visible en el sitio</span>
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <h2 className="mb-4 text-base font-semibold text-on-surface">Contacto</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="direccion" className="text-sm font-medium text-on-surface">Dirección</label>
              <input id="direccion" name="direccion" type="text" required defaultValue={lugar?.direccion}
                placeholder="Ej: Av. San Martín 1234, Ciudad"
                onChange={marcarCambio}
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="telefono" className="text-sm font-medium text-on-surface">Teléfono <span className="text-on-surface-variant font-normal">(opcional)</span></label>
              <input id="telefono" name="telefono" type="text" defaultValue={lugar?.telefono ?? ""}
                placeholder="Ej: 261 123-4567"
                onChange={marcarCambio}
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium text-on-surface">Email <span className="text-on-surface-variant font-normal">(opcional)</span></label>
              <input id="email" name="email" type="email" defaultValue={lugar?.email ?? ""}
                placeholder="secretaria@ejemplo.com"
                onChange={marcarCambio}
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="sitio_web" className="text-sm font-medium text-on-surface">Sitio web <span className="text-on-surface-variant font-normal">(opcional)</span></label>
              <input id="sitio_web" name="sitio_web" type="url" defaultValue={lugar?.sitio_web ?? ""}
                placeholder="https://ejemplo.com"
                onChange={marcarCambio}
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="horario_secretaria" className="text-sm font-medium text-on-surface">Horario de secretaría <span className="text-on-surface-variant font-normal">(opcional)</span></label>
              <input id="horario_secretaria" name="horario_secretaria" type="text" defaultValue={lugar?.horario_secretaria ?? ""}
                placeholder="Ej: Lun a Vie 9-13 y 16-20"
                onChange={marcarCambio}
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5">
                <input
                  id="hay_confesiones"
                  name="hay_confesiones"
                  type="checkbox"
                  defaultChecked={lugar?.hay_confesiones}
                  onChange={marcarCambio}
                  className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-on-surface">¿Hay confesiones disponibles?</span>
              </label>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5">
                <input
                  id="recibe_caritas"
                  name="recibe_caritas"
                  type="checkbox"
                  defaultChecked={lugar?.recibe_caritas}
                  onChange={marcarCambio}
                  className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-on-surface">Recibe donaciones para Cáritas</span>
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <h2 className="mb-4 text-base font-semibold text-on-surface">Información y foto</h2>
          <div className="grid gap-5">
            <div>
              <label htmlFor="descripcion" className="text-sm font-medium text-on-surface">Información para los visitantes</label>
              <p className="mt-0.5 text-xs text-on-surface-variant">Se muestra en la ficha de la capilla. Por ejemplo: horarios de confesiones o de adoración, catequesis, grupos, a qué parroquia pertenece.</p>
              <textarea id="descripcion" name="descripcion" rows={4} defaultValue={lugar?.descripcion ?? ""}
                placeholder="Ej: Confesiones 30 minutos antes de cada misa. Adoración: jueves de 18 a 19."
                onChange={marcarCambio}
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary resize-y"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-on-surface">
                Imagen <span className="font-normal text-on-surface-variant">(opcional)</span>
              </label>
              <ImageUploader
                value={imagePreview}
                onChange={(file, preview) => { setImageFile(file); setImagePreview(preview); marcarCambio(); }}
                aspect={768 / 288}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-on-surface">Horarios</h2>
            <Link
              href={`/admin/capillas/${id}/horarios`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <Clock className="h-4 w-4" />
              {horarios.length ? "Editar horarios" : "Cargar horarios"}
            </Link>
          </div>
          <ResumenHorarios horarios={horarios} />
          <div className="mt-5">
            <label htmlFor="notas_horarios" className="text-sm font-medium text-on-surface">
              Notas internas sobre los horarios <span className="font-normal text-on-surface-variant">(opcional; no se muestran en el sitio)</span>
            </label>
            <textarea
              id="notas_horarios"
              name="notas_horarios"
              rows={3}
              defaultValue={lugar?.notas_horarios ?? ""}
              placeholder="Ej: En verano se agrega una misa a las 20:30 los sábados. En invierno se suspende la misa de las 7:00..."
              onChange={marcarCambio}
              className="mt-1.5 block w-full resize-y rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
            />
          </div>
        </section>

        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <h2 className="mb-4 text-base font-semibold text-on-surface">Ubicación</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-4 md:col-span-2">
              <p className="text-sm text-on-surface-variant">Hacé clic en el mapa para ajustar la ubicación.</p>
              <BuscadorUbicacion
                sugerencia={lugar ? `${lugar.direccion}, ${lugar.departamento}` : undefined}
                onUbicar={(newLat, newLng) => { setLat(newLat); setLng(newLng); marcarCambio(); }}
              />
              <LocationPicker lat={lat} lng={lng} centrarEnPunto zoom={15} onChange={(newLat, newLng) => { setLat(newLat); setLng(newLng); marcarCambio(); }} />
            </div>
            <div>
              <label htmlFor="lat_input" className="text-sm font-medium text-on-surface">Latitud</label>
              <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-primary/60" />
                <input id="lat_input" type="number" step="any" readOnly value={lat}
                  className="w-full bg-transparent text-sm text-on-surface outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="lng_input" className="text-sm font-medium text-on-surface">Longitud</label>
              <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-primary/60" />
                <input id="lng_input" type="number" step="any" readOnly value={lng}
                  className="w-full bg-transparent text-sm text-on-surface outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {(rol === "super_admin" || rol === "admin_departamento") && (
          <div className="border-t border-outline-variant/20 pt-6 mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-3">
              Estado de verificación
            </h3>
            <div className="flex flex-col gap-2">
              {[
                {
                  value: "sin_verificar",
                  label: "Sin verificar",
                  desc: "Datos importados, pendientes de confirmación",
                  color: "border-outline-variant/30 text-on-surface-variant",
                },
                {
                  value: "en_revision",
                  label: "En revisión",
                  desc: "Un voluntario está revisando los datos",
                  color: "border-[var(--color-season-summer-text)]/40 text-[var(--color-season-summer-text)]",
                },
                {
                  value: "verificada",
                  label: "Verificada ✓",
                  desc: "Datos confirmados con la parroquia",
                  color: "border-primary/40 text-primary",
                },
              ].map(({ value, label, desc, color }) => (
                <label
                  key={value}
                  className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-all ${
                    estadoVerif === value
                      ? `${color} bg-surface-container`
                      : "border-outline-variant/20 text-on-surface-variant hover:border-outline-variant/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="estado_verificacion_radio"
                    value={value}
                    checked={estadoVerif === value}
                    onChange={() => { setEstadoVerif(value); marcarCambio(); }}
                    className="mt-0.5 accent-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs opacity-70 mt-0.5">{desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div id="form-error" role="alert" className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">{error}</div>
        )}

        <div className="flex items-center gap-3 pt-2 pb-6">
          <Link
            href="/admin/capillas"
            className="flex-1 rounded-lg border border-outline-variant px-4 py-2.5 text-center text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container disabled:opacity-50"
          >
            {isPending ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Guardando...</>
            ) : (
              esEditor ? "Enviar para aprobación" : "Guardar cambios"
            )}
          </button>
          <button
            type="button"
            onClick={() => (esEditor ? setPedirBaja(true) : setConfirmarEliminar(true))}
            disabled={isDeleting}
            className="flex items-center justify-center gap-2 rounded-lg border border-error px-4 py-2.5 text-sm font-medium text-error transition-colors hover:bg-error-container disabled:opacity-50"
          >
            {isDeleting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Eliminando...</>
            ) : (
              <><Trash2 className="h-4 w-4" /> {esEditor ? "Solicitar baja" : "Eliminar"}</>
            )}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmarEliminar}
        title="Eliminar capilla"
        message={`"${lugar?.nombre ?? ""}" se va a borrar junto con todos sus horarios, y no se puede deshacer. Si solo querés sacarla del sitio por un tiempo, desmarcá "Visible en el sitio" y guardá.`}
        loading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmarEliminar(false)}
      />

      <SolicitudBajaDialog
        open={pedirBaja}
        loading={isDeleting}
        onConfirm={handleSolicitarBaja}
        onCancel={() => setPedirBaja(false)}
      />
    </div>
  );
}
