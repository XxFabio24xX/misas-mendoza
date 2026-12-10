"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { CalendarHeart, Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { exigirOk } from "@/lib/resultado";
import { hoyLocal } from "@/lib/tiempo-liturgico";
import { fechaLarga, fiestasDe, type MisaEspecial } from "@/lib/misas-especiales";
import DateInputDMY from "@/app/components/date-input-dmy";
import ConfirmDialog from "@/app/components/confirm-dialog";
import { agregarMisaEspecial, eliminarMisaEspecial } from "../../actions";

const sinSuscripcion = () => () => {};
const INPUT =
  "mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm text-on-surface outline-none transition-colors focus:border-primary";

/**
 * Misas con fecha puntual de una capilla (Nochebuena, Navidad, Fin de año…).
 * Van aparte de la grilla semanal: se muestran en la ficha y en /navidad.
 */
export function MisasEspeciales({ lugarId, esEditor }: { lugarId: string; esEditor: boolean }) {
  const [misas, setMisas] = useState<MisaEspecial[]>([]);
  const [cargando, setCargando] = useState(true);
  const [fecha, setFecha] = useState("");
  const [celebracion, setCelebracion] = useState("");
  const [claveFecha, setClaveFecha] = useState(0); // remonta el campo de fecha al elegir un atajo
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [aQuitar, setAQuitar] = useState<MisaEspecial | null>(null);
  const [pendiente, startTransition] = useTransition();
  const hoy = useSyncExternalStore(sinSuscripcion, () => hoyLocal(), () => null);
  const fiestas = hoy ? fiestasDe(hoy).fechas : [];

  const cargar = useCallback(async () => {
    const { data } = await supabase
      .from("misas_especiales")
      .select("id, lugar_id, fecha, hora, celebracion, tipo_actividad, observacion")
      .eq("lugar_id", lugarId)
      .order("fecha")
      .order("hora");
    setMisas((data ?? []) as MisaEspecial[]);
    setCargando(false);
  }, [lugarId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial; cargar() maneja su estado
    cargar();
  }, [cargar]);

  function elegirFiesta(f: { fecha: string; nombre: string }) {
    setFecha(f.fecha);
    setCelebracion(f.nombre);
    setClaveFecha((k) => k + 1);
  }

  function agregar(formData: FormData) {
    setMensaje(null);
    startTransition(async () => {
      try {
        const r = exigirOk(await agregarMisaEspecial(lugarId, formData));
        setMensaje({
          tipo: "ok",
          texto: r.solicitud
            ? "Tu propuesta quedó pendiente: se publica cuando un administrador la aprueba."
            : "Misa agregada. Ya se ve en la ficha y en la página de Navidad.",
        });
        setFecha("");
        setCelebracion("");
        setClaveFecha((k) => k + 1);
        await cargar();
      } catch (e) {
        setMensaje({ tipo: "error", texto: e instanceof Error ? e.message : "No se pudo guardar." });
      }
    });
  }

  function quitar() {
    if (!aQuitar) return;
    const id = aQuitar.id;
    startTransition(async () => {
      try {
        const r = exigirOk(await eliminarMisaEspecial(id));
        setMensaje({ tipo: "ok", texto: r.solicitud ? "Pedido enviado: se quita cuando un administrador lo aprueba." : "Misa quitada." });
        await cargar();
      } catch (e) {
        setMensaje({ tipo: "error", texto: e instanceof Error ? e.message : "No se pudo quitar." });
      }
      setAQuitar(null);
    });
  }

  return (
    <section id="misas-especiales" aria-labelledby="titulo-especiales" className="mt-10 scroll-mt-24 rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
      <h2 id="titulo-especiales" className="flex items-center gap-2 text-base font-semibold text-on-surface">
        <CalendarHeart className="h-5 w-5 text-primary" aria-hidden="true" />
        Misas especiales con fecha
      </h2>
      <p className="mt-1 text-sm text-on-surface-variant">
        Nochebuena, Navidad, Fin de año, Año Nuevo y otras fechas puntuales. Se muestran en la ficha de la
        capilla y en la página de Navidad, aparte de los horarios de todas las semanas.
      </p>

      {cargando ? (
        <p className="mt-4 text-sm text-on-surface-variant">Cargando…</p>
      ) : misas.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-outline-variant/60 px-4 py-3 text-sm text-on-surface-variant">
          Todavía no hay misas especiales cargadas para esta capilla.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-outline-variant/20 overflow-hidden rounded-lg bg-surface-container-low">
          {misas.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-4 py-3">
              <span className="rounded-lg bg-primary/10 px-2.5 py-1.5 text-sm font-bold tabular-nums text-primary">{m.hora.slice(0, 5)}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-on-surface">
                  {m.celebracion}
                  {m.tipo_actividad !== "Misa" ? ` · ${m.tipo_actividad}` : ""}
                </span>
                <span className="block text-xs text-on-surface-variant">
                  {fechaLarga(m.fecha)}
                  {m.observacion ? ` · ${m.observacion}` : ""}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setAQuitar(m)}
                aria-label={`Quitar la misa de ${m.celebracion} a las ${m.hora.slice(0, 5)}`}
                className="rounded-lg p-2.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form action={agregar} className="mt-5 space-y-4 border-t border-outline-variant/20 pt-5">
        <div>
          <p id="atajos-fiestas" className="text-sm font-medium text-on-surface">Agregar una misa</p>
          <div role="group" aria-labelledby="atajos-fiestas" className="mt-2 flex flex-wrap gap-2">
            {fiestas.map((f) => (
              <button
                key={f.fecha}
                type="button"
                onClick={() => elegirFiesta(f)}
                aria-pressed={fecha === f.fecha}
                className={`min-h-10 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  fecha === f.fecha
                    ? "border-transparent bg-primary text-on-primary"
                    : "border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                {f.nombre} · {Number(f.fecha.slice(8))}/{Number(f.fecha.slice(5, 7))}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="esp-fecha" className="text-sm font-medium text-on-surface">Fecha</label>
            <DateInputDMY key={claveFecha} id="esp-fecha" name="fecha" required defaultValueISO={fecha} className={INPUT} />
          </div>
          <div>
            <label htmlFor="esp-hora" className="text-sm font-medium text-on-surface">Hora</label>
            <input id="esp-hora" name="hora" type="time" required className={INPUT} />
          </div>
          <div>
            <label htmlFor="esp-celebracion" className="text-sm font-medium text-on-surface">Qué se celebra</label>
            <input
              id="esp-celebracion"
              name="celebracion"
              type="text"
              required
              value={celebracion}
              onChange={(e) => setCelebracion(e.target.value)}
              placeholder="Nochebuena"
              className={INPUT}
            />
          </div>
        </div>
        <div>
          <label htmlFor="esp-obs" className="text-sm font-medium text-on-surface">
            Observación <span className="font-normal text-on-surface-variant">(opcional)</span>
          </label>
          <input id="esp-obs" name="observacion" type="text" maxLength={300} placeholder="Ej: Misa de Gallo, con pesebre viviente" className={INPUT} />
        </div>

        {mensaje && (
          <p role="status" className={`rounded-lg px-3 py-2 text-sm ${mensaje.tipo === "ok" ? "bg-primary/10 text-primary" : "bg-error-container text-on-error-container"}`}>
            {mensaje.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={pendiente}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {pendiente ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {esEditor ? "Proponer misa" : "Agregar misa"}
        </button>
      </form>

      <ConfirmDialog
        open={aQuitar !== null}
        title={esEditor ? "Pedir que se quite la misa" : "Quitar misa especial"}
        message={aQuitar ? `${aQuitar.celebracion}, ${fechaLarga(aQuitar.fecha)} a las ${aQuitar.hora.slice(0, 5)}.` : ""}
        confirmLabel={esEditor ? "Enviar pedido" : "Quitar"}
        variant={esEditor ? "primario" : "peligro"}
        loadingLabel={esEditor ? "Enviando..." : "Quitando..."}
        loading={pendiente}
        onConfirm={quitar}
        onCancel={() => setAQuitar(null)}
      />
    </section>
  );
}
