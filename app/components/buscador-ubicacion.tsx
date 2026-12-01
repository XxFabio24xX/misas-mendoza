"use client";

import { useState } from "react";
import { Loader2, LocateFixed } from "lucide-react";
import { leerCoordenadas } from "@/lib/coordenadas";

// Caja aproximada de Mendoza para que la búsqueda no devuelva calles homónimas de otras provincias.
const VIEWBOX_MZA = "-70.6,-32.0,-66.5,-37.6";

/**
 * Ubicar el pin sin tener que encontrarlo en el mapa: pegando coordenadas o un
 * link de Google Maps, o buscando la dirección (OpenStreetMap / Nominatim, el
 * mismo proveedor de los mapas del sitio; solo se manda lo que se escribe acá).
 */
export function BuscadorUbicacion({
  sugerencia,
  onUbicar,
}: {
  /** Dirección para buscar si el campo está vacío (la de la capilla). */
  sugerencia?: string;
  onUbicar: (lat: number, lng: number) => void;
}) {
  const [texto, setTexto] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  async function ubicar() {
    const consulta = texto.trim() || sugerencia?.trim() || "";
    if (!consulta) {
      setMensaje({ tipo: "error", texto: "Escribí una dirección o pegá coordenadas." });
      return;
    }
    setMensaje(null);

    const coords = leerCoordenadas(consulta);
    if (coords) {
      onUbicar(coords.lat, coords.lng);
      setMensaje({ tipo: "ok", texto: "Pin ubicado en esas coordenadas. Revisalo en el mapa." });
      return;
    }

    setBuscando(true);
    try {
      const url =
        "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ar&bounded=1" +
        `&viewbox=${VIEWBOX_MZA}&q=${encodeURIComponent(`${consulta}, Mendoza`)}`;
      const r = await fetch(url, { headers: { "Accept-Language": "es" } });
      const datos = (await r.json()) as { lat: string; lon: string; display_name: string }[];
      if (!datos.length) {
        setMensaje({ tipo: "error", texto: "No encontramos esa dirección. Probá con calle y número, o pegá las coordenadas desde Google Maps." });
        return;
      }
      onUbicar(Number(datos[0].lat), Number(datos[0].lon));
      setMensaje({ tipo: "ok", texto: `Encontrado: ${datos[0].display_name}. Revisá que el pin esté sobre la capilla.` });
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo buscar la dirección. Probá de nuevo o pegá las coordenadas." });
    } finally {
      setBuscando(false);
    }
  }

  return (
    <div>
      <label htmlFor="buscar-ubicacion" className="text-sm font-medium text-on-surface">
        Buscar ubicación <span className="font-normal text-on-surface-variant">(dirección, coordenadas o link de Google Maps)</span>
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="buscar-ubicacion"
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            // Enter busca, no envía el formulario de la capilla.
            if (e.key === "Enter") {
              e.preventDefault();
              ubicar();
            }
          }}
          placeholder={sugerencia || "Ej: Av. San Martín 1234, Godoy Cruz"}
          className="block w-full min-w-0 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/70 focus:border-primary"
        />
        <button
          type="button"
          onClick={ubicar}
          disabled={buscando}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-primary/40 px-3.5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
        >
          {buscando ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
          Ubicar
        </button>
      </div>
      {mensaje && (
        <p role="status" className={`mt-1.5 text-xs ${mensaje.tipo === "ok" ? "text-primary" : "text-error"}`}>
          {mensaje.texto}
        </p>
      )}
    </div>
  );
}
