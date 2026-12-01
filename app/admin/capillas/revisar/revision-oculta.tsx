"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ExternalLink, Loader2, MapPin, Phone, Save } from "lucide-react";
import { agruparPorDias } from "@/lib/misas-utils";
import { revisarCapillaOculta } from "../actions";
import { useAvisoCambiosSinGuardar } from "@/hooks/useAvisoCambiosSinGuardar";
import ConfirmDialog from "@/app/components/confirm-dialog";
import { exigirOk } from "@/lib/resultado";
import { BuscadorUbicacion } from "@/app/components/buscador-ubicacion";

// Leaflet toca window al importarse: siempre sin SSR.
const LocationPicker = dynamic(() => import("@/app/components/location-picker"), {
  ssr: false,
  loading: () => <div className="h-[420px] w-full animate-pulse rounded-xl bg-surface-container" />,
});

export type LugarOculto = {
  id: string;
  nombre: string;
  tipo: string;
  departamento: string;
  direccion: string | null;
  lat: number | null;
  lng: number | null;
  descripcion: string | null;
  telefono: string | null;
  horarios: { dia_semana: number | null; dia_mes: number | null; hora: string; temporada: string | null; tipo_actividad: string | null }[];
};

const MENDOZA = { lat: -32.8908, lng: -68.8272 };

