import { describe, expect, it } from "vitest";
import {
  calcularPascua,
  colorParaFecha,
  describirDia,
  hoyEnMendoza,
  hoyLocal,
  isoFecha,
  proximoCambio,
  rangosLiturgicos,
  tramoParaFecha,
} from "./tiempo-liturgico";

describe("calcularPascua", () => {
  it("coincide con fechas conocidas", () => {
    expect(isoFecha(calcularPascua(2024))).toBe("2024-03-31");
    expect(isoFecha(calcularPascua(2025))).toBe("2025-04-20");
    expect(isoFecha(calcularPascua(2026))).toBe("2026-04-05");
    expect(isoFecha(calcularPascua(2027))).toBe("2027-03-28");
    expect(isoFecha(calcularPascua(2028))).toBe("2028-04-16");
  });
});

describe("colorParaFecha", () => {
  const rangos = rangosLiturgicos(2026, 2027);
  const casos: [string, string, string][] = [
    ["2026-11-28", "verde", "Tiempo Ordinario"],
    ["2026-11-29", "morado", "Adviento"],
    ["2026-12-12", "morado", "Adviento"],
    ["2026-12-13", "rosa", "Domingo Gaudete"],
    ["2026-12-14", "morado", "Adviento"],
    ["2026-12-24", "morado", "Adviento"],
    ["2026-12-25", "blanco", "Navidad"],
    ["2027-01-01", "blanco", "Navidad"],
    ["2027-01-10", "blanco", "Navidad"], // Bautismo del Señor
    ["2027-01-11", "verde", "Tiempo Ordinario"],
    ["2027-02-09", "verde", "Tiempo Ordinario"],
    ["2027-02-10", "morado", "Cuaresma"], // Ceniza
    ["2027-03-07", "rosa", "Domingo Laetare"],
    ["2027-03-08", "morado", "Cuaresma"],
    ["2027-03-21", "rojo", "Domingo de Ramos"],
    ["2027-03-22", "morado", "Semana Santa"],
    ["2027-03-26", "rojo", "Viernes Santo"],
    ["2027-03-27", "morado", "Sábado Santo"],
    ["2027-03-28", "blanco", "Tiempo Pascual"],
    ["2027-05-15", "blanco", "Tiempo Pascual"],
    ["2027-05-16", "rojo", "Pentecostés"],
    ["2027-05-17", "verde", "Tiempo Ordinario"],
  ];
  it.each(casos)("%s → %s (%s)", (fecha, color, nombre) => {
    expect(colorParaFecha(rangos, fecha)).toBe(color);
    expect(tramoParaFecha(rangos, fecha)?.nombre).toBe(nombre);
  });

  it("la Navidad cruza el año: el 1 de enero del primer año es blanco", () => {
    expect(colorParaFecha(rangos, "2026-01-01")).toBe("blanco");
    expect(colorParaFecha(rangosLiturgicos(2026, 2026), "2026-01-11")).toBe("blanco"); // Bautismo 2026
    expect(colorParaFecha(rangosLiturgicos(2026, 2026), "2026-01-12")).toBe("verde");
  });

  it("devuelve verde fuera del rango", () => {
    expect(colorParaFecha(rangos, "2020-06-01")).toBe("verde");
    expect(colorParaFecha(rangos, "2028-01-05")).toBe("blanco"); // Navidad 2027 sigue
    expect(colorParaFecha(rangos, "2028-01-10")).toBe("verde"); // Bautismo 2028: 9/1
    expect(colorParaFecha(rangos, "2031-06-01")).toBe("verde");
  });

  it("los tramos quedan ordenados", () => {
    const fechas = rangosLiturgicos(2025, 2030).map((t) => t.desde);
    expect([...fechas].sort()).toEqual(fechas);
  });
});

describe("proximoCambio", () => {
  it("salta tramos del mismo color", () => {
    const rangos = rangosLiturgicos(2026, 2027);
    expect(proximoCambio(rangos, "2026-11-28")).toMatchObject({ desde: "2026-11-29", color: "morado" });
    expect(proximoCambio(rangos, "2026-12-14")).toMatchObject({ desde: "2026-12-25", color: "blanco" });
  });
});

describe("describirDia", () => {
  const casos: [string, string, string | null, string][] = [
    ["2026-11-22", "Tiempo Ordinario", "34.º domingo", "A"], // Cristo Rey
    ["2026-11-28", "Tiempo Ordinario", "34.ª semana", "A"],
    ["2026-11-29", "Adviento", "1.º domingo", "B"],
    ["2026-12-02", "Adviento", "1.ª semana", "B"],
    ["2026-12-13", "Adviento", "Domingo Gaudete", "B"],
    ["2026-12-20", "Adviento", "4.º domingo", "B"],
    ["2026-12-25", "Tiempo de Navidad", "Natividad del Señor", "B"],
    ["2027-01-01", "Tiempo de Navidad", null, "B"],
    ["2027-01-10", "Tiempo de Navidad", "Bautismo del Señor", "B"],
    ["2027-01-11", "Tiempo Ordinario", "1.ª semana", "B"],
    ["2027-01-17", "Tiempo Ordinario", "2.º domingo", "B"],
    ["2027-02-10", "Cuaresma", "Miércoles de Ceniza", "B"],
    ["2027-02-12", "Cuaresma", "después de Ceniza", "B"],
    ["2027-02-14", "Cuaresma", "1.º domingo", "B"],
    ["2027-03-07", "Cuaresma", "Domingo Laetare", "B"],
    ["2027-03-21", "Semana Santa", "Domingo de Ramos", "B"],
    ["2027-03-23", "Semana Santa", null, "B"],
    ["2027-03-25", "Triduo Pascual", "Jueves Santo", "B"],
    ["2027-03-26", "Triduo Pascual", "Viernes Santo", "B"],
    ["2027-03-27", "Triduo Pascual", "Sábado Santo", "B"],
    ["2027-03-28", "Tiempo Pascual", "Domingo de Resurrección", "B"],
    ["2027-04-04", "Tiempo Pascual", "2.º domingo", "B"],
    ["2027-05-16", "Pentecostés", null, "B"],
    ["2027-11-21", "Tiempo Ordinario", "34.º domingo", "B"],
    ["2027-11-28", "Adviento", "1.º domingo", "C"],
  ];
  it.each(casos)("%s → %s, %s, ciclo %s", (fecha, tiempo, detalle, ciclo) => {
    expect(describirDia(fecha)).toMatchObject({ tiempo, detalle, ciclo });
  });

  it("el color coincide con el calendario de colores", () => {
    expect(describirDia("2026-11-29").color).toBe("morado");
    expect(describirDia("2027-03-26").color).toBe("rojo");
    expect(describirDia("2027-03-28").color).toBe("blanco");
  });
});

describe("hoyLocal", () => {
  it("formatea la fecha local con ceros", () => {
    expect(hoyLocal(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("hoyEnMendoza", () => {
  it("usa la hora de Mendoza (UTC-3)", () => {
    expect(hoyEnMendoza(new Date("2026-11-29T02:30:00Z"))).toBe("2026-11-28");
    expect(hoyEnMendoza(new Date("2026-11-29T03:30:00Z"))).toBe("2026-11-29");
  });
});
