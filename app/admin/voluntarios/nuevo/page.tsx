"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { crearVoluntario } from "../actions";
import { DEPARTAMENTOS } from "@/lib/departamentos";

export default function NuevoVoluntarioPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rol, setRol] = useState<"editor" | "admin_departamento" | "super_admin">("editor");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await crearVoluntario(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    router.push("/admin/voluntarios");
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/voluntarios"
          aria-label="Volver a voluntarios"
          className="rounded-lg p-2.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-on-surface md:text-2xl">
            Nuevo voluntario
          </h1>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Creá un nuevo coordinador y asignále un departamento.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="nombre"
            className="text-sm font-medium text-on-surface"
          >
            Nombre Completo
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            placeholder="Ej: María Rodríguez"
            className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="text-sm font-medium text-on-surface"
          >
            Correo Electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="off"
            placeholder="maria.r@ejemplo.com"
            className="mt-1.5 block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="text-sm font-medium text-on-surface"
          >
            Contraseña temporal <span className="font-normal text-on-surface-variant">(mínimo 12 caracteres; la persona la cambia después)</span>
          </label>
          <div className="relative mt-1.5">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={12}
              autoComplete="new-password"
              placeholder="••••••••"
              className="block w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 pr-10 text-sm text-on-surface outline-none transition-colors placeholder:text-on-surface-variant/50 focus:border-primary"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant transition-colors hover:text-on-surface"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="rol" className="text-sm font-medium text-on-surface">
            Rol
          </label>
          <select
            id="rol"
            name="rol"
            value={rol}
            onChange={(e) => setRol(e.target.value as typeof rol)}
            className="mt-1.5 block w-full appearance-none rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 pr-8 text-sm text-on-surface outline-none transition-colors focus:border-primary"
          >
            <option value="editor">Editor</option>
            <option value="admin_departamento">Admin de Departamento</option>
            <option value="super_admin">Super Admin</option>
          </select>
          {rol === "super_admin" && (
            <p className="mt-1.5 text-xs text-on-surface-variant">
              El Super Admin tiene acceso completo a todas las capillas, eventos y voluntarios.
            </p>
          )}
          {rol === "admin_departamento" && (
            <p className="mt-1.5 text-xs text-on-surface-variant">
              Aprueba solicitudes y edita capillas directo, pero solo dentro de su departamento.
            </p>
          )}
          {rol === "editor" && (
            <p className="mt-1.5 text-xs text-on-surface-variant">
              Propone altas, bajas y ediciones de su departamento, sujetas a aprobación.
            </p>
          )}
        </div>

        {(rol === "editor" || rol === "admin_departamento") && (
          <div>
            <label
              htmlFor="departamento"
              className="text-sm font-medium text-on-surface"
            >
              Departamento Asignado
            </label>
            <select
              id="departamento"
              name="departamento"
              required
              defaultValue=""
              className="mt-1.5 block w-full appearance-none rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 pr-8 text-sm text-on-surface outline-none transition-colors focus:border-primary"
            >
              <option value="" disabled>
                Seleccioná un departamento...
              </option>
              {DEPARTAMENTOS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <div role="status" aria-live="polite" className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <Link
            href="/admin/voluntarios"
            className="flex-1 rounded-lg border border-outline-variant px-4 py-2.5 text-center text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creando...
              </>
            ) : (
              "Crear Voluntario"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
