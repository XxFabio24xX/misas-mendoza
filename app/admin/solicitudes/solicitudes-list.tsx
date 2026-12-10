"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar, Check, Church, Clock, Eye, Inbox, Newspaper, X } from "lucide-react";
import {
  aprobarSolicitudAlta,
  aprobarSolicitudBaja,
  aprobarSolicitudEdicion,
  rechazarSolicitudBaja,
} from "./actions";
import ConfirmDialog from "@/app/components/confirm-dialog";
import { SolicitudDrawer } from "./solicitud-drawer";
import { exigirOk } from "@/lib/resultado";
import { nombreSolicitud, recursoDe, type Recurso } from "@/lib/solicitudes";

export { nombreSolicitud, recursoDe };

export type Solicitud = {
  id: string;
  tipo: "alta" | "baja" | "edicion";
  motivo: string;
  motivo_rechazo?: string | null;
  campo_editado: string | null;
  estado: "pendiente" | "aprobada" | "rechazada";
  created_at: string;
  /** Datos actuales de la capilla (para mostrar antes → después). */
  lugares: ({ nombre: string; departamento: string } & Record<string, unknown>) | null;
  perfiles: { nombre_completo: string; email: string } | null;
  revisor?: { nombre_completo: string } | null;
  datos_propuestos: unknown;
};

export const TIPO_BADGE: Record<Solicitud["tipo"], { label: string; className: string }> = {
  alta: { label: "Alta", className: "bg-primary-fixed text-on-primary-fixed" },
  baja: { label: "Baja", className: "bg-error-container text-on-error-container" },
  edicion: { label: "Edición", className: "bg-secondary-container text-on-secondary-container" },
};

const ICONO: Record<Recurso, typeof Church> = {
  capilla: Church,
  horarios: Clock,
  evento: Calendar,
  articulo: Newspaper,
  misa_especial: Calendar,
};

function datosDe(s: Solicitud): Record<string, unknown> {
  return s.datos_propuestos && typeof s.datos_propuestos === "object"
    ? (s.datos_propuestos as Record<string, unknown>)
    : {};
}

type Copia = {
  boton: string;
  titulo: string;
  confirmar: string;
  mensaje: string;
  peligro: boolean;
};

/** Textos del botón y del diálogo de aprobación, según qué se aprueba. */
export function copiaAprobar(s: Solicitud): Copia {
  const nombre = nombreSolicitud(s);
  const recurso = recursoDe(s);
  if (recurso === "misa_especial") {
    const quitar = datosDe(s).accion === "eliminar";
    return quitar
      ? { boton: "Aprobar", titulo: "Quitar misa especial", confirmar: "Quitar", peligro: true, mensaje: `Se va a quitar la misa especial de ${s.lugares?.nombre ?? "la capilla"}.` }
      : { boton: "Aprobar", titulo: "Publicar misa especial", confirmar: "Publicar", peligro: false, mensaje: `La misa se publica en la ficha de ${s.lugares?.nombre ?? "la capilla"} y en la página de Navidad.` };
  }
  if (recurso === "horarios") {
    const accion = datosDe(s).accion;
    if (accion === "eliminar") {
      return { boton: "Aprobar", titulo: "Quitar horario", confirmar: "Quitar horario", peligro: true, mensaje: `Se va a quitar el horario propuesto de ${s.lugares?.nombre ?? "la capilla"}.` };
    }
    return { boton: "Aprobar", titulo: accion === "agregar" ? "Agregar horario" : "Cambiar horario", confirmar: "Aplicar", peligro: false, mensaje: `El cambio se publica en ${s.lugares?.nombre ?? "la capilla"}.` };
  }
  if (s.tipo === "baja") {
    const que = recurso === "capilla" ? "junto con todos sus horarios" : "del sitio";
    return { boton: "Aprobar baja", titulo: "Aprobar baja", confirmar: "Eliminar", peligro: true, mensaje: `Se va a eliminar "${nombre}" ${que}. No se puede deshacer.` };
  }
  if (s.tipo === "alta") {
    const crear = recurso === "capilla" ? "Crear capilla" : recurso === "evento" ? "Publicar actividad" : "Publicar nota";
    return { boton: "Aprobar", titulo: crear, confirmar: crear, peligro: false, mensaje: `Se va a crear "${nombre}" con los datos propuestos.` };
  }
  return { boton: "Aprobar", titulo: "Aplicar cambios", confirmar: "Aplicar cambios", peligro: false, mensaje: `Se van a aplicar los cambios propuestos a "${nombre}".` };
}

