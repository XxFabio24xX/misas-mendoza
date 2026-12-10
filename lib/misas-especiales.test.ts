import { describe, expect, it } from "vitest";
import { agruparPorFecha, celebracionDeFecha, fechaLarga, fiestasDe, type MisaEspecial } from "./misas-especiales";

describe("fiestasDe", () => {
  it("en diciembre usa las fiestas de este año, con Año Nuevo en el siguiente", () => {
    const f = fiestasDe("2026-12-10");
    expect(f.anio).toBe(2026);
    expect(f.fechas.map((x) => x.fecha)).toEqual(["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]);
  });

  it("en enero sigue mostrando las fiestas que acaban de pasar", () => {
    expect(fiestasDe("2027-01-01").anio).toBe(2026);
  });
});

describe("celebracionDeFecha", () => {
  it("nombra las fechas de las fiestas y no otras", () => {
    expect(celebracionDeFecha("2026-12-24")).toBe("Nochebuena");
    expect(celebracionDeFecha("2027-01-01")).toBe("Año Nuevo");
    expect(celebracionDeFecha("2026-12-08")).toBeNull();
  });
});

describe("fechaLarga", () => {
  it("escribe la fecha con el día de la semana", () => {
    expect(fechaLarga("2026-12-24")).toBe("jueves 24 de diciembre");
  });
});

describe("agruparPorFecha", () => {
  const lugares = [
    { id: "a", nombre: "Basílica San Francisco", slug: "basilica-san-francisco", departamento: "Capital" },
    { id: "b", nombre: "Parroquia Cristo Rey", slug: "parroquia-cristo-rey", departamento: "Guaymallén" },
    { id: "c", nombre: "Catedral", slug: "catedral", departamento: "Capital" },
  ];
  const m = (id: string, lugar_id: string, fecha: string, hora: string): MisaEspecial => ({
    id, lugar_id, fecha, hora, celebracion: "x", tipo_actividad: "Misa", observacion: null,
  });

  it("agrupa por fecha, departamento y capilla, en orden", () => {
    const g = agruparPorFecha(
      [m("1", "b", "2026-12-25", "10:00"), m("2", "a", "2026-12-24", "21:00"), m("3", "a", "2026-12-24", "19:00"), m("4", "c", "2026-12-24", "20:00")],
      lugares,
    );
    expect(g.map((x) => x.fecha)).toEqual(["2026-12-24", "2026-12-25"]);
    expect(g[0].celebracion).toBe("Nochebuena");
    expect(g[0].departamentos[0].lugares.map((l) => l.lugar.nombre)).toEqual(["Basílica San Francisco", "Catedral"]);
    expect(g[0].departamentos[0].lugares[0].misas.map((x) => x.hora)).toEqual(["19:00", "21:00"]);
  });

  it("descarta misas de capillas que no están visibles", () => {
    expect(agruparPorFecha([m("1", "oculta", "2026-12-24", "20:00")], lugares)).toEqual([]);
  });
});
