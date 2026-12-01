"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { COLOR_LABEL, COLORES_LITURGICOS, type ColorLiturgico } from "@/lib/tiempo-liturgico";
import { guardarColorLiturgico } from "./actions";

type Valor = "auto" | ColorLiturgico;

const DESCRIPCION: Record<Valor, string> = {
  auto: "Cambia solo según el calendario litúrgico.",
  verde: "Tiempo Ordinario.",
  morado: "Adviento y Cuaresma.",
  rosa: "Domingos Gaudete y Laetare.",
  rojo: "Ramos, Viernes Santo, Pentecostés, mártires.",
  blanco: "Navidad, Pascua y solemnidades. Se ve dorado.",
};

export function SelectorColor({ inicial, colorHoy }: { inicial: Valor; colorHoy: ColorLiturgico }) {
  const router = useRouter();
  const [valor, setValor] = useState<Valor>(inicial);
  const [guardado, setGuardado] = useState<Valor>(inicial);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const opciones: Valor[] = ["auto", ...COLORES_LITURGICOS];

  function guardar() {
    setMensaje(null);
    startTransition(async () => {
      const res = await guardarColorLiturgico(valor);
      if (res.error) {
        setMensaje({ tipo: "error", texto: res.error });
        return;
      }
      setGuardado(valor);
      // Se aplica ya en esta pestaña (el sitio público lo toma en la próxima visita).
      document.documentElement.setAttribute("data-liturgia", valor === "auto" ? colorHoy : valor);
      setMensaje({ tipo: "ok", texto: "Guardado. El sitio ya usa este color." });
      router.refresh();
    });
  }

  return (
    <div className="mt-6">
      <fieldset>
        <legend className="text-sm font-medium text-on-surface">Color de la página</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {opciones.map((op) => {
            const muestra = op === "auto" ? colorHoy : op;
            const activo = valor === op;
            return (
              <label
                key={op}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${
                  activo
                    ? "border-primary bg-primary/10"
                    : "border-outline-variant/50 bg-surface-container-lowest hover:bg-surface-container-high"
                }`}
              >
                <input
                  type="radio"
                  name="color"
                  value={op}
                  checked={activo}
                  onChange={() => setValor(op)}
                  className="sr-only"
                />
                {/* data-liturgia en el span: la muestra toma el color de esa paleta
                    (y su variante dark) aunque la página esté en otro color. */}
                <span
                  data-liturgia={muestra}
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary"
                >
                  {activo && <Check className="h-4 w-4" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-on-surface">
                    {op === "auto" ? "Automático" : COLOR_LABEL[op]}
                  </span>
                  <span className="block text-xs text-on-surface-variant">{DESCRIPCION[op]}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={guardar}
          disabled={isPending || valor === guardado}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Guardando…" : "Guardar"}
        </button>
        {mensaje && (
          <p
            role="status"
            className={`text-sm ${mensaje.tipo === "ok" ? "text-on-surface-variant" : "text-error"}`}
          >
            {mensaje.texto}
          </p>
        )}
      </div>
    </div>
  );
}