export function SolicitudesList({ initialSolicitudes }: { initialSolicitudes: Solicitud[] }) {
  const router = useRouter();
  const [aprobarTarget, setAprobarTarget] = useState<Solicitud | null>(null);
  const [rechazarTarget, setRechazarTarget] = useState<Solicitud | null>(null);
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [detalleTarget, setDetalleTarget] = useState<Solicitud | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const pendientes = initialSolicitudes.filter((s) => s.estado === "pendiente");
  const resueltas = initialSolicitudes.filter((s) => s.estado !== "pendiente");

  const handleAprobar = async () => {
    if (!aprobarTarget) return;
    setBusy(true);
    setError(null);
    setAviso(null);
    try {
      if (aprobarTarget.tipo === "alta") exigirOk(await aprobarSolicitudAlta(aprobarTarget.id));
      else if (aprobarTarget.tipo === "edicion") exigirOk(await aprobarSolicitudEdicion(aprobarTarget.id));
      else exigirOk(await aprobarSolicitudBaja(aprobarTarget.id));
      setAviso(`Aprobada: ${nombreSolicitud(aprobarTarget)}.`);
      setDetalleTarget(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo aprobar la solicitud.");
    }
    setAprobarTarget(null);
    setBusy(false);
  };

  const handleRechazar = async () => {
    if (!rechazarTarget) return;
    setBusy(true);
    setError(null);
    setAviso(null);
    try {
      exigirOk(await rechazarSolicitudBaja(rechazarTarget.id, motivoRechazo));
      setAviso(`Rechazada: ${nombreSolicitud(rechazarTarget)}. Quien la envió va a ver el motivo en "Mis solicitudes".`);
      setDetalleTarget(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo rechazar la solicitud.");
    }
    setRechazarTarget(null);
    setMotivoRechazo("");
    setBusy(false);
  };

  const pedirRechazo = (s: Solicitud) => {
    setMotivoRechazo("");
    setRechazarTarget(s);
  };

  const copia = aprobarTarget ? copiaAprobar(aprobarTarget) : null;

  return (
    <div className="mt-6 space-y-8">
      {error && (
        <div role="alert" className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">
          {error}
        </div>
      )}
      {aviso && (
        <div role="status" className="rounded-lg bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
          {aviso}
        </div>
      )}

      <ConfirmDialog
        open={aprobarTarget !== null}
        title={copia?.titulo ?? "Aprobar"}
        message={copia?.mensaje ?? ""}
        confirmLabel={copia?.confirmar ?? "Aprobar"}
        variant={copia?.peligro ? "peligro" : "primario"}
        loadingLabel={copia?.peligro ? "Eliminando..." : "Aplicando..."}
        loading={busy}
        onConfirm={handleAprobar}
        onCancel={() => setAprobarTarget(null)}
      />

      <ConfirmDialog
        open={rechazarTarget !== null}
        title="Rechazar solicitud"
        message={rechazarTarget ? `"${nombreSolicitud(rechazarTarget)}" no se va a aplicar.` : ""}
        confirmLabel="Rechazar"
        loadingLabel="Rechazando..."
        loading={busy}
        onConfirm={handleRechazar}
        onCancel={() => setRechazarTarget(null)}
      >
        <label htmlFor="motivo-rechazo" className="mt-4 block text-sm font-medium text-on-surface">
          Motivo <span className="font-normal text-on-surface-variant">(lo ve quien la envió)</span>
        </label>
        <textarea
          id="motivo-rechazo"
          rows={3}
          value={motivoRechazo}
          onChange={(e) => setMotivoRechazo(e.target.value)}
          placeholder="Ej: El horario de los sábados es a las 19, lo confirmé con la secretaría."
          className="mt-1.5 block w-full resize-y rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none focus:border-primary"
        />
      </ConfirmDialog>

      {detalleTarget && (
        <SolicitudDrawer
          solicitud={detalleTarget}
          onClose={() => setDetalleTarget(null)}
          acciones={
            detalleTarget.estado === "pendiente"
              ? {
                  aprobar: copiaAprobar(detalleTarget).boton,
                  peligro: copiaAprobar(detalleTarget).peligro,
                  ocupado: busy,
                  onAprobar: () => setAprobarTarget(detalleTarget),
                  onRechazar: () => pedirRechazo(detalleTarget),
                }
              : undefined
          }
        />
      )}

      {pendientes.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-low py-12 text-center">
          <Inbox className="h-8 w-8 text-on-surface-variant" />
          <p className="text-sm text-on-surface-variant">No hay solicitudes pendientes.</p>
        </div>
      )}

      {pendientes.length > 0 && (
        <div className="space-y-3">
          {pendientes.map((s) => {
            const Icono = ICONO[recursoDe(s)];
            const c = copiaAprobar(s);
            return (
              <div key={s.id} className="rounded-xl bg-secondary-container p-5 shadow-[0_4px_16px_rgba(118,146,131,0.06)]">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-on-surface">
                      <Icono className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      {nombreSolicitud(s)}
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TIPO_BADGE[s.tipo].className}`}>
                        {TIPO_BADGE[s.tipo].label}
                      </span>
                      {s.lugares && (
                        <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          {s.lugares.departamento}
                        </span>
                      )}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm text-on-surface-variant">{s.motivo}</p>
                    {s.tipo === "edicion" && recursoDe(s) === "capilla" && s.campo_editado && (
                      <p className="mt-1 text-sm text-on-surface">
                        <span className="text-on-surface-variant">Cambia:</span> {s.campo_editado}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-on-surface-variant">
                      Enviada por {s.perfiles?.nombre_completo ?? "—"} ·{" "}
                      {format(new Date(s.created_at), "d MMM yyyy, HH:mm", { locale: es })}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      onClick={() => setDetalleTarget(s)}
                      className="flex min-h-11 items-center gap-1.5 rounded-lg border border-outline-variant px-3.5 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container"
                    >
                      <Eye className="h-4 w-4" />
                      Ver detalle
                    </button>
                    <button
                      onClick={() => pedirRechazo(s)}
                      disabled={busy}
                      className="flex min-h-11 items-center gap-1.5 rounded-lg border border-outline-variant px-3.5 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container disabled:opacity-50"
                    >
                      <X className="h-4 w-4" />
                      Rechazar
                    </button>
                    <button
                      onClick={() => setAprobarTarget(s)}
                      disabled={busy}
                      className={`flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
                        c.peligro ? "bg-error text-on-error hover:bg-error/90" : "bg-primary text-on-primary hover:bg-primary/90"
                      }`}
                    >
                      <Check className="h-4 w-4" />
                      {c.boton}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {resueltas.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
            Resueltas recientemente
          </h2>
          <div className="mt-3 space-y-2">
            {resueltas.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setDetalleTarget(s)}
                className="flex w-full flex-col gap-1 rounded-lg bg-surface-container-low px-4 py-3 text-left text-sm transition-colors hover:bg-surface-container md:flex-row md:items-center md:justify-between"
              >
                <span className="min-w-0">
                  <span className="text-on-surface">{nombreSolicitud(s)}</span>
                  <span className="ml-2 text-xs text-on-surface-variant">
                    {TIPO_BADGE[s.tipo].label} · {format(new Date(s.created_at), "d MMM yyyy", { locale: es })}
                    {s.revisor?.nombre_completo ? ` · resolvió ${s.revisor.nombre_completo}` : ""}
                  </span>
                  {s.motivo_rechazo && (
                    <span className="mt-0.5 block text-xs text-on-surface-variant">Motivo: {s.motivo_rechazo}</span>
                  )}
                </span>
                <span
                  className={`inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    s.estado === "rechazada" ? "bg-error-container text-on-error-container" : "bg-primary/10 text-primary"
                  }`}
                >
                  {s.estado === "rechazada" ? "Rechazada" : "Aprobada"}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
