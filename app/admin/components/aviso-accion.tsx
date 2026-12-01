"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";

/**
 * Aviso después de guardar o de mandar una propuesta. Las acciones redirigen
 * con `?enviado=…` (propuesta de un editor) o `?guardado=…` (cambio aplicado);
 * el aviso saca el parámetro de la URL apenas se muestra, así no reaparece al
 * recargar ni queda en el historial.
 */
export function AvisoAccion({
  tipo,
  children,
}: {
  tipo: "enviado" | "guardado";
  children?: React.ReactNode;
}) {
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("enviado");
    url.searchParams.delete("guardado");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, []);

  if (tipo === "guardado") {
    return (
      <p role="status" className="mb-4 flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        {children ?? "Cambios guardados. Ya se ven en el sitio."}
      </p>
    );
  }

  return (
    <p role="status" className="mb-4 flex items-start gap-2 rounded-lg bg-secondary-container px-4 py-3 text-sm text-on-secondary-container">
      <Clock className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        {children ?? "Tu propuesta quedó pendiente de aprobación."}{" "}
        Podés seguirla en{" "}
        <Link href="/admin/mis-solicitudes" className="font-medium underline">
          Mis solicitudes
        </Link>
        .
      </span>
    </p>
  );
}