export function RevisionOculta({
  lugar, posicion, total, conHorarios, anteriorId, siguienteId,
}: {
  lugar: LugarOculto;
  posicion: number;
  total: number;
  conHorarios: number;
  anteriorId: string | null;
  siguienteId: string | null;
}) {
  const router = useRouter();
  const [lat, setLat] = useState(lugar.lat ?? MENDOZA.lat);
  const [lng, setLng] = useState(lugar.lng ?? MENDOZA.lng);
  const [movido, setMovido] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [pendiente, startTransition] = useTransition();
  const [confirmarSinHorarios, setConfirmarSinHorarios] = useState(false);
  // "Saltear" o "Anterior" con el pin movido sin guardar: avisar antes de perderlo.
  useAvisoCambiosSinGuardar(movido);

  // La descripción que dejó la carga trae la parroquia y un aviso de "ubicación aproximada".
  const [parroquia, aviso] = (lugar.descripcion ?? "").split(/\s*(?=Ubicación aproximada)/);
  const misas = lugar.horarios.filter((h) => (h.tipo_actividad ?? "Misa") === "Misa");
  const porTemporada = (["Todo el año", "Invierno", "Verano"] as const)
    .map((t) => ({ t, grupos: agruparPorDias(misas.filter((h) => (h.temporada ?? "Todo el año") === t)) }))
    .filter((x) => x.grupos.length > 0);
  const busqueda = encodeURIComponent(`${lugar.nombre}, ${lugar.direccion ?? ""}, ${lugar.departamento}, Mendoza`);

  function guardar(activar: boolean) {
    setMensaje(null);
    startTransition(async () => {
      try {
        exigirOk(await revisarCapillaOculta(lugar.id, lat, lng, activar));
        if (activar) {
          router.push(siguienteId && siguienteId !== lugar.id ? `/admin/capillas/revisar?id=${siguienteId}` : "/admin/capillas/revisar");
          router.refresh();
        } else {
          setMovido(false);
          setMensaje({ tipo: "ok", texto: "Ubicación guardada. Sigue oculta hasta que la actives." });
        }
      } catch (e) {
        setMensaje({ tipo: "error", texto: e instanceof Error ? e.message : "No se pudo guardar." });
      }
    });
  }

  return (
    <div className="mt-6">
      {/* Progreso y navegación */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-on-surface-variant">
          <span className="font-semibold text-on-surface">{posicion}</span> de {total} ocultas
          <span className="text-on-surface-variant"> · {conHorarios} con horarios (van primero)</span>
        </p>
        <div className="flex gap-2">
          {anteriorId && (
            <Link href={`/admin/capillas/revisar?id=${anteriorId}`} className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-3 py-1.5 text-on-surface-variant hover:bg-surface-container">
              <ArrowLeft className="h-4 w-4" /> Anterior
            </Link>
          )}
          {siguienteId && siguienteId !== lugar.id && (
            <Link href={`/admin/capillas/revisar?id=${siguienteId}`} className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-3 py-1.5 text-on-surface-variant hover:bg-surface-container">
              Saltear <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Mapa */}
        <div className="space-y-3">
          <BuscadorUbicacion
            sugerencia={lugar.direccion ? `${lugar.direccion}, ${lugar.departamento}` : undefined}
            onUbicar={(a, b) => { setLat(a); setLng(b); setMovido(true); }}
          />
          <LocationPicker
            key={lugar.id}
            lat={lat}
            lng={lng}
            centrarEnPunto
            zoom={lugar.lat ? 16 : 12}
            className="h-[420px] w-full rounded-xl"
            onChange={(a, b) => { setLat(a); setLng(b); setMovido(true); }}
          />
          <p className="mt-2 text-xs text-on-surface-variant">
            Arrastrá el pin o tocá el mapa donde está la capilla. {lat.toFixed(5)}, {lng.toFixed(5)}
            {movido && <span className="font-medium text-primary"> · movido, sin guardar</span>}
          </p>
        </div>

        {/* Datos */}
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{lugar.tipo} · {lugar.departamento}</p>
            <h2 className="mt-1 text-lg font-semibold text-on-surface">{lugar.nombre}</h2>
            {lugar.direccion && (
              <p className="mt-1 flex items-start gap-1.5 text-sm text-on-surface-variant">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {lugar.direccion}
              </p>
            )}
            {lugar.telefono && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-on-surface-variant">
                <Phone className="h-4 w-4 shrink-0" /> {lugar.telefono}
              </p>
            )}
            {parroquia && <p className="mt-2 text-sm text-on-surface-variant">{parroquia}</p>}
            {aviso && <p className="mt-1 text-xs text-on-surface-variant">{aviso}</p>}
            <a href={`https://www.google.com/maps/search/?api=1&query=${busqueda}`} target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              Buscar en Google Maps <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="rounded-xl bg-surface-container-low p-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-on-surface">
              <Clock className="h-4 w-4 text-primary" /> Horarios de misa
            </p>
            {porTemporada.length ? (
              <div className="mt-2 space-y-2 text-sm">
                {porTemporada.map(({ t, grupos }) => (
                  <div key={t}>
                    {t !== "Todo el año" && <p className="text-xs font-medium text-on-surface-variant">{t}</p>}
                    {grupos.map((g) => (
                      <p key={g.label} className="text-on-surface-variant"><span className="text-on-surface">{g.label}:</span> {g.horas.join(" · ")}</p>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-on-surface-variant">Sin horarios. Podés activarla igual o cargarlos primero.</p>
            )}
            <Link href={`/admin/capillas/${lugar.id}/horarios?volver=revisar`} className="mt-3 inline-block text-sm font-medium text-primary hover:underline">
              {porTemporada.length ? "Editar horarios" : "Cargar horarios"} →
            </Link>
          </div>

          {mensaje && (
            <p role="status" className={`rounded-lg px-3 py-2 text-sm ${mensaje.tipo === "ok" ? "bg-primary/10 text-primary" : "bg-error-container text-on-error-container"}`}>
              {mensaje.texto}
            </p>
          )}

          <div className="space-y-2">
            <button type="button" onClick={() => (porTemporada.length ? guardar(true) : setConfirmarSinHorarios(true))} disabled={pendiente}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container disabled:opacity-50">
              {pendiente ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Ubicación correcta, activar
            </button>
            <button type="button" onClick={() => guardar(false)} disabled={pendiente || !movido}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-outline-variant px-4 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container disabled:opacity-50">
              <Save className="h-4 w-4" /> Guardar ubicación y seguir después
            </button>
            <Link href={`/admin/capillas/${lugar.id}/editar`} className="block text-center text-sm text-on-surface-variant hover:text-primary">
              Editar todos los datos
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmarSinHorarios}
        title="Activar sin horarios"
        message={`"${lugar.nombre}" va a aparecer en el sitio sin horarios de misa: quien entre va a ver que todavía no los tenemos. Si los conseguís, conviene cargarlos antes.`}
        confirmLabel="Activar igual"
        variant="primario"
        loadingLabel="Activando..."
        loading={pendiente}
        onConfirm={() => { setConfirmarSinHorarios(false); guardar(true); }}
        onCancel={() => setConfirmarSinHorarios(false)}
      />
    </div>
  );
}
