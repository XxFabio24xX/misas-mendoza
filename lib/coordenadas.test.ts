import { describe, expect, it } from "vitest";
import { leerCoordenadas } from "./coordenadas";

describe("leerCoordenadas", () => {
  it("lee lat, lng sueltas con coma o espacio", () => {
    expect(leerCoordenadas("-32.8908, -68.8272")).toEqual({ lat: -32.8908, lng: -68.8272 });
    expect(leerCoordenadas("-32.8908 -68.8272")).toEqual({ lat: -32.8908, lng: -68.8272 });
  });

  it("lee links de Google Maps", () => {
    expect(
      leerCoordenadas("https://www.google.com/maps/place/Bas%C3%ADlica/@-32.8866115,-68.8416157,17z/data=!3m1"),
    ).toEqual({ lat: -32.8866115, lng: -68.8416157 });
    expect(leerCoordenadas("https://maps.google.com/?q=-32.95,-68.85")).toEqual({ lat: -32.95, lng: -68.85 });
  });

  it("acomoda coordenadas pegadas al revés", () => {
    expect(leerCoordenadas("-68.8272, -32.8908")).toEqual({ lat: -32.8908, lng: -68.8272 });
  });

  it("rechaza lo que no cae en Mendoza o no son coordenadas", () => {
    expect(leerCoordenadas("-34.6037, -58.3816")).toBeNull(); // Buenos Aires
    expect(leerCoordenadas("San Martín 1234")).toBeNull();
    expect(leerCoordenadas("")).toBeNull();
  });
});
