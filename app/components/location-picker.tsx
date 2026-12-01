"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const icon = L.divIcon({
  className: "",
  html: `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
    ">
      <div style="
        width: 30px;
        height: 30px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        background: var(--color-marcador);
        border: 2px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.25);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <svg width="14" height="14" viewBox="0 0 14 14"
             style="transform: rotate(45deg)">
          <rect x="6" y="1" width="2" height="12"
                rx="0.5" fill="white"/>
          <rect x="2" y="4" width="10" height="2"
                rx="0.5" fill="white"/>
        </svg>
      </div>
      <div style="
        width: 5px;
        height: 5px;
        background: rgba(0,0,0,0.12);
        border-radius: 50%;
        margin-top: 2px;
      "></div>
    </div>
  `,
  iconSize: [30, 37],
  iconAnchor: [15, 37],
  popupAnchor: [0, -38],
});

function ClickHandler({
  onChange,
}: {
  onChange: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

/** Si el pin cambia desde afuera (buscador de dirección) y queda fuera de la vista, lleva el mapa hasta él. */
function SeguirPunto({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    if (!map.getBounds().contains([lat, lng])) map.setView([lat, lng], Math.max(map.getZoom(), 16));
  }, [map, lat, lng]);
  return null;
}

export default function LocationPicker({
  lat,
  lng,
  onChange,
  centrarEnPunto = false,
  zoom = 12,
  className = "h-[300px] w-full rounded-lg",
}: {
  lat?: number;
  lng?: number;
  onChange: (lat: number, lng: number) => void;
  /** Arranca centrado en el pin en vez del centro de Mendoza. */
  centrarEnPunto?: boolean;
  zoom?: number;
  className?: string;
}) {
  const hayPunto = lat !== undefined && lng !== undefined;
  return (
    <MapContainer
      center={centrarEnPunto && hayPunto ? [lat, lng] : [-32.8908, -68.8272]}
      zoom={zoom}
      className={className}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onChange={onChange} />
      {hayPunto && <SeguirPunto lat={lat} lng={lng} />}
      {hayPunto && (
        <Marker
          position={[lat, lng]}
          icon={icon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const p = (e.target as L.Marker).getLatLng();
              onChange(p.lat, p.lng);
            },
          }}
        />
      )}
    </MapContainer>
  );
}
