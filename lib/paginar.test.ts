import { describe, expect, it } from "vitest";
import { TAMANO_PAGINA, traerTodas } from "./paginar";

/** Simula una tabla de `total` filas que se sirve de a páginas como PostgREST. */
function tabla(total: number) {
  const filas = Array.from({ length: total }, (_, i) => ({ id: i }));
  const pedidos: [number, number][] = [];
  const pagina = async (desde: number, hasta: number) => {
    pedidos.push([desde, hasta]);
    return { data: filas.slice(desde, hasta + 1), error: null };
  };
  return { pagina, pedidos };
}

describe("traerTodas", () => {
  it("junta todas las filas aunque pasen el límite de una página", async () => {
    const { pagina, pedidos } = tabla(TAMANO_PAGINA * 2 + 5);
    const { data } = await traerTodas(pagina);
    expect(data).toHaveLength(TAMANO_PAGINA * 2 + 5);
    expect(pedidos).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ]);
  });

  it("hace una sola consulta si entra en una página", async () => {
    const { pagina, pedidos } = tabla(740);
    const { data } = await traerTodas(pagina);
    expect(data).toHaveLength(740);
    expect(pedidos).toHaveLength(1);
  });

  it("pide una página más cuando el total es múltiplo exacto", async () => {
    const { pagina, pedidos } = tabla(TAMANO_PAGINA);
    const { data } = await traerTodas(pagina);
    expect(data).toHaveLength(TAMANO_PAGINA);
    expect(pedidos).toHaveLength(2);
  });

  it("devuelve el error sin datos parciales", async () => {
    const { data, error } = await traerTodas(async () => ({ data: null, error: new Error("falló") }));
    expect(data).toBeNull();
    expect(error).toBeInstanceOf(Error);
  });
});
