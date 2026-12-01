import { describe, expect, it } from "vitest";
import { avisosParaFecha, fechaTexto, proximosAvisos } from "./agenda-liturgica";

const titulos = (fecha: string) => avisosParaFecha(fecha).map((a) => a.titulo);

describe("avisosParaFecha", () => {
  it("corona de Adviento la semana previa al 1.er domingo (2026: 29/11)", () => {
    expect(titulos("2026-11-21")).toEqual([]);
    expect(titulos("2026-11-22")).toEqual(["Tiempo de armar la corona de Adviento"]);
    expect(titulos("2026-11-29")).toEqual(["Tiempo de armar la corona de Adviento"]);
    expect(titulos("2026-11-30")).toEqual([]);
  });

  it("Inmaculada del 1 al 8 de diciembre", () => {
    expect(titulos("2026-12-05")).toEqual(["Inmaculada Concepción de María"]);
    expect(titulos("2026-12-09")).toEqual([]);
  });

  it("Navidad y Madre de Dios cruzan el año", () => {
    expect(titulos("2026-12-24")).toEqual(["Nochebuena y Navidad"]);
    expect(titulos("2026-12-30")).toEqual(["Santa María, Madre de Dios"]);
    expect(titulos("2027-01-01")).toEqual(["Santa María, Madre de Dios"]);
  });

  it("fechas móviles de 2027 (Pascua 28/3)", () => {
    expect(titulos("2027-02-10")).toEqual(["Miércoles de Ceniza"]);
    expect(titulos("2027-03-25")).toEqual(["Semana Santa"]);
    expect(titulos("2027-03-28")).toEqual(["¡Cristo resucitó!"]);
    expect(titulos("2027-05-16")).toEqual(["Pentecostés"]);
    expect(titulos("2027-05-30")).toEqual(["Corpus Christi"]);
  });

  it("fiestas fijas", () => {
    expect(titulos("2027-07-25")).toEqual(["Santiago Apóstol, patrono de Mendoza"]);
    expect(titulos("2027-11-01")).toEqual(["Todos los Santos y Fieles Difuntos"]);
  });

  it("los textos traen la fecha legible", () => {
    const corona = avisosParaFecha("2026-11-25")[0];
    expect(corona.texto).toContain("domingo 29 de noviembre");
    expect(corona.slug).toBe("como-armar-la-corona-de-adviento");
  });
});

describe("fechaTexto", () => {
  it("formatea día de la semana, día y mes", () => {
    expect(fechaTexto("2026-12-08")).toBe("martes 8 de diciembre");
  });
});

describe("proximosAvisos", () => {
  it("devuelve las próximas fiestas en orden, incluida la que está en curso", () => {
    const ids = proximosAvisos("2026-12-01").map((a) => a.id);
    expect(ids).toEqual(["inmaculada-2026", "navidad-2026", "madre-de-dios-2027"]);
  });

  it("pasa al año siguiente después de Navidad", () => {
    expect(proximosAvisos("2026-12-26", 1)[0].id).toBe("madre-de-dios-2027");
  });
});
