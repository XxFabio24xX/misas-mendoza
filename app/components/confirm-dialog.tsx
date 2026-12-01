"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  /** Texto del botón mientras la acción corre. */
  loadingLabel?: string;
  /** "peligro" (rojo, para borrar) o "primario" (aprobar, enviar, crear). */
  variant?: "peligro" | "primario";
  /** Contenido extra entre el mensaje y los botones (por ejemplo un motivo). */
  children?: React.ReactNode;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Eliminar",
  variant = "peligro",
  loadingLabel = variant === "peligro" ? "Eliminando..." : "Procesando...",
  children,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // <dialog> nativo con showModal(): Escape, focus trap y aria-modal los da el navegador.
  useEffect(() => {
    if (open) dialogRef.current?.showModal();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      onCancel={(e) => {
        // Bloquea Escape mientras la acción está en curso.
        if (loading) e.preventDefault();
      }}
      onClose={onCancel}
      className="m-auto w-full max-w-sm rounded-xl bg-secondary-container p-6 text-inherit shadow-[0_12px_32px_rgba(118,146,131,0.08)] backdrop:bg-black/40"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {variant === "peligro" ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-error-container/50">
              <AlertTriangle className="h-5 w-5 text-error" />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </div>
          )}
          <h3 id="confirm-dialog-title" className="text-lg font-semibold text-on-surface">
            {title}
          </h3>
        </div>
        <button
          onClick={onCancel}
          aria-label="Cerrar"
          className="rounded-lg p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-3 text-sm text-on-surface-variant">{message}</p>
      {children}
      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={onCancel}
          disabled={loading}
          className="flex-1 rounded-lg border border-outline-variant px-4 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${
            variant === "peligro"
              ? "bg-error text-on-error hover:bg-error/90"
              : "bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container"
          }`}
        >
          {loading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> {loadingLabel}</>
          ) : (
            confirmLabel
          )}
        </button>
      </div>
    </dialog>
  );
}
