// Avisos del calendario litúrgico para la sección Noticias: aparecen solos
// cada año en su ventana de fechas, sin que nadie los cargue. Solo fiestas y
// tiempos con fecha segura; lo que dependa de cada parroquia (horarios,
// procesiones) va como actividad en la Agenda, cargada a mano.

import { fechasClave, sumarDiasIso, type ColorLiturgico } from "./tiempo-liturgico";

export type AvisoLiturgico = {
  id: string;
  titulo: string;
  texto: string;
  /** Primer y último día en que se muestra, "YYYY-MM-DD" inclusive. */
  desde: string;
  hasta: string;
  color: ColorLiturgico;
  /** Slug de la nota de Liturgia que amplía el tema (si está publicada). */
  slug?: string;
  /** Link interno alternativo (p. ej. al buscador de horarios). */
  href?: string;
};

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** "domingo 29 de noviembre" */
export function fechaTexto(iso: string): string {
  const [a, m, d] = iso.split("-").map(Number);
  const dia = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  return `${DIAS[dia]} ${d} de ${MESES[m - 1]}`;
}

function avisosDelAño(año: number): AvisoLiturgico[] {
  const f = fechasClave(año);
  return [
    {
      id: `madre-de-dios-${año}`,
      titulo: "Santa María, Madre de Dios",
      texto:
        "El 1 de enero la Iglesia celebra a María, Madre de Dios, y reza por la paz en la Jornada Mundial de la Paz. Es día de precepto: estamos invitados a participar de la misa.",
      desde: `${año - 1}-12-29`,
      hasta: `${año}-01-01`,
      color: "blanco",
      href: "/",
    },
    {
      id: `ceniza-${año}`,
      titulo: "Miércoles de Ceniza",
      texto: `El ${fechaTexto(f.ceniza)} comienza la Cuaresma, cuarenta días de preparación para la Pascua. Es día de ayuno y abstinencia de carne.`,
      desde: sumarDiasIso(f.ceniza, -3),
      hasta: f.ceniza,
      color: "morado",
      slug: "miercoles-de-ceniza-y-cuaresma",
    },
    {
      id: `semana-santa-${año}`,
      titulo: "Semana Santa",
      texto: `Del Domingo de Ramos (${fechaTexto(f.ramos)}) a la Vigilia Pascual acompañamos a Jesús en su pasión, muerte y resurrección. El Viernes Santo es día de ayuno y abstinencia.`,
      desde: sumarDiasIso(f.ramos, -2),
      hasta: sumarDiasIso(f.pascua, -1),
      color: "rojo",
      slug: "semana-santa",
    },
    {
      id: `pascua-${año}`,
      titulo: "¡Cristo resucitó!",
      texto:
        "Comienza el Tiempo Pascual: cincuenta días de fiesta, hasta Pentecostés, para celebrar la Resurrección del Señor.",
      desde: f.pascua,
      hasta: sumarDiasIso(f.pascua, 7),
      color: "blanco",
    },
    {
      id: `pentecostes-${año}`,
      titulo: "Pentecostés",
      texto: `El ${fechaTexto(f.pentecostes)} celebramos la venida del Espíritu Santo sobre los apóstoles y cerramos el Tiempo Pascual.`,
      desde: sumarDiasIso(f.pentecostes, -6),
      hasta: f.pentecostes,
      color: "rojo",
      slug: "pentecostes",
    },
    {
      id: `corpus-${año}`,
      titulo: "Corpus Christi",
      texto: `El ${fechaTexto(f.corpus)} la Iglesia celebra el Cuerpo y la Sangre de Cristo. Muchas parroquias lo viven con una procesión con el Santísimo.`,
      desde: sumarDiasIso(f.corpus, -6),
      hasta: f.corpus,
      color: "blanco",
    },
    {
      id: `santiago-${año}`,
      titulo: "Santiago Apóstol, patrono de Mendoza",
      texto:
        "El 25 de julio celebramos a Santiago Apóstol, patrono de la ciudad de Mendoza.",
      desde: `${año}-07-21`,
      hasta: `${año}-07-25`,
      color: "rojo",
    },
    {
      id: `santos-difuntos-${año}`,
      titulo: "Todos los Santos y Fieles Difuntos",
      texto:
        "El 1 de noviembre celebramos a todos los santos, y el 2 rezamos por nuestros difuntos. Es un buen momento para visitar el cementerio y ofrecer una misa por quienes partieron.",
      desde: `${año}-10-29`,
      hasta: `${año}-11-02`,
      color: "blanco",
    },
    {
      id: `corona-adviento-${año}`,
      titulo: "Tiempo de armar la corona de Adviento",
      texto: `El ${fechaTexto(f.adviento)} empieza el Adviento. Armá la corona en casa: cuatro velas, una por cada domingo, para preparar juntos la Navidad.`,
      desde: sumarDiasIso(f.adviento, -7),
      hasta: f.adviento,
      color: "morado",
      slug: "como-armar-la-corona-de-adviento",
    },
    {
      id: `inmaculada-${año}`,
      titulo: "Inmaculada Concepción de María",
      texto:
        "El 8 de diciembre celebramos que María fue preservada de todo pecado desde su concepción. Es día de precepto: estamos invitados a participar de la misa.",
      desde: `${año}-12-01`,
      hasta: `${año}-12-08`,
      color: "blanco",
      slug: "inmaculada-concepcion",
    },
    {
      id: `navidad-${año}`,
      titulo: "Nochebuena y Navidad",
      texto:
        "Se acerca la Navidad. Buscá el horario de la misa de Nochebuena y de Navidad en tu parroquia y prepará el pesebre en casa.",
      desde: `${año}-12-17`,
      hasta: `${año}-12-25`,
      color: "blanco",
      // A la página con los horarios de Nochebuena y Navidad, no a la nota.
      href: "/navidad",
    },
  ];
}

/** Avisos vigentes en `fecha` ("YYYY-MM-DD"), en orden de cercanía de la fiesta. */
export function avisosParaFecha(fecha: string): AvisoLiturgico[] {
  const año = Number(fecha.slice(0, 4));
  return [...avisosDelAño(año), ...avisosDelAño(año + 1)]
    .filter((a) => a.desde <= fecha && fecha <= a.hasta)
    .sort((a, b) => a.hasta.localeCompare(b.hasta));
}

/**
 * Las próximas `cantidad` fechas del calendario desde `fecha` (incluye las que
 * están en curso), ordenadas por el día de la fiesta. Para la Agenda cuando no
 * hay actividades de parroquias cargadas.
 */
export function proximosAvisos(fecha: string, cantidad = 3): AvisoLiturgico[] {
  const año = Number(fecha.slice(0, 4));
  return [...avisosDelAño(año), ...avisosDelAño(año + 1)]
    .filter((a) => a.hasta >= fecha)
    .sort((a, b) => a.hasta.localeCompare(b.hasta))
    .slice(0, cantidad);
}
