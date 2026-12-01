import { describe, expect, it } from "vitest";
import { parsearHorarios } from "./parser.mjs";

const corto = (texto) => {
  const { filas, dudas } = parsearHorarios(texto);
  return {
    filas: filas.map((f) => "DLMXJVS"[f.dia_semana] + f.hora + (f.temporada !== "Todo el año" ? `(${f.temporada[0]})` : "")).join(" "),
    dudas,
  };
};

describe("parsearHorarios (Catholic Mass Times)", () => {
  it("días sueltos y horas con 'hs.'", () => {
    expect(corto("Viernes: 19:00 hs.\nDomingos: 11:00 hs.")).toEqual({ filas: "V19:00 D11:00", dudas: [] });
  });

  it("rangos de días y horas sin minutos", () => {
    expect(corto("Lunes a Viernes: 19:30 hs.\nSábados: 9:30 y 19:30 hs.\nDomingos: 9:30, 11 y 19 hs.").filas).toBe(
      "L19:30 M19:30 X19:30 J19:30 V19:30 S09:30 S19:30 D09:30 D11:00 D19:00",
    );
  });

  it("varios grupos de días en una misma línea y horas pegadas", () => {
    expect(corto("Sábados 19 hs. Domingos 11 y 20hs.").filas).toBe("S19:00 D11:00 D20:00");
  });

  it("temporada en la línea", () => {
    expect(corto("Martes a Sábado 20 hs (verano)").filas).toBe("M20:00(V) X20:00(V) J20:00(V) V20:00(V) S20:00(V)");
  });

  it("misas mensuales y notas por mes quedan como dudas", () => {
    expect(corto("1er Viernes de cada mes: 8:00 hs.")).toEqual({ filas: "", dudas: ["1er Viernes de cada mes: 8:00 hs."] });
    expect(corto("Domingos: 10:00 (durante Enero).")).toEqual({ filas: "", dudas: ["Domingos: 10:00 (durante Enero)."] });
    expect(corto("Domingos: 9:00 hs.\n\nDía 22 de cada mes: 9:00 - 17:00 hs.")).toEqual({
      filas: "D09:00",
      dudas: ["Día 22 de cada mes: 9:00 - 17:00 hs."],
    });
  });

  it("las celebraciones que no son misa quedan como dudas", () => {
    expect(corto("Viernes: 19:00 (Celebración de la Palabra).\nDomingos y Días de Precepto: 10:00 hs.")).toEqual({
      filas: "D10:00",
      dudas: ["Viernes: 19:00 (Celebración de la Palabra)."],
    });
  });

  it("el guion separa misas", () => {
    expect(corto("Lunes a Sábados: 8:00 - 19:00 hs.\nDomingos: 9:00 - 11:00 - 19:30 hs.").filas).toBe(
      "L08:00 L19:00 M08:00 M19:00 X08:00 X19:00 J08:00 J19:00 V08:00 V19:00 S08:00 S19:00 D09:00 D11:00 D19:30",
    );
  });

  it("bloques por rango de fechas: invierno, verano o a revisar", () => {
    expect(corto("Del 1 de Octubre al 28 de Febrero:\nDomingos: 11:00 - 20:00 hs.\n\nDel 1 de Marzo al 30 de Septiembre:\nDomingos: 11:00 - 19:00 hs.")).toEqual({
      filas: "D11:00(V) D20:00(V) D11:00(I) D19:00(I)",
      dudas: [],
    });
    expect(corto("Horario de Verano (Octubre a Marzo).\nDomingos: 11:00 - 20:00 hs.").filas).toBe("D11:00(V) D20:00(V)");
    const raro = corto("Del 18 de Febrero al 31 de Diciembre:\nDomingos: 9:00 hs.\n\nDel 1 de Enero al 17 de Febrero:\nDomingos: 9:00 - 11:00 hs.");
    expect(raro.filas).toBe("");
    expect(raro.dudas).toHaveLength(2);
  });

  it("un ordinal no corta el segmento", () => {
    expect(corto("1er sábado de mes 18hs. Domingos 10 hs")).toEqual({ filas: "D10:00", dudas: ["1er sábado de mes 18hs"] });
  });

  it("sin datos", () => {
    expect(corto("Horarios no disponibles")).toEqual({ filas: "", dudas: [] });
  });
});
