"use client";

import { useEffect } from "react";

const MENSAJE = "Tenés cambios sin guardar. Si salís ahora, se pierden. ¿Salir igual?";

/**
 * Avisa antes de perder lo escrito en un formulario:
 * - al cerrar o recargar la pestaña (beforeunload, el navegador muestra su aviso);
 * - al tocar cualquier link interno (Cancelar, breadcrumb, menú, barra inferior),
 *   que antes navegaba sin preguntar porque no dispara beforeunload.
 */
export function useAvisoCambiosSinGuardar(hayCambios: boolean) {
  useEffect(() => {
    if (!hayCambios) return;

    const antesDeSalir = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    const alHacerClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const destino = new URL(link.href, window.location.href);
      if (destino.origin !== window.location.origin) return;
      // Un ancla en la misma página no pierde nada.
      if (destino.pathname === window.location.pathname && destino.search === window.location.search) return;
      if (!window.confirm(MENSAJE)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener("beforeunload", antesDeSalir);
    // En captura: corre antes que el onClick de next/link.
    document.addEventListener("click", alHacerClic, true);
    return () => {
      window.removeEventListener("beforeunload", antesDeSalir);
      document.removeEventListener("click", alHacerClic, true);
    };
  }, [hayCambios]);
}
