/**
 * Supabase (PostgREST) devuelve como máximo 1000 filas por consulta y corta en
 * silencio el resto. Para tablas que pueden pasar ese número (horarios ya anda
 * por las 750 filas), pedir por páginas hasta que una venga incompleta.
 *
 * La consulta tiene que tener un orden estable (por ejemplo `.order("id")`),
 * si no las páginas pueden repetir o saltear filas.
 *
 *   const { data } = await traerTodas((desde, hasta) =>
 *     supabase.from("horarios").select("*").order("id").range(desde, hasta));
 */
export const TAMANO_PAGINA = 1000;

type Resultado<T> = { data: T[] | null; error: unknown };

export async function traerTodas<T>(
  pagina: (desde: number, hasta: number) => PromiseLike<Resultado<T>>,
): Promise<Resultado<T>> {
  const filas: T[] = [];
  for (let desde = 0; ; desde += TAMANO_PAGINA) {
    const { data, error } = await pagina(desde, desde + TAMANO_PAGINA - 1);
    if (error) return { data: null, error };
    filas.push(...(data ?? []));
    if (!data || data.length < TAMANO_PAGINA) return { data: filas, error: null };
  }
}
