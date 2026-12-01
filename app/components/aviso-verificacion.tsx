"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Info, X } from "lucide-react";

const CLAVE = "aviso-verificacion-cerrado";
const sinSuscripcion = () => () => {};

function leerCerrado(): boolean {
  try {
    return localStorage.getItem(CLAVE) === "1";
  } catch {
    return false; // modo privado o almacenamiento bloqueado: se muestra
  }
}

/**
 * Aviso fijo de que los horarios se están verificando. Reemplaza al texto que
 * se desplazaba (marquee): costaba leerlo, no se podía pausar e ignoraba
 * "reducir movimiento". Se puede cerrar y queda recordado en este navegador.
 */
export function AvisoVerificacion() {
  const cerradoAntes = useSyncExternalStore(sinSuscripcion, leerCerrado, () => false);
  const [cerradoAhora, setCerradoAhora] = useState(false);
  if (cerradoAntes || cerradoAhora) return null;

  const cerrar = () => {
    setCerradoAhora(true);
    try {
      localStorage.setItem(CLAVE, "1");
    } catch {
      // sin almacenamiento: se vuelve a mostrar en la próxima visita
    }
  };

  return (
    <div role="note" className="flex items-start gap-3 rounded-2xl bg-secondary-container px-4 py-3 text-sm text-on-secondary-container">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="flex-1">
        Estamos verificando los horarios con cada parroquia y alguno puede estar desactualizado. Si ves un
        error, avisanos con <strong className="font-semibold">Reportar un error</strong> en la ficha de la
        capilla o desde{" "}
        <Link href="/contacto" className="font-medium underline">
          Contacto
        </Link>
        .
      </p>
      <button
        type="button"
        onClick={cerrar}
        aria-label="Cerrar aviso"
        className="-m-2 shrink-0 rounded-full p-2 transition-colors hover:bg-on-secondary-container/10"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
