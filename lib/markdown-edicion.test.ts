import { describe, expect, it } from "vitest";
import { aplicarFormato } from "./markdown-edicion";
import { parseMarkdown } from "./markdown";

describe("aplicarFormato", () => {
  it("envuelve la selección en negrita y la deja seleccionada", () => {
    const r = aplicarFormato("Hola mundo", 5, 10, "negrita");
    expect(r.texto).toBe("Hola **mundo**");
    expect(r.texto.slice(r.inicio, r.fin)).toBe("mundo");
  });

  it("sin selección inserta un ejemplo seleccionado", () => {
    const r = aplicarFormato("Hola ", 5, 5, "cursiva");
    expect(r.texto).toBe("Hola *texto en cursiva*");
    expect(r.texto.slice(r.inicio, r.fin)).toBe("texto en cursiva");
  });

  it("arma un link y deja seleccionada la URL", () => {
    const r = aplicarFormato("Ver la misa", 4, 11, "link");
    expect(r.texto).toBe("Ver [la misa](https://)");
    expect(r.texto.slice(r.inicio, r.fin)).toBe("https://");
  });

  it("convierte las líneas seleccionadas en lista", () => {
    const r = aplicarFormato("uno\ndos", 0, 7, "lista");
    expect(r.texto).toBe("- uno\n- dos");
  });

  it("un subtítulo en medio del texto queda separado del párrafo anterior", () => {
    const texto = "Párrafo.\nTítulo";
    const r = aplicarFormato(texto, 9, texto.length, "subtitulo");
    expect(r.texto).toBe("Párrafo.\n\n## Título");
  });

  it("lo que produce lo entiende el parser de las notas", () => {
    const r = aplicarFormato("Novena", 0, 6, "subtitulo");
    expect(parseMarkdown(r.texto)[0]).toMatchObject({ t: "h2" });
  });
});
