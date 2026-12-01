/**
 * Coordenadas pegadas por un voluntario: "-32.8908, -68.8272", con espacio,
 * o un link de Google Maps (".../@-32.8908,-68.8272,17z" o "?q=-32.89,-68.82").
 */

export type Coordenadas = { lat: number; lng: number };

// Mendoza (con margen): sirve para detectar valores invertidos o de otro lugar.
const LAT_MZA = [-37.6, -32.0] as const;
const LNG_MZA = [-70.6, -66.5] as const;

const enRango = (v: number, [min, max]: readonly [number, number]) => v >= min && v <= max;

/** Devuelve las coordenadas o null si el texto no las trae o no caen en Mendoza. */
export function leerCoordenadas(texto: string): Coordenadas | null {
  const t = texto.trim();
  if (!t) return null;

  // Link de Google Maps: primero "@lat,lng", después "q=lat,lng" / "query=lat,lng".
  const enLink =
    /@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/.exec(t) ??
    /[?&](?:q|query|ll|destination)=(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/i.exec(t);
  const suelto = /^(-?\d{1,2}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)$/.exec(t);
  const m = enLink ?? suelto;
  if (!m) return null;

  let lat = Number(m[1].replace(",", "."));
  let lng = Number(m[2].replace(",", "."));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  // Pegadas al revés (lng, lat): se acomodan.
  if (enRango(lat, LNG_MZA) && enRango(lng, LAT_MZA)) [lat, lng] = [lng, lat];
  if (!enRango(lat, LAT_MZA) || !enRango(lng, LNG_MZA)) return null;
  return { lat, lng };
}
