import { describe, expect, it } from "vitest";
import { isoAPartesMendoza, mendozaAIso } from "./fecha-mendoza";

describe("mendozaAIso", () => {
  it("interpreta la hora como de Mendoza (UTC-3), no del servidor", () => {
    expect(mendozaAIso("2026-12-08T19:00:00")).toBe("2026-12-08T22:00:00.000Z");
    expect(mendozaAIso("2026-12-08T19:00")).toBe("2026-12-08T22:00:00.000Z");
  });

  it("pasa de día cuando la hora local es de noche", () => {
    expect(mendozaAIso("2026-12-24T23:30")).toBe("2026-12-25T02:30:00.000Z");
  });

  it("toma una fecha sola como medianoche", () => {
    expect(mendozaAIso("2026-07-09")).toBe("2026-07-09T03:00:00.000Z");
  });

  it("respeta un texto que ya trae zona", () => {
    expect(mendozaAIso("2026-12-08T22:00:00.000Z")).toBe("2026-12-08T22:00:00.000Z");
    expect(mendozaAIso("2026-12-08T19:00:00-03:00")).toBe("2026-12-08T22:00:00.000Z");
  });

  it("devuelve null ante textos inválidos", () => {
    expect(mendozaAIso("")).toBeNull();
    expect(mendozaAIso("mañana")).toBeNull();
  });
});

describe("isoAPartesMendoza", () => {
  it("devuelve fecha y hora de Mendoza", () => {
    expect(isoAPartesMendoza("2026-12-08T22:00:00.000Z")).toEqual({ fecha: "2026-12-08", hora: "19:00" });
    expect(isoAPartesMendoza("2026-12-25T02:30:00+00:00")).toEqual({ fecha: "2026-12-24", hora: "23:30" });
  });

  it("es la inversa de mendozaAIso (editar y guardar no corre la hora)", () => {
    const iso = mendozaAIso("2026-03-15T08:15")!;
    const { fecha, hora } = isoAPartesMendoza(iso);
    expect(mendozaAIso(`${fecha}T${hora}`)).toBe(iso);
  });

  it("devuelve vacío sin fecha", () => {
    expect(isoAPartesMendoza(null)).toEqual({ fecha: "", hora: "" });
  });
});
