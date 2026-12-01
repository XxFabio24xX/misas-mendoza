/**
 * Del lado del cliente: las Server Actions devuelven `{ error }` en vez de
 * lanzar (ver lib/acciones.ts). exigirOk lo vuelve a lanzar como Error, así los
 * try/catch de los formularios muestran el mensaje en español sin cambios.
 */
export function exigirOk<T extends { error?: string }>(resultado: T): T {
  if (resultado?.error) throw new Error(resultado.error);
  return resultado;
}
