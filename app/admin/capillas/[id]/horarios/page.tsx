"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { unstable_rethrow, useParams } from "next/navigation";
import { Clock, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { temporadaEfectiva, temporadaPorFecha } from "@/lib/misas-utils";
import { agregarHorario, editarHorario, eliminarHorario, setTemporadaActual } from "../../actions";
import { Breadcrumb } from "@/app/admin/components/breadcrumb";
import { CandleLoader } from "@/app/components/candle-loader";
import ConfirmDialog from "@/app/components/confirm-dialog";
import { MisasEspeciales } from "./misas-especiales";
import { exigirOk } from "@/lib/resultado";

const sinSuscripcion = () => () => {};

const DIAS = [
  { value: 0, label: "Domingo", short: "Dom" },
  { value: 1, label: "Lunes", short: "Lun" },
  { value: 2, label: "Martes", short: "Mar" },
  { value: 3, label: "Miércoles", short: "Mié" },
  { value: 4, label: "Jueves", short: "Jue" },
  { value: 5, label: "Viernes", short: "Vie" },
  { value: 6, label: "Sábado", short: "Sáb" },
];

const TIPOS_ACTIVIDAD = [
  "Misa",
  "Misa Vespertina",
  "Misa de Enfermos",
  "Misa Juvenil",
  "Misa Familiar",
  "Rosario",
  "Adoración",
  "Otro",
];

// Sin meses en las etiquetas: cada parroquia define cuándo cambia de temporada.
const TEMPORADAS = [
  { value: "Todo el año", label: "Todo el año" },
  { value: "Invierno", label: "Invierno" },
  { value: "Verano", label: "Verano" },
];

const TEMP_CHIP: Record<string, string> = {
  "Todo el año": "bg-primary/10 text-primary border border-primary/20",
  Invierno: "bg-[var(--color-season-winter-bg)] text-[var(--color-season-winter-text)] border border-[var(--color-season-winter-text)]/20",
  Verano: "bg-[var(--color-season-summer-bg)] text-[var(--color-season-summer-text)] border border-[var(--color-season-summer-text)]/20",
};

const TEMP_BTN_ACTIVE: Record<string, string> = {
  "Todo el año": "border-primary bg-primary/10 text-primary",
  Invierno: "border-[var(--color-season-winter-text)]/40 bg-[var(--color-season-winter-bg)] text-[var(--color-season-winter-text)]",
  Verano: "border-[var(--color-season-summer-text)]/40 bg-[var(--color-season-summer-bg)] text-[var(--color-season-summer-text)]",
};

const QUICK_TIMES = ["07:00", "08:00", "09:00", "10:00", "11:00", "17:00", "18:00", "19:00", "20:00", "21:00"];

type Horario = {
  id: string;
  lugar_id: string;
  /** null en las misas mensuales (las que tienen dia_mes). */
  dia_semana: number | null;
  dia_mes: number | null;
  hora: string;
  tipo_actividad: string;
  temporada: string;
  reemplaza_dia: boolean | null;
  observacion?: string;
};

type Lugar = { id: string; nombre: string; temporada_actual: "Invierno" | "Verano" | null };

type FormState = {
  /** "semanal": uno o varios días de la semana; "mensual": un día fijo del mes. */
  modo: "semanal" | "mensual";
  dias: number[];
  diaMes: string;
  reemplaza: boolean;
  hora: string;
  tipo: string;
  tipoCustom: string;
  temporada: string;
  observacion: string;
  showObs: boolean;
};

const FORM_DEFAULT: FormState = {
  modo: "semanal",
  dias: [],
  diaMes: "",
  reemplaza: false,
  hora: "08:00",
  tipo: "Misa",
  tipoCustom: "",
  temporada: "Todo el año",
  observacion: "",
  showObs: false,
};

export default function HorariosPage() {
  const params = useParams();
  const id = params.id as string;
  const [isPending, startTransition] = useTransition();

  const [lugar, setLugar] = useState<Lugar | null>(null);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [showPanel, setShowPanel] = useState(false);
  const [form, setForm] = useState<FormState>(FORM_DEFAULT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [horarioAEliminar, setHorarioAEliminar] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [esEditor, setEsEditor] = useState(false);
  const [propuestasPendientes, setPropuestasPendientes] = useState(0);
  // Llegó desde "Revisar ocultas" (?volver=revisar): ofrecer la vuelta al mismo lugar.
  // Se lee del navegador para no exigir un Suspense por useSearchParams.
  const vieneDeRevisar = useSyncExternalStore(
    sinSuscripcion,
    () => new URLSearchParams(window.location.search).get("volver") === "revisar",
    () => false,
  );

  const fetchLugar = useCallback(async () => {
    if (!id) return;
    const { data } = await supabase.from("lugares").select("id,nombre,temporada_actual").eq("id", id).maybeSingle();
    if (data) setLugar(data as Lugar);
    else setError("No se encontró la capilla.");
  }, [id]);

  const fetchPerfil = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data: perfil } = await supabase
      .from("perfiles")
      .select("rol")
      .eq("id", user.id)
      .maybeSingle();
    setEsEditor(perfil?.rol === "editor");
    if (perfil?.rol === "editor") {
      // Propuestas propias que todavía esperan aprobación para esta capilla:
      // así el editor no vuelve a proponer lo mismo.
      const { count } = await supabase
        .from("solicitudes")
        .select("id", { count: "exact", head: true })
        .eq("lugar_id", id)
        .eq("solicitado_por", user.id)
        .eq("estado", "pendiente");
      setPropuestasPendientes(count ?? 0);
    }
  }, [id]);

  const fetchHorarios = useCallback(async () => {
    if (!id) return;
    const { data, error: err } = await supabase
      .from("horarios").select("*").eq("lugar_id", id)
      .order("dia_semana").order("hora");
    if (err) setError(err.message);
    else if (data) setHorarios(data as Horario[]);
  }, [id]);

  useEffect(() => {
    // Initial data load on mount — fetchLugar/fetchHorarios/fetchPerfil manage their own state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    Promise.all([fetchLugar(), fetchHorarios(), fetchPerfil()]).finally(() => setLoading(false));
  }, [fetchLugar, fetchHorarios, fetchPerfil]);

  const grouped = horarios.reduce<Record<number, Horario[]>>((acc, h) => {
    if (h.dia_semana == null) return acc; // las mensuales van en su propia sección
    if (!acc[h.dia_semana]) acc[h.dia_semana] = [];
    acc[h.dia_semana].push(h);
    return acc;
  }, {});
  const mensuales = horarios
    .filter((h) => h.dia_mes != null)
    .sort((a, b) => a.dia_mes! - b.dia_mes! || a.hora.localeCompare(b.hora));

  function openAddFor(dia?: number, modo: FormState["modo"] = "semanal") {
    setForm({ ...FORM_DEFAULT, modo, dias: dia !== undefined ? [dia] : [] });
    setShowPanel(true);
    setEditingId(null);
    setError(null);
    setSuccess(null);
  }

  function toggleDia(dia: number) {
    setForm(f => ({
      ...f,
      dias: f.dias.includes(dia) ? f.dias.filter(d => d !== dia) : [...f.dias, dia],
    }));
  }

  function selectWeekdays() {
    const wd = [1, 2, 3, 4, 5];
    const allSel = wd.every(d => form.dias.includes(d));
    setForm(f => ({
      ...f,
      dias: allSel
        ? f.dias.filter(d => !wd.includes(d))
        : [...new Set([...f.dias, ...wd])],
    }));
  }

  function selectWeekend() {
    const we = [6, 0];
    const allSel = we.every(d => form.dias.includes(d));
    setForm(f => ({
      ...f,
      dias: allSel
        ? f.dias.filter(d => !we.includes(d))
        : [...new Set([...f.dias, ...we])],
    }));
  }

  async function handleAdd() {
    const diaMes = Number(form.diaMes);
    if (form.modo === "semanal" && form.dias.length === 0) {
      setError("Seleccioná al menos un día.");
      return;
    }
    if (form.modo === "mensual" && !(Number.isInteger(diaMes) && diaMes >= 1 && diaMes <= 31)) {
      setError("Escribí un día del mes entre 1 y 31.");
      return;
    }
    startTransition(async () => {
      setError(null);
      setSuccess(null);
      try {
        const tipo = form.tipo === "Otro" ? (form.tipoCustom.trim() || "Misa") : form.tipo;
        let esSolicitud = false;
        const base = () => {
          const fd = new FormData();
          fd.set("hora", form.hora);
          fd.set("tipo_actividad", tipo);
          fd.set("temporada", form.temporada);
          fd.set("observacion", form.observacion.trim());
          return fd;
        };
        if (form.modo === "mensual") {
          const fd = base();
          fd.set("dia_mes", String(diaMes));
          if (form.reemplaza) fd.set("reemplaza_dia", "on");
          const result = exigirOk(await agregarHorario(id, fd));
          if (result?.solicitud) esSolicitud = true;
        } else {
          // Todos los días en un solo envío: para un editor es una sola propuesta.
          const fd = base();
          fd.set("dia_semana", [...form.dias].sort((a, b) => a - b).join(","));
          const result = exigirOk(await agregarHorario(id, fd));
          if (result?.solicitud) esSolicitud = true;
        }
        await Promise.all([fetchHorarios(), fetchPerfil()]); // también el contador de propuestas
        const count = form.modo === "mensual" ? 1 : form.dias.length;
        setSuccess(
          esSolicitud
            ? "Tu propuesta fue enviada al administrador para su aprobación."
            : `${count === 1 ? "1 horario agregado" : `${count} horarios agregados`} correctamente.`,
        );
        setForm(FORM_DEFAULT);
        setShowPanel(false);
      } catch (e) {
        unstable_rethrow(e);
        setError(e instanceof Error ? e.message : "Error inesperado.");
      }
    });
  }

  async function handleDelete(horarioId: string) {
    setEliminando(true);
    setError(null);
    setSuccess(null);
    try {
      const result = exigirOk(await eliminarHorario(horarioId, id));
      await Promise.all([fetchHorarios(), fetchPerfil()]); // también el contador de propuestas
      setSuccess(
        result?.solicitud
          ? "Tu propuesta fue enviada al administrador para su aprobación."
          : "Horario eliminado correctamente.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al eliminar");
    }
    setEliminando(false);
    setHorarioAEliminar(null);
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <CandleLoader size="md" />
      </div>
    );
  }

  if (!lugar) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
        <p className="text-sm text-on-surface-variant">{error ?? "No se encontró la capilla."}</p>
        <Link href="/admin/capillas" className="text-sm font-medium text-primary hover:underline">Volver a capillas</Link>
      </div>
    );
  }

  const weekdaysSelected = [1, 2, 3, 4, 5].every(d => form.dias.includes(d));
  const weekendSelected = [6, 0].every(d => form.dias.includes(d));

  const usaTemporadas =
    horarios.some(h => h.temporada && h.temporada !== "Todo el año") ||
    lugar.temporada_actual != null;

  async function handleTemporada(t: "Invierno" | "Verano" | null) {
    if (!lugar || lugar.temporada_actual === t) return;
    setError(null);
    setSuccess(null);
    try {
      exigirOk(await setTemporadaActual(id, t));
      setLugar({ ...lugar, temporada_actual: t });
      setSuccess(
        t
          ? `Temporada forzada en ${t}: no cambia sola hasta que vuelvas a "Automática".`
          : `Temporada automática: hoy rige ${temporadaPorFecha()}, y cambia sola el 1/4 y el 1/10.`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cambiar la temporada");
    }
  }

  // Fila de un horario: vista o edición en línea. La usan los días de la
  // semana y la sección de misas mensuales.
  const renderFila = (h: Horario) => (
      editingId === h.id ? (
        <EditRow key={h.id} horario={h}
          onSave={fd => {
            startTransition(async () => {
              setError(null);
              setSuccess(null);
              try {
                const result = exigirOk(await editarHorario(h.id, id, fd));
                setEditingId(null);
                await Promise.all([fetchHorarios(), fetchPerfil()]); // también el contador de propuestas
                setSuccess(
                  result?.solicitud
                    ? "Tu propuesta fue enviada al administrador para su aprobación."
                    : "Horario actualizado correctamente.",
                );
              } catch (e) {
                unstable_rethrow(e);
                setError(e instanceof Error ? e.message : "Error inesperado.");
              }
            });
          }}
          onCancel={() => setEditingId(null)}
          isPending={isPending}
        />
      ) : (
        <div key={h.id} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-container-low">
          <span className={`shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-bold tabular-nums ${TEMP_CHIP[h.temporada] ?? "bg-surface-container-high text-on-surface"}`}>
            {h.hora.slice(0, 5)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-on-surface">
              {h.dia_mes != null && <span className="text-primary">Día {h.dia_mes} · </span>}
              {h.tipo_actividad}
            </p>
            {h.reemplaza_dia && (
              <p className="mt-0.5 text-xs text-on-surface-variant">Ese día es la única misa</p>
            )}
            {h.observacion && (
              <p className="mt-0.5 truncate text-xs italic text-on-surface-variant">{h.observacion}</p>
            )}
          </div>
          {h.temporada !== "Todo el año" && (
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${TEMP_CHIP[h.temporada]}`}>
              {h.temporada}
            </span>
          )}
          <div className="flex shrink-0 gap-1">
            <button onClick={() => setEditingId(h.id)} aria-label="Editar horario"
              className="cursor-pointer rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary">
              <Pencil className="h-4 w-4" />
            </button>
            <button onClick={() => setHorarioAEliminar(h.id)} aria-label="Eliminar horario"
              className="cursor-pointer rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )
  );

  return (
    <div className="mx-auto max-w-4xl">
      {vieneDeRevisar && (
        <Link
          href={`/admin/capillas/revisar?id=${id}`}
          className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          ← Volver a revisar capillas ocultas
        </Link>
      )}
      <Breadcrumb items={[
        { label: "Capillas", href: "/admin/capillas" },
        { label: lugar.nombre, href: `/admin/capillas/${id}/editar` },
        { label: "Horarios" },
      ]} />
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-on-surface md:text-2xl">
            Horarios — <span className="text-primary">{lugar.nombre}</span>
          </h1>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Configurá los horarios de misa y actividades por día y temporada.
          </p>
          <Link href={`/admin/capillas/${id}/editar`}
            className="text-primary hover:underline text-sm">
            Editar datos de la capilla →
          </Link>
        </div>
        {!showPanel && (
          <button onClick={() => openAddFor()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Agregar</span>
          </button>
        )}
      </div>

      {esEditor && (
        <div className="mb-6 rounded-xl bg-secondary-container px-5 py-4 text-sm text-on-secondary-container">
          <strong>Modo editor:</strong> los cambios en horarios se envían al administrador de tu
          departamento y se publican cuando los aprueba.
          {propuestasPendientes > 0 && (
            <>
              {" "}Tenés {propuestasPendientes === 1 ? "1 propuesta pendiente" : `${propuestasPendientes} propuestas pendientes`} para esta capilla:{" "}
              <Link href="/admin/mis-solicitudes" className="font-medium underline">ver en Mis solicitudes</Link>.
            </>
          )}
        </div>
      )}

      {/* Alerts */}
      {error && (
        <div role="status" aria-live="polite" className="mt-4 rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">{error}</div>
      )}
      {success && (
        <div role="status" aria-live="polite" className="mt-4 rounded-lg bg-primary/10 px-4 py-3 text-sm font-medium text-primary">{success}</div>
      )}

      {/* ── Temporada vigente ── */}
      {usaTemporadas && (
        <div className="mt-6 flex flex-col gap-2 rounded-xl border border-outline-variant/30 bg-surface-container px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-on-surface">
              Temporada vigente: {temporadaEfectiva(lugar.temporada_actual)}
              {lugar.temporada_actual ? " (forzada)" : " (automática)"}
            </p>
            <p className="text-xs text-on-surface-variant">
              Cambia sola: invierno del 1/4 al 30/9, verano del 1/10 al 31/3. Forzala solo si esta
              parroquia cambia en otra fecha, y volvé a &quot;Automática&quot; cuando se alinee.
            </p>
          </div>
          {!esEditor && (
          <div role="group" aria-label="Temporada vigente" className="flex gap-1.5">
            <button
              onClick={() => handleTemporada(null)}
              aria-pressed={lugar.temporada_actual === null}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                lugar.temporada_actual === null
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-outline-variant/50 text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              Automática
            </button>
            {(["Invierno", "Verano"] as const).map(t => (
              <button
                key={t}
                onClick={() => handleTemporada(t)}
                aria-pressed={lugar.temporada_actual === t}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  lugar.temporada_actual === t
                    ? TEMP_BTN_ACTIVE[t]
                    : "border-outline-variant/50 text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                Forzar {t.toLowerCase()}
              </button>
            ))}
          </div>
          )}
        </div>
      )}

      {/* ── Visual week overview ── */}
      <div className="mt-6">
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {DIAS.map(dia => {
            const dayH = grouped[dia.value] ?? [];
            const isWeekend = dia.value === 0 || dia.value === 6;
            return (
              <div key={dia.value}
                className="flex flex-col rounded-xl bg-surface-container shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
                {/* Day header */}
                <div className={`rounded-t-xl px-1 py-2 text-center text-xs font-bold ${isWeekend ? "bg-primary/10 text-primary" : "text-on-surface-variant"}`}>
                  {dia.short}
                </div>
                {/* Mass chips */}
                <div className="flex flex-1 flex-col gap-1 p-1.5">
                  {dayH.map(h => (
                    <div key={h.id}
                      className={`rounded-md px-1 py-1 text-center leading-tight ${TEMP_CHIP[h.temporada] ?? "bg-surface-container-high text-on-surface"}`}>
                      <span className="block text-xs font-semibold tabular-nums">{h.hora.slice(0, 5)}</span>
                      {h.tipo_actividad !== "Misa" && (
                        <span className="block truncate text-[9px] opacity-70">{h.tipo_actividad}</span>
                      )}
                    </div>
                  ))}
                  {dayH.length === 0 && (
                    <div className="flex flex-1 items-center justify-center py-2">
                      <span className="text-[10px] text-on-surface-variant">—</span>
                    </div>
                  )}
                </div>
                {/* Add button */}
                <button onClick={() => openAddFor(dia.value)} aria-label={`Agregar horario ${dia.label}`}
                  className="cursor-pointer rounded-b-xl border-t border-outline-variant/20 py-1.5 text-center text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary">
                  <Plus className="mx-auto h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Temporada legend */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-on-surface-variant">Referencia:</span>
          {TEMPORADAS.map(t => (
            <span key={t.value} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TEMP_CHIP[t.value]}`}>
              {t.value}
            </span>
          ))}
        </div>
      </div>

      {/* ── Add panel ── */}
      {showPanel && (
        <div className="mt-6 rounded-xl bg-surface-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)] ring-1 ring-primary/20">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-on-surface">
              <Plus className="h-4 w-4 text-primary" />
              Nuevo horario
            </h2>
            <button onClick={() => { setShowPanel(false); setError(null); }}
              aria-label="Cerrar" className="cursor-pointer rounded-lg p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container-high">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 space-y-6">

            {/* ── Frecuencia ── */}
            <div role="group" aria-label="Frecuencia" className="grid grid-cols-2 gap-2">
              {([
                ["semanal", "Todas las semanas"],
                ["mensual", "Un día fijo del mes"],
              ] as const).map(([modo, label]) => (
                <button key={modo} type="button" aria-pressed={form.modo === modo}
                  onClick={() => setForm(f => ({ ...f, modo }))}
                  className={`cursor-pointer rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                    form.modo === modo
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-outline-variant bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                  }`}>
                  {label}
                </button>
              ))}
            </div>

            {form.modo === "mensual" && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="dia-mes-input" className="text-sm font-medium text-on-surface">Día del mes</label>
                  <p className="mt-0.5 text-xs text-on-surface-variant">
                    Por ejemplo, 11 para la misa de enfermos del 11 de cada mes.
                  </p>
                  <input id="dia-mes-input" type="number" inputMode="numeric" min={1} max={31}
                    value={form.diaMes}
                    onChange={e => setForm(f => ({ ...f, diaMes: e.target.value }))}
                    placeholder="1 a 31"
                    className="mt-1.5 block w-32 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors focus:border-primary"
                  />
                </div>
                <label className="flex items-start gap-2.5">
                  <input type="checkbox" checked={form.reemplaza}
                    onChange={e => setForm(f => ({ ...f, reemplaza: e.target.checked }))}
                    className="mt-0.5 h-4 w-4 rounded border-outline-variant accent-primary" />
                  <span className="text-sm text-on-surface">
                    Ese día es la única misa
                    <span className="block text-xs text-on-surface-variant">
                      Marcalo si ese día no se celebran las misas habituales de la semana.
                    </span>
                  </span>
                </label>
              </div>
            )}

            {/* ── Day selector ── */}
            {form.modo === "semanal" && (
            <div>
              <div className="flex items-center justify-between">
                <p id="dias-label" className="text-sm font-medium text-on-surface">
                  Días <span className="ml-1 text-xs font-normal text-on-surface-variant">(seleccioná uno o varios)</span>
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={selectWeekdays} aria-pressed={weekdaysSelected}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${weekdaysSelected ? "bg-primary text-on-primary" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"}`}>
                    Lun–Vie
                  </button>
                  <button type="button" onClick={selectWeekend} aria-pressed={weekendSelected}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${weekendSelected ? "bg-primary text-on-primary" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"}`}>
                    Fin de semana
                  </button>
                </div>
              </div>
              <div role="group" aria-labelledby="dias-label" className="mt-2 grid grid-cols-7 gap-1.5">
                {DIAS.map(dia => (
                  <button key={dia.value} type="button" onClick={() => toggleDia(dia.value)}
                    aria-pressed={form.dias.includes(dia.value)} aria-label={dia.label}
                    className={`cursor-pointer rounded-lg py-2.5 text-xs font-semibold transition-colors ${
                      form.dias.includes(dia.value)
                        ? "bg-primary text-on-primary shadow-sm"
                        : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                    }`}>
                    {dia.short}
                  </button>
                ))}
              </div>
              {form.dias.length > 0 && (
                <p className="mt-1.5 text-xs text-on-surface-variant">
                  Seleccionados: {[...form.dias].sort((a, b) => a - b).map(d => DIAS[d].short).join(", ")}
                </p>
              )}
            </div>
            )}

            {/* ── Time + Tipo ── */}
            <div className="grid gap-5 md:grid-cols-2">
              {/* Time */}
              <div>
                <label htmlFor="hora-input" className="text-sm font-medium text-on-surface">Hora</label>
                <div className="relative mt-1.5">
                  <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
                  <input
                    id="hora-input"
                    type="time"
                    step="900"
                    value={form.hora}
                    onChange={e => setForm(f => ({ ...f, hora: e.target.value }))}
                    className="block w-full rounded-lg border border-outline-variant bg-surface-container-low py-2.5 pl-10 pr-4 text-sm text-on-surface outline-none transition-colors focus:border-primary"
                  />
                </div>
                {/* Quick time chips */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_TIMES.map(t => (
                    <button key={t} type="button" onClick={() => setForm(f => ({ ...f, hora: t }))} aria-pressed={form.hora === t}
                      className={`cursor-pointer rounded-md px-2 py-0.5 text-xs font-medium tabular-nums transition-colors ${
                        form.hora === t
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                      }`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tipo */}
              <div>
                <label htmlFor="tipo-select" className="text-sm font-medium text-on-surface">Tipo de actividad</label>
                <select id="tipo-select" value={form.tipo}
                  onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}
                  className="mt-1.5 block w-full appearance-none rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 pr-8 text-sm text-on-surface outline-none transition-colors focus:border-primary">
                  {TIPOS_ACTIVIDAD.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                {form.tipo === "Otro" && (
                  <input
                    type="text"
                    placeholder="Especificá el tipo..."
                    value={form.tipoCustom}
                    onChange={e => setForm(f => ({ ...f, tipoCustom: e.target.value }))}
                    className="mt-2 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors focus:border-primary"
                  />
                )}
              </div>
            </div>

            {/* ── Temporada ── */}
            <div>
              <p id="temporada-label" className="text-sm font-medium text-on-surface">Temporada</p>
              <p className="mt-0.5 text-xs text-on-surface-variant">
                Usá &quot;Invierno&quot; o &quot;Verano&quot; si la capilla cambia el horario según la época del año.
              </p>
              <div role="group" aria-labelledby="temporada-label" className="mt-2 grid grid-cols-3 gap-2">
                {TEMPORADAS.map(temp => (
                  <button key={temp.value} type="button"
                    onClick={() => setForm(f => ({ ...f, temporada: temp.value }))}
                    aria-pressed={form.temporada === temp.value}
                    className={`cursor-pointer rounded-lg border py-2.5 text-xs font-medium transition-colors ${
                      form.temporada === temp.value
                        ? TEMP_BTN_ACTIVE[temp.value]
                        : "border-outline-variant bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                    }`}>
                    {temp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Observación (optional) ── */}
            <div>
              {!form.showObs ? (
                <button type="button" onClick={() => setForm(f => ({ ...f, showObs: true }))}
                  className="cursor-pointer text-xs font-medium text-on-surface-variant transition-colors hover:text-primary">
                  + Agregar observación especial
                </button>
              ) : (
                <div>
                  <label htmlFor="obs-input" className="text-sm font-medium text-on-surface">
                    Observación <span className="font-normal text-on-surface-variant">(opcional)</span>
                  </label>
                  <p className="mt-0.5 text-xs text-on-surface-variant">
                    Ej: &quot;Todos los días 11 de cada mes — Misa de Enfermos&quot;, &quot;Solo en Semana Santa&quot;, etc.
                  </p>
                  <input id="obs-input" type="text" value={form.observacion}
                    onChange={e => setForm(f => ({ ...f, observacion: e.target.value }))}
                    placeholder='Ej: "Solo los primeros domingos del mes"'
                    className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
                  />
                </div>
              )}
            </div>

            {/* ── Actions ── */}
            <div className="flex gap-3 border-t border-outline-variant/20 pt-4">
              <button type="button" onClick={() => { setShowPanel(false); setError(null); }}
                className="cursor-pointer flex-1 rounded-lg border border-outline-variant px-4 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container">
                Cancelar
              </button>
              <button type="button" onClick={handleAdd}
                disabled={isPending || (form.modo === "semanal" ? form.dias.length === 0 : !form.diaMes)}
                className="flex flex-2 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container disabled:cursor-not-allowed disabled:opacity-50">
                {isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Guardando...</>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    {form.modo === "mensual"
                      ? form.diaMes ? `Agregar misa del día ${form.diaMes}` : "Escribí el día del mes"
                      : form.dias.length === 0
                      ? "Seleccioná un día"
                      : form.dias.length === 1
                        ? "Agregar horario"
                        : `Agregar ${form.dias.length} horarios`}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Registered schedules ── */}
      <section className="mt-8 pb-10">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-on-surface">
            Horarios registrados
            {horarios.length > 0 && (
              <span className="ml-2 text-sm font-normal text-on-surface-variant">
                ({horarios.length})
              </span>
            )}
          </h2>
        </div>

        {horarios.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-outline-variant/50 py-14 text-center">
            <Clock className="h-10 w-10 text-on-surface-variant/30" />
            <p className="mt-3 text-sm font-medium text-on-surface-variant">Sin horarios registrados</p>
            <p className="mt-1 text-xs text-on-surface-variant">Usá el botón &quot;Agregar&quot; para cargar el primer horario.</p>
            <button onClick={() => openAddFor()}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container">
              <Plus className="h-4 w-4" /> Agregar horario
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {DIAS.map(dia => {
              const dayH = grouped[dia.value] ?? [];
              if (dayH.length === 0) return null;
              const isWeekend = dia.value === 0 || dia.value === 6;
              return (
                <div key={dia.value} className="overflow-hidden rounded-xl bg-surface-container shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
                  <div className={`flex items-center justify-between px-4 py-2.5 ${isWeekend ? "bg-primary/5" : ""}`}>
                    <h3 className={`text-sm font-semibold ${isWeekend ? "text-primary" : "text-on-surface"}`}>
                      {dia.label}
                    </h3>
                    <button onClick={() => openAddFor(dia.value)} aria-label={`Agregar horario para ${dia.label}`}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary">
                      <Plus className="h-3 w-3" /> Agregar
                    </button>
                  </div>
                  <div className="divide-y divide-outline-variant/10">
                    {dayH.map(renderFila)}
                  </div>
                </div>
              );
            })}

            {mensuales.length > 0 && (
              <div className="overflow-hidden rounded-xl bg-surface-container shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
                <div className="flex items-center justify-between px-4 py-2.5">
                  <h3 className="text-sm font-semibold text-on-surface">Misas mensuales</h3>
                  <button onClick={() => openAddFor(undefined, "mensual")} aria-label="Agregar misa mensual"
                    className="cursor-pointer inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary">
                    <Plus className="h-3 w-3" /> Agregar
                  </button>
                </div>
                <div className="divide-y divide-outline-variant/10">
                  {mensuales.map(renderFila)}
                </div>
              </div>
            )}
          </div>
        )}
        {horarios.length > 0 && mensuales.length === 0 && (
          <button onClick={() => openAddFor(undefined, "mensual")}
            className="mt-3 cursor-pointer text-xs font-medium text-on-surface-variant transition-colors hover:text-primary">
            + Agregar una misa de un día fijo del mes (por ejemplo, el 11 de cada mes)
          </button>
        )}
      </section>

      <MisasEspeciales lugarId={id} esEditor={esEditor} />

      <ConfirmDialog
        open={horarioAEliminar !== null}
        title={esEditor ? "Pedir que se quite el horario" : "Eliminar horario"}
        message={
          esEditor
            ? "El horario se quita cuando un administrador apruebe tu pedido."
            : "El horario se borra del sitio. Esta acción no se puede deshacer."
        }
        confirmLabel={esEditor ? "Enviar pedido" : "Eliminar"}
        variant={esEditor ? "primario" : "peligro"}
        loadingLabel={esEditor ? "Enviando..." : "Eliminando..."}
        loading={eliminando}
        onConfirm={() => horarioAEliminar && handleDelete(horarioAEliminar)}
        onCancel={() => setHorarioAEliminar(null)}
      />
    </div>
  );
}

/* ─── Inline edit row ─── */

const inputCls = "mt-1 block w-full rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-xs text-on-surface outline-none transition-colors focus:border-primary";
const selectCls = "mt-1 block w-full appearance-none rounded-lg border border-outline-variant bg-surface-container px-3 py-2 pr-7 text-xs text-on-surface outline-none transition-colors focus:border-primary";

function EditRow({
  horario,
  onSave,
  onCancel,
  isPending,
}: {
  horario: Horario;
  onSave: (fd: FormData) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  return (
    <form action={onSave} className="bg-surface-container-lowest px-4 py-4">
      <div className="flex flex-wrap items-end gap-3">
        {horario.dia_mes != null ? (
          <>
            <div className="w-24">
              <label htmlFor={`dia-mes-${horario.id}`} className="text-xs font-medium text-on-surface-variant">Día del mes</label>
              <input id={`dia-mes-${horario.id}`} name="dia_mes" type="number" min={1} max={31} required
                defaultValue={horario.dia_mes} className={inputCls} />
            </div>
            <label className="flex items-center gap-1.5 pb-2 text-xs text-on-surface">
              <input name="reemplaza_dia" type="checkbox" defaultChecked={horario.reemplaza_dia ?? false}
                className="h-4 w-4 accent-primary" />
              Única misa del día
            </label>
          </>
        ) : (
          <div className="min-w-22.5">
            <label htmlFor={`dia-${horario.id}`} className="text-xs font-medium text-on-surface-variant">Día</label>
            <select id={`dia-${horario.id}`} name="dia_semana" defaultValue={horario.dia_semana ?? 0} className={selectCls}>
              {DIAS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </div>
        )}
        <div className="min-w-27.5">
          <label htmlFor={`hora-${horario.id}`} className="text-xs font-medium text-on-surface-variant">Hora</label>
          <input id={`hora-${horario.id}`} name="hora" type="time" step="900" defaultValue={horario.hora} className={inputCls} />
        </div>
        <div className="min-w-35 flex-1">
          <label htmlFor={`tipo-${horario.id}`} className="text-xs font-medium text-on-surface-variant">Tipo</label>
          <input id={`tipo-${horario.id}`} name="tipo_actividad" type="text" defaultValue={horario.tipo_actividad} className={inputCls} />
        </div>
        <div className="min-w-32.5">
          <label htmlFor={`temp-${horario.id}`} className="text-xs font-medium text-on-surface-variant">Temporada</label>
          <select id={`temp-${horario.id}`} name="temporada" defaultValue={horario.temporada} className={selectCls}>
            {TEMPORADAS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div className="min-w-40 flex-1">
          <label htmlFor={`obs-${horario.id}`} className="text-xs font-medium text-on-surface-variant">Observación</label>
          <input id={`obs-${horario.id}`} name="observacion" type="text" defaultValue={horario.observacion ?? ""} placeholder="(opcional)" className={inputCls} />
        </div>
        <div className="flex items-center gap-1.5 pb-0.5">
          <button type="submit" disabled={isPending}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container disabled:opacity-50">
            {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
            Guardar
          </button>
          <button type="button" onClick={onCancel} aria-label="Cancelar edición"
            className="cursor-pointer rounded-lg border border-outline-variant p-2 text-on-surface-variant transition-colors hover:bg-surface-container">
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>
    </form>
  );
}
