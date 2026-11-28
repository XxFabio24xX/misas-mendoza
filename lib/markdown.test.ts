import { describe, expect, it } from "vitest";
import { hrefSeguro, minutosDeLectura, parseInline, parseMarkdown, textoPlano } from "./markdown";

describe("parseInline", () => {
  it("negrita, cursiva y links", () => {
    expect(parseInline("Hola **mundo** y *paz* [aquí](https://a.org)")).toEqual([
      { t: "text", v: "Hola " },
      { t: "b", c: [{ t: "text", v: "mundo" }] },
      { t: "text", v: " y " },
      { t: "i", c: [{ t: "text", v: "paz" }] },
      { t: "text", v: " " },
      { t: "a", href: "https://a.org", c: [{ t: "text", v: "aquí" }] },
    ]);
  });

  it("descarta links con esquemas peligrosos y deja el texto", () => {
    expect(parseInline("[clic](javascript:alert(1))")).toEqual([
      { t: "text", v: "clic" },
      { t: "text", v: ")" },
    ]);
    expect(parseInline("[clic](data:text/html,x)")).toEqual([{ t: "text", v: "clic" }]);
  });

  it("un guion bajo dentro de una palabra no es cursiva", () => {
    expect(parseInline("mi_mail_aca")).toEqual([{ t: "text", v: "mi_mail_aca" }]);
  });

  it("el HTML queda como texto", () => {
    expect(parseInline("<script>x</script>")).toEqual([{ t: "text", v: "<script>x</script>" }]);
  });
});

describe("hrefSeguro", () => {
  it("acepta http(s), mailto y rutas internas", () => {
    expect(hrefSeguro("https://arquimendoza.org.ar")).toBe("https://arquimendoza.org.ar");
    expect(hrefSeguro("/capillas")).toBe("/capillas");
    expect(hrefSeguro("mailto:a@b.com")).toBe("mailto:a@b.com");
  });
  it("rechaza el resto", () => {
    expect(hrefSeguro("//evil.com")).toBeNull();
    expect(hrefSeguro("JavaScript:alert(1)")).toBeNull();
  });
});

describe("parseMarkdown", () => {
  it("arma títulos, párrafos, listas y citas", () => {
    const md = `## Qué es\nLa corona tiene\ncuatro velas.\n\n- Verde\n- Morado\n\n1. Uno\n2. Dos\n\n> Velad y orad\n\n### Fin`;
    expect(parseMarkdown(md).map((b) => b.t)).toEqual(["h2", "p", "ul", "ol", "quote", "h3"]);
    const p = parseMarkdown(md)[1];
    expect(p).toEqual({ t: "p", c: [{ t: "text", v: "La corona tiene cuatro velas." }] });
    expect(parseMarkdown(md)[2]).toMatchObject({ t: "ul", items: [[{ v: "Verde" }], [{ v: "Morado" }]] });
  });

  it("tolera CRLF", () => {
    expect(parseMarkdown("Hola\r\n\r\nChau").map((b) => b.t)).toEqual(["p", "p"]);
  });
});

describe("textoPlano y minutosDeLectura", () => {
  it("quita las marcas", () => {
    expect(textoPlano("## Hola\n**Paz** a [todos](/)")).toBe("Hola Paz a todos");
  });
  it("calcula al menos 1 minuto", () => {
    expect(minutosDeLectura("Hola")).toBe(1);
    expect(minutosDeLectura("palabra ".repeat(600))).toBe(3);
  });
});
