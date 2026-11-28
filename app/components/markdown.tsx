import Link from "next/link";
import { Fragment } from "react";
import { parseMarkdown, type Inline } from "@/lib/markdown";

// Renderiza el cuerpo de una nota (ver lib/markdown.ts). Solo genera
// elementos React: el texto de la nota nunca se inserta como HTML.

function Inlines({ nodos }: { nodos: Inline[] }) {
  return (
    <>
      {nodos.map((n, i) => {
        if (n.t === "text") return <Fragment key={i}>{n.v}</Fragment>;
        if (n.t === "b") return <strong key={i} className="font-semibold text-on-surface"><Inlines nodos={n.c} /></strong>;
        if (n.t === "i") return <em key={i}><Inlines nodos={n.c} /></em>;
        const clase = "font-medium text-primary underline underline-offset-2 hover:no-underline";
        return n.href.startsWith("/") ? (
          <Link key={i} href={n.href} className={clase}>
            <Inlines nodos={n.c} />
          </Link>
        ) : (
          <a key={i} href={n.href} target="_blank" rel="noopener noreferrer" className={clase}>
            <Inlines nodos={n.c} />
          </a>
        );
      })}
    </>
  );
}

export function Markdown({ fuente }: { fuente: string }) {
  return (
    <div className="space-y-5 text-[1.0625rem] leading-relaxed text-on-surface-variant">
      {parseMarkdown(fuente).map((b, i) => {
        switch (b.t) {
          case "h2":
            return <h2 key={i} className="pt-3 text-xl font-semibold text-on-surface"><Inlines nodos={b.c} /></h2>;
          case "h3":
            return <h3 key={i} className="pt-2 text-lg font-semibold text-on-surface"><Inlines nodos={b.c} /></h3>;
          case "quote":
            return (
              <blockquote key={i} className="border-l-4 border-primary/60 pl-4 italic text-on-surface">
                <Inlines nodos={b.c} />
              </blockquote>
            );
          case "ul":
          case "ol": {
            const Lista = b.t;
            return (
              <Lista key={i} className={`space-y-1.5 pl-6 ${b.t === "ul" ? "list-disc" : "list-decimal"} marker:text-primary`}>
                {b.items.map((item, j) => (
                  <li key={j}><Inlines nodos={item} /></li>
                ))}
              </Lista>
            );
          }
          default:
            return <p key={i}><Inlines nodos={b.c} /></p>;
        }
      })}
    </div>
  );
}
