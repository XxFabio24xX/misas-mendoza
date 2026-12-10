import { describe, expect, it } from "vitest";
import { aplicarCambios, camposCambiados, descripcionPublica } from "./capilla-campos";

const actual = {
  nombre: "Parroquia San José",
  telefono: null,
  email: "a@b.com",
  activo: true,
  lat: -32.890812345,
  lng: -68.8272,
  descripcion: "",
};

describe("camposCambiados", () => {
  it("detecta solo los campos que cambiaron", () => {
    const propuesto = { ...actual, telefono: "261 123", lat: -32.8908, lng: -68.8272 };
    expect(camposCambiados(actual, propuesto)).toEqual(["ubicacion", "telefono"]);
  });

  it("trata vacío, null y undefined como lo mismo", () => {
    expect(camposCambiados(actual, { ...actual, telefono: "", descripcion: null })).toEqual([]);
  });

  it("ignora diferencias mínimas de coordenadas", () => {
    expect(camposCambiados(actual, { ...actual, lat: -32.8908123451 })).toEqual([]);
  });

  it("compara booleanos", () => {
    expect(camposCambiados(actual, { ...actual, activo: false })).toEqual(["activo"]);
  });
});

describe("aplicarCambios", () => {
  it("aplica solo los campos de la propuesta y conserva cambios posteriores", () => {
    // Otro admin cambió el email después de que el editor propuso el teléfono.
    const ahora = { ...actual, email: "nuevo@b.com" };
    const propuesto = { ...actual, telefono: "261 123", _cambios: ["telefono"] };
    expect(aplicarCambios(ahora, propuesto)).toMatchObject({ telefono: "261 123", email: "nuevo@b.com" });
  });

  it("aplica lat y lng juntos para la ubicación", () => {
    const propuesto = { ...actual, lat: -33, lng: -69, _cambios: ["ubicacion"] };
    expect(aplicarCambios(actual, propuesto)).toMatchObject({ lat: -33, lng: -69 });
  });

  it("sin _cambios (solicitudes viejas) aplica todo lo propuesto", () => {
    expect(aplicarCambios(actual, { ...actual, nombre: "Otro" })).toMatchObject({ nombre: "Otro" });
  });
});

describe("descripcionPublica", () => {
  it("saca el aviso interno de ubicación aproximada", () => {
    expect(
      descripcionPublica("Capilla de la parroquia Nuestra Señora de la Candelaria. Ubicación aproximada (aprox. (calle)): revisar el pin en el mapa, cargar horarios y activarla."),
    ).toBe("Capilla de la parroquia Nuestra Señora de la Candelaria.");
  });

  it("deja intacta una descripción normal, con sus saltos de línea", () => {
    expect(descripcionPublica("Adoración: lunes a viernes\nConfesiones: 18:30")).toBe("Adoración: lunes a viernes\nConfesiones: 18:30");
  });

  it("devuelve null si no queda texto", () => {
    expect(descripcionPublica("  ")).toBeNull();
    expect(descripcionPublica(null)).toBeNull();
    expect(descripcionPublica("Ubicación aproximada: revisar el pin.")).toBeNull();
  });
});
