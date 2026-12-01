import "server-only";
import { unstable_rethrow } from "next/navigation";
import { AuthError } from "./auth-server";

/**
 * Errores de las Server Actions que el voluntario tiene que ver tal cual.
 *
 * En producción Next reemplaza el mensaje de cualquier error que se lanza
 * desde una Server Action por uno genérico en inglés, así que `throw` no sirve
 * para avisarle algo al usuario: las acciones devuelven `{ error }`. Para eso:
 * - `ErrorUsuario` (y `AuthError`): su mensaje llega tal cual.
 * - Cualquier otro error (Postgres, Supabase, bugs): se registra en el log del
 *   servidor y el usuario ve un mensaje genérico en español.
 */
export class ErrorUsuario extends Error {}

/** Lo que devuelve la acción (si devuelve algo) más un `error` opcional. */
type DatosDe<T> = [Exclude<T, void | undefined | null>] extends [never]
  ? object // la acción no devuelve nada: solo puede traer `error`
  : Partial<Exclude<T, void | undefined | null>>;
export type ResultadoAccion<T = void> = { error?: string } & DatosDe<T>;

const ERROR_GENERICO =
  "No se pudo guardar. Probá de nuevo en un momento; si sigue fallando, avisale al administrador.";

/** Traducciones de errores conocidos de Supabase/Postgres que sí conviene explicar. */
const TRADUCCIONES: [RegExp, string][] = [
  [/already (been )?registered|already exists.*email|email.*already/i, "Ya existe una cuenta con ese email."],
  [/password.*(at least|should be|weak)/i, "La contraseña es demasiado débil: usá al menos 12 caracteres."],
  [/invalid.*email|email.*invalid/i, "El email no tiene un formato válido."],
  [/duplicate key/i, "Ya existe un registro con esos datos."],
  [/violates foreign key/i, "Ese dato está en uso por otro registro y no se puede cambiar así."],
];

export function mensajeDeError(e: unknown): string {
  if (e instanceof ErrorUsuario || e instanceof AuthError) return e.message;
  const texto = e instanceof Error ? e.message : String(e);
  for (const [patron, traduccion] of TRADUCCIONES) {
    if (patron.test(texto)) return traduccion;
  }
  console.error("Error en Server Action:", e);
  return ERROR_GENERICO;
}

/**
 * Corre el cuerpo de una Server Action y convierte cualquier error en
 * `{ error }`. `redirect()` y `notFound()` se dejan pasar (son errores de
 * control de flujo de Next).
 */
export async function ejecutar<T>(cuerpo: () => Promise<T>): Promise<ResultadoAccion<T>> {
  try {
    const r = await cuerpo();
    return (r ?? {}) as ResultadoAccion<T>;
  } catch (e) {
    unstable_rethrow(e);
    return { error: mensajeDeError(e) } as ResultadoAccion<T>;
  }
}
