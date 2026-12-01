/**
 * Botones de formato del editor de notas: insertan la sintaxis Markdown que
 * entiende lib/markdown.ts sobre el texto seleccionado, para que un voluntario
 * no tenga que saber escribirla.
 */

export type Formato = "negrita" | "cursiva" | "subtitulo" | "lista" | "cita" | "link";

export type Edicion = { texto: string; inicio: number; fin: number };

const ENVOLVER: Partial<Record<Formato, [string, string, string]>> = {
  // [marca izquierda, marca derecha, texto de ejemplo si no hay selección]
  negrita: ["**", "**", "texto en negrita"],
  cursiva: ["*", "*", "texto en cursiva"],
};

const PREFIJO: Partial<Record<Formato, [string, string]>> = {
  subtitulo: ["## ", "Subtítulo"],
  lista: ["- ", "elemento de la lista"],
  cita: ["> ", "cita"],
};

/** Aplica un formato a la selección [inicio, fin) y devuelve el texto y la nueva selección. */
export function aplicarFormato(texto: string, inicio: number, fin: number, formato: Formato): Edicion {
  const sel = texto.slice(inicio, fin);
  const antes = texto.slice(0, inicio);
  const despues = texto.slice(fin);

  const envolver = ENVOLVER[formato];
  if (envolver) {
    const [izq, der, ejemplo] = envolver;
    const contenido = sel || ejemplo;
    return {
      texto: antes + izq + contenido + der + despues,
      inicio: inicio + izq.length,
      fin: inicio + izq.length + contenido.length,
    };
  }

  if (formato === "link") {
    const contenido = sel || "texto del link";
    const url = "https://";
    const nuevo = `[${contenido}](${url})`;
    // Deja seleccionada la URL para pegar encima.
    const inicioUrl = inicio + contenido.length + 3;
    return { texto: antes + nuevo + despues, inicio: inicioUrl, fin: inicioUrl + url.length };
  }

  const prefijo = PREFIJO[formato];
  if (prefijo) {
    const [marca, ejemplo] = prefijo;
    // Desde el comienzo de la línea donde arranca la selección.
    const iniLinea = texto.lastIndexOf("\n", inicio - 1) + 1;
    const bloque = texto.slice(iniLinea, fin) || ejemplo;
    const lineas = bloque.split("\n").map((l) => (l.startsWith(marca) ? l : marca + l));
    const nuevo = lineas.join("\n");
    // Un bloque nuevo necesita una línea en blanco antes para no pegarse al párrafo anterior.
    const separador = iniLinea > 0 && !texto.slice(0, iniLinea).endsWith("\n\n") && formato !== "lista" ? "\n" : "";
    const resultado = texto.slice(0, iniLinea) + separador + nuevo + texto.slice(Math.max(fin, iniLinea));
    const desde = iniLinea + separador.length;
    return { texto: resultado, inicio: desde, fin: desde + nuevo.length };
  }

  return { texto, inicio, fin };
}
