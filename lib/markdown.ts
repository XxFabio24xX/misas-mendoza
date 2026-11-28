// Markdown mínimo para el cuerpo de las notas del diario. Devuelve un árbol
// que app/components/markdown.tsx convierte en elementos React: nunca HTML
// crudo, así que no hay forma de inyectar scripts desde el texto de una nota.
//
// Soporta: ## y ### (títulos), párrafos, **negrita**, *cursiva* o _cursiva_,
// [links](https://…), listas con "- " o "1. ", citas con "> ".

export type Inline =
  | { t: "text"; v: string }
  | { t: "b"; c: Inline[] }
  | { t: "i"; c: Inline[] }
  | { t: "a"; href: string; c: Inline[] };

export type Bloque =
  | { t: "h2" | "h3" | "p" | "quote"; c: Inline[] }
  | { t: "ul" | "ol"; items: Inline[][] };

/** Solo links http(s), mailto o rutas internas; cualquier otro esquema se descarta. */
export function hrefSeguro(href: string): string | null {
  const h = href.trim();
  if (/^https?:\/\//i.test(h) || /^mailto:/i.test(h)) return h;
  if (h.startsWith("/") && !h.startsWith("//")) return h;
  return null;
}

export function parseInline(texto: string): Inline[] {
  const out: Inline[] = [];
  let buffer = "";
  const flush = () => {
    if (buffer) out.push({ t: "text", v: buffer });
    buffer = "";
  };

  let i = 0;
  while (i < texto.length) {
    const resto = texto.slice(i);

    const link = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(resto);
    if (link) {
      const href = hrefSeguro(link[2]);
      flush();
      if (href) out.push({ t: "a", href, c: parseInline(link[1]) });
      else out.push(...parseInline(link[1]));
      i += link[0].length;
      continue;
    }

    const negrita = /^\*\*(.+?)\*\*/.exec(resto);
    if (negrita) {
      flush();
      out.push({ t: "b", c: parseInline(negrita[1]) });
      i += negrita[0].length;
      continue;
    }

    const cursiva = /^\*([^*\s][^*]*?)\*/.exec(resto) ?? /^_([^_\s][^_]*?)_(?![\p{L}\d])/u.exec(resto);
    // "_" en medio de una palabra (p. ej. un mail) no abre cursiva.
    const previo = i > 0 ? texto[i - 1] : "";
    if (cursiva && !(resto[0] === "_" && /[\p{L}\d]/u.test(previo))) {
      flush();
      out.push({ t: "i", c: parseInline(cursiva[1]) });
      i += cursiva[0].length;
      continue;
    }

    buffer += texto[i];
    i++;
  }
  flush();
  return out;
}

export function parseMarkdown(fuente: string): Bloque[] {
  const lineas = fuente.replace(/\r\n?/g, "\n").split("\n");
  const bloques: Bloque[] = [];
  let parrafo: string[] = [];
  let cita: string[] = [];
  let lista: { t: "ul" | "ol"; items: string[] } | null = null;

  const cerrar = () => {
    if (parrafo.length) bloques.push({ t: "p", c: parseInline(parrafo.join(" ")) });
    if (cita.length) bloques.push({ t: "quote", c: parseInline(cita.join(" ")) });
    if (lista) bloques.push({ t: lista.t, items: lista.items.map(parseInline) });
    parrafo = [];
    cita = [];
    lista = null;
  };

  for (const cruda of lineas) {
    const linea = cruda.trim();
    if (!linea) {
      cerrar();
      continue;
    }

    const titulo = /^(#{1,3})\s+(.*)$/.exec(linea);
    if (titulo) {
      cerrar();
      bloques.push({ t: titulo[1].length === 3 ? "h3" : "h2", c: parseInline(titulo[2]) });
      continue;
    }

    if (linea.startsWith(">")) {
      if (!cita.length) cerrar();
      cita.push(linea.replace(/^>\s?/, ""));
      continue;
    }

    const ul = /^[-*]\s+(.*)$/.exec(linea);
    const ol = /^\d+[.)]\s+(.*)$/.exec(linea);
    if (ul || ol) {
      const tipo = ul ? "ul" : "ol";
      if (!lista || lista.t !== tipo) {
        cerrar();
        lista = { t: tipo, items: [] };
      }
      lista.items.push((ul ?? ol)![1]);
      continue;
    }

    if (lista || cita.length) cerrar();
    parrafo.push(linea);
  }
  cerrar();
  return bloques;
}

/** Texto plano (sin marcas) para descripciones y tiempo de lectura. */
export function textoPlano(fuente: string): string {
  const plano = (c: Inline[]): string =>
    c.map((n) => (n.t === "text" ? n.v : plano(n.c))).join("");
  return parseMarkdown(fuente)
    .map((b) => ("items" in b ? b.items.map(plano).join(" ") : plano(b.c)))
    .join(" ");
}

/** Minutos de lectura aproximados (~200 palabras por minuto). */
export function minutosDeLectura(fuente: string): number {
  const palabras = textoPlano(fuente).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palabras / 200));
}
