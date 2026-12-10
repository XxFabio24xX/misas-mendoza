"use client";

import { useEffect, useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { Loader2, MapPin } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { crearCapilla } from "../actions";
import { HorariosGrid } from "@/app/components/horarios-grid";
import { ImageUploader } from "@/app/components/image-uploader";
import { supabase } from "@/lib/supabase";
import { DEPARTAMENTOS } from "@/lib/departamentos";
import imageCompression from "browser-image-compression";
import { Breadcrumb } from "@/app/admin/components/breadcrumb";
import { exigirOk } from "@/lib/resultado";
import { useAvisoCambiosSinGuardar } from "@/hooks/useAvisoCambiosSinGuardar";
import { BuscadorUbicacion } from "@/app/components/buscador-ubicacion";

const LocationPicker = dynamic(
  () => import("@/app/components/location-picker"),
  { ssr: false },
);

const TIPOS_LUGAR = ["parroquia", "capilla", "santuario"];

export default function NuevaCapillaPage() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sucio, setSucio] = useState(false);
  // El pin arranca en el centro de Mendoza: hay que moverlo a propósito.
  const [pinUbicado, setPinUbicado] = useState(false);
  useAvisoCambiosSinGuardar(sucio);
  const [lat, setLat] = useState<number>(-32.8908);
  const [lng, setLng] = useState<number>(-68.8272);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [esEditor, setEsEditor] = useState(false);
  // Editor y admin de departamento solo operan en el suyo: el campo queda fijo.
  const [deptoFijo, setDeptoFijo] = useState<string | null>(null);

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
    })();
  }, []);

  function validar(formData: FormData): string | null {
    const nombre = ((formData.get("nombre") as string) ?? "").trim();
    const direccion = ((formData.get("direccion") as string) ?? "").trim();
    const departamento = formData.get("departamento") as string;
    const email = ((formData.get("email") as string) ?? "").trim();
    const sitio_web = ((formData.get("sitio_web") as string) ?? "").trim();

    if (!nombre) return "El nombre es obligatorio.";
    if (!direccion) return "La dirección es obligatoria.";
    if (!departamento) return "Seleccioná un departamento.";
    if (!pinUbicado || !lat || !lng) return "Marcá en el mapa dónde está la capilla: tocá el lugar o arrastrá el pin.";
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
      }

      try {
        exigirOk(await crearCapilla(formData));
      } catch (e) {
        unstable_rethrow(e);
        setError(e instanceof Error ? e.message : "Error inesperado.");
      }
    });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumb items={[
        { label: "Capillas", href: "/admin/capillas" },
        { label: "Nueva capilla" },
      ]} />
      <div>
        <h1 className="text-xl font-semibold text-on-surface md:text-2xl">Nueva capilla</h1>
        <p className="mt-0.5 text-sm text-on-surface-variant">Registrá una nueva capilla, parroquia o santuario.</p>
      </div>

      {esEditor && (
        <div className="mb-6 rounded-xl bg-secondary-container px-5 py-4 text-sm text-on-secondary-container">
          <strong>Modo editor:</strong> esta alta se enviará al administrador de tu departamento
          para su aprobación antes de publicarse.
        </div>
      )}

      <form action={handleSubmit} onChange={() => setSucio(true)} className="mt-6 space-y-8">
        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <h2 className="mb-4 text-base font-semibold text-on-surface">Información básica</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="nombre" className="text-sm font-medium text-on-surface">Nombre</label>
              <input id="nombre" name="nombre" type="text" required
                placeholder="Ej: Parroquia Santiago Apóstol"
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="tipo" className="text-sm font-medium text-on-surface">Tipo</label>
              <select id="tipo" name="tipo" required defaultValue=""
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
              <select key={deptoFijo ?? "todos"} id="departamento" name="departamento" required defaultValue={deptoFijo ?? ""}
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
              <input id="decanato" name="decanato" type="text"
                placeholder="Ej: Decanato Centro"
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5">
                <input
                  id="activo"
                  name="activo"
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-on-surface">Activo</span>
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <h2 className="mb-4 text-base font-semibold text-on-surface">Contacto</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="direccion" className="text-sm font-medium text-on-surface">Dirección</label>
              <input id="direccion" name="direccion" type="text" required
                placeholder="Ej: Av. San Martín 1234, Ciudad"
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="telefono" className="text-sm font-medium text-on-surface">Teléfono <span className="text-on-surface-variant font-normal">(opcional)</span></label>
              <input id="telefono" name="telefono" type="text"
                placeholder="Ej: 261 123-4567"
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium text-on-surface">Email <span className="text-on-surface-variant font-normal">(opcional)</span></label>
              <input id="email" name="email" type="email"
                placeholder="secretaria@ejemplo.com"
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="sitio_web" className="text-sm font-medium text-on-surface">Sitio web <span className="text-on-surface-variant font-normal">(opcional)</span></label>
              <input id="sitio_web" name="sitio_web" type="url"
                placeholder="https://ejemplo.com"
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="horario_secretaria" className="text-sm font-medium text-on-surface">Horario de secretaría <span className="text-on-surface-variant font-normal">(opcional)</span></label>
              <input id="horario_secretaria" name="horario_secretaria" type="text"
                placeholder="Ej: Lun a Vie 9-13 y 16-20"
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5">
                <input
                  id="hay_confesiones"
                  name="hay_confesiones"
                  type="checkbox"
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
              <textarea id="descripcion" name="descripcion" rows={4}
                placeholder="Ej: Confesiones 30 minutos antes de cada misa. Adoración: jueves de 18 a 19."
                className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary resize-y"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-on-surface">
                Imagen <span className="font-normal text-on-surface-variant">(opcional)</span>
              </label>
              <ImageUploader
                value={imagePreview}
                onChange={(file, preview) => { setImageFile(file); setImagePreview(preview); setSucio(true); }}
                aspect={768 / 288}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <h2 className="mb-4 text-base font-semibold text-on-surface">Horarios de Misas</h2>
          <p className="mb-4 text-sm text-on-surface-variant">
            Agregá los horarios de misas de esta capilla. Podés agregar más horarios después desde el panel de horarios.
          </p>
          <HorariosGrid />
          <div className="mt-5">
            <label htmlFor="notas_horarios" className="text-sm font-medium text-on-surface">
              Notas internas sobre los horarios <span className="font-normal text-on-surface-variant">(opcional; no se muestran en el sitio)</span>
            </label>
            <textarea
              id="notas_horarios"
              name="notas_horarios"
              rows={3}
              placeholder="Ej: En verano se agrega una misa a las 20:30 los sábados. En invierno se suspende la misa de las 7:00..."
              className="mt-1.5 block w-full resize-y rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
            />
          </div>
        </section>

        <section className="rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
          <h2 className="mb-4 text-base font-semibold text-on-surface">Ubicación</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-4 md:col-span-2">
              <p className={`text-sm ${pinUbicado ? "text-on-surface-variant" : "font-medium text-on-surface"}`}>
                {pinUbicado ? "Ubicación marcada. Podés ajustarla arrastrando el pin." : "Tocá el mapa donde está la capilla (obligatorio)."}
              </p>
              <BuscadorUbicacion onUbicar={(newLat, newLng) => { setLat(newLat); setLng(newLng); setPinUbicado(true); setSucio(true); }} />
              <LocationPicker lat={lat} lng={lng} onChange={(newLat, newLng) => { setLat(newLat); setLng(newLng); setPinUbicado(true); setSucio(true); }} />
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
              "Guardar capilla"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
