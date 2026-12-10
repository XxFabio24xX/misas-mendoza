import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { supabasePublic } from "@/lib/supabase-public";
import fondoCapilla from "@/public/fondocapilla.webp";
import { SITE_URL } from "@/lib/site";
import { BackButton } from "@/app/components/back-button";
import { FavoriteButton } from "@/app/components/favorite-button";
import { ShareButton } from "@/app/components/share-button";
import MapWrapper from "@/app/components/map-wrapper";
import { EstadoTemporada } from "@/app/components/estado-temporada";
import { MarcaHoy, ProximaMisa } from "@/app/components/proxima-misa";
import { MisasEspecialesFicha } from "@/app/components/misas-especiales-ficha";
import { CapillasCercanas, type CapillaCercana } from "@/app/components/capillas-cercanas";
import type { MisaEspecial } from "@/lib/misas-especiales";
import { hoyEnMendoza } from "@/lib/tiempo-liturgico";
import { ArrowRight, CalendarClock, Clock, Cross as CrossIcon, HandHeart, Info, MapPin, MessageSquare, Navigation, Snowflake, Sun } from "lucide-react";
import { descripcionPublica } from "@/lib/capilla-campos";
import { DEPARTAMENTOS, slugDepartamento } from "@/lib/departamentos";
import { notFound, permanentRedirect } from "next/navigation";

type Lugar = {
  id: string;
  nombre: string;
  direccion: string;
  telefono?: string;
  email?: string;
  imagen_url?: string;
  hay_confesiones: boolean;
  departamento: string;
  lat: number;
  lng: number;
  recibe_caritas?: boolean;
  slug: string;
  temporada_actual: "Invierno" | "Verano" | null;
  estado_verificacion?: "sin_verificar" | "en_revision" | "verificada";
  descripcion?: string;
  tipo: "parroquia" | "capilla" | "santuario";
  sitio_web?: string;
  horario_secretaria?: string | null;
};

type Horario = {
  id: string;
  lugar_id: string;
  dia_semana: number | null;
  dia_mes: number | null;
  hora: string;
  tipo_actividad: string;
  temporada: string;
  observacion?: string;
  reemplaza_dia?: boolean | null;
};

const DAYS_FULL = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

// La temporada vigente sale de la fecha (temporadaPorFecha: invierno del 1/4 al
// 30/9) salvo que esté forzada en lugares.temporada_actual. Como depende del día,
// la marca "Vigente ahora" la pone EstadoTemporada en el navegador.
const TEMPORADA_META: Record<
  string,
  { label: string; icon: "sun" | "snow" | null; style: string; headerStyle: string }
> = {
  "Todo el año": {
    label: "Todo el año",
    icon: null,
    style: "bg-surface-container-low",
    headerStyle: "bg-primary/8 text-primary border-primary/20",
  },
  Invierno: {
    label: "Invierno",
    icon: "snow",
    style: "bg-[var(--color-season-winter-bg)]",
    headerStyle: "bg-[var(--color-season-winter-bg)] text-[var(--color-season-winter-text)] border-[var(--color-season-winter-text)]/20",
  },
  Verano: {
    label: "Verano",
    icon: "sun",
    style: "bg-[var(--color-season-summer-bg)]",
    headerStyle: "bg-[var(--color-season-summer-bg)] text-[var(--color-season-summer-text)] border-[var(--color-season-summer-text)]/20",
  },
};

/** "Todo el año" primero; si la temporada está forzada, esa antes que la otra. */
function seasonOrder(temporadaActual: string | null): string[] {
  if (temporadaActual === "Verano") return ["Todo el año", "Verano", "Invierno"];
  return ["Todo el año", "Invierno", "Verano"];
}

function groupByDay(horarios: Horario[]) {
  const byDay = new Map<number, { times: string[]; tipos: string[]; obs: string[] }>();
  for (const h of horarios) {
    if (h.dia_semana == null) continue;
    const dia = h.dia_semana;
    if (!byDay.has(dia)) byDay.set(dia, { times: [], tipos: [], obs: [] });
    const entry = byDay.get(dia)!;
    entry.times.push(h.hora.slice(0, 5));
    entry.tipos.push(h.tipo_actividad ?? "Misa");
    if (h.observacion) entry.obs.push(h.observacion);
  }

  const sorted = [...byDay.entries()].sort(([a], [b]) => a - b);

  const groups: { days: number[]; times: string[]; tipos: string[]; obs: string[] }[] = [];
  for (const [day, { times, tipos, obs }] of sorted) {
    const sortedTimes = times.slice().sort();
    const sortedTipos = sortedTimes.map((t) => tipos[times.indexOf(t)]);
    const last = groups[groups.length - 1];
    if (
      last &&
      last.times.join(",") === sortedTimes.join(",") &&
      last.days[last.days.length - 1] === day - 1
    ) {
      last.days.push(day);
    } else {
      groups.push({ days: [day], times: sortedTimes, tipos: sortedTipos, obs });
    }
  }

  return groups.map((g) => ({
    days: g.days,
    label:
      g.days.length === 1
        ? DAYS_FULL[g.days[0]]
        : `${DAYS_FULL[g.days[0]]} a ${DAYS_FULL[g.days[g.days.length - 1]]}`,
    times: g.times,
    tipos: g.tipos,
    obs: g.obs,
    isSunday: g.days.includes(0),
  }));
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LUGAR_COLS =
  "id, nombre, direccion, telefono, email, imagen_url, hay_confesiones, departamento, lat, lng, recibe_caritas, slug, temporada_actual, estado_verificacion, descripcion, tipo, sitio_web, horario_secretaria";

// Página servida desde caché (ISR). Las Server Actions del panel que cambian
// capillas u horarios invalidan "/capilla/[slug]"; esto es solo el respaldo.
export const revalidate = 3600;

// Pre-genera todas las capillas activas en el build; las nuevas se generan
// en la primera visita (dynamicParams sigue en true).
export async function generateStaticParams() {
  const { data } = await supabasePublic.from("lugares").select("slug").eq("activo", true);
  return (data ?? []).map((l) => ({ slug: l.slug as string }));
}

// Solo se usan fotos de nuestro Storage: las externas (Google, Facebook)
// vencen o bloquean el hotlinking, y next/image rechaza su dominio.
const SUPABASE_HOST = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host;
  } catch {
    return "";
  }
})();

function fotoPropia(url?: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).host === SUPABASE_HOST ? url : null;
  } catch {
    return null;
  }
}

// cache(): generateMetadata y la página comparten la misma consulta por request.
const getLugarBySlug = cache(async (slug: string): Promise<Lugar | null> => {
  const { data } = await supabasePublic
    .from("lugares")
    .select(LUGAR_COLS)
    .eq("slug", slug)
    // Las ocultas (activo = false) no se publican: la RLS de lugares deja leerlas,
    // así que el filtro tiene que estar acá.
    .eq("activo", true)
    .maybeSingle();
  return (data as unknown as Lugar) ?? null;
});

/** Cuántas capillas cercanas mostrar y hasta qué distancia buscarlas. */
const CERCANAS_MAX = 4;
const CERCANAS_RADIO_KM = 15;

/**
 * Las capillas visibles más cercanas que tienen misas cargadas (una sin
 * horarios no ayuda a quien busca otra opción), con sus horarios de misa.
 */
async function getCapillasCercanas(lugar: Lugar): Promise<CapillaCercana[]> {
  if (lugar.lat == null || lugar.lng == null) return [];
  const { data: cerca, error } = await supabasePublic.rpc("get_lugares_cercanos", {
    user_lat: lugar.lat,
    user_lng: lugar.lng,
    radio_km: CERCANAS_RADIO_KM,
  });
  if (error) {
    console.error("[ficha] capillas cercanas:", error.message);
    return [];
  }
  type Fila = Omit<CapillaCercana, "horarios">;
  // Unas cuantas de más: las que no tienen misas se descartan abajo.
  const candidatas = ((cerca ?? []) as Fila[]).filter((c) => c.id !== lugar.id && c.slug).slice(0, 12);
  if (candidatas.length === 0) return [];

  const { data: hs } = await supabasePublic
    .from("horarios")
    .select("lugar_id, dia_semana, dia_mes, hora, temporada, reemplaza_dia, tipo_actividad")
    .in("lugar_id", candidatas.map((c) => c.id));
  const misas = (hs ?? []).filter((h) => (h.tipo_actividad ?? "Misa") === "Misa");

  return candidatas
    .map((c) => ({ ...c, horarios: misas.filter((h) => h.lugar_id === c.id) }))
    .filter((c) => c.horarios.length > 0)
    .slice(0, CERCANAS_MAX);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (UUID_RE.test(slug)) return {};
  const lugar = await getLugarBySlug(slug);
  if (!lugar) return {};
  const description = `Horarios de misa, dirección y contacto de ${lugar.nombre} — ${lugar.direccion}, ${lugar.departamento}, Mendoza.`;
  // Título con la búsqueda real ("horarios de misa" + nombre + departamento);
  // sin el sufijo de marca para que Google no lo corte antes del departamento.
  const title = `Horarios de misa: ${lugar.nombre} (${lugar.departamento})`;
  const foto = fotoPropia(lugar.imagen_url);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/capilla/${lugar.slug}` },
    openGraph: {
      title,
      description,
      images: foto
        ? [{ url: foto, width: 1200, height: 630 }]
        : [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
  };
}

export default async function CapillaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Links viejos con UUID: redirigir permanentemente a la URL con slug, solo si
  // la capilla está visible. Si está oculta, la ficha da 404 y redirigir ahí es
  // un "Error de redirección" para Google: mejor el 404 directo.
  if (UUID_RE.test(slug)) {
    const { data } = await supabasePublic
      .from("lugares")
      .select("slug")
      .eq("id", slug)
      .eq("activo", true)
      .maybeSingle();
    if (!data?.slug) notFound();
    permanentRedirect(`/capilla/${data.slug}`);
  }

  const lugar = await getLugarBySlug(slug);
  if (!lugar) notFound();
  const foto = fotoPropia(lugar.imagen_url);
  const descripcion = descripcionPublica(lugar.descripcion);

  const horariosRes = await supabasePublic
    .from("horarios")
    .select("id, lugar_id, dia_semana, dia_mes, hora, tipo_actividad, temporada, observacion, reemplaza_dia")
    .eq("lugar_id", lugar.id)
    .order("dia_semana", { ascending: true })
    .order("hora", { ascending: true });

  const horarios = (horariosRes.data ?? []) as Horario[];

  // Misas con fecha puntual (migración 036). Se traen desde ayer: las que ya
  // pasaron las termina de ocultar el navegador (la página sale de caché).
  const ayer = new Date(Date.parse(`${hoyEnMendoza()}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  const { data: especialesData } = await supabasePublic
    .from("misas_especiales")
    .select("id, lugar_id, fecha, hora, celebracion, tipo_actividad, observacion")
    .eq("lugar_id", lugar.id)
    .gte("fecha", ayer)
    .order("fecha")
    .order("hora");
  const especiales = (especialesData ?? []) as MisaEspecial[];

  const cercanas = await getCapillasCercanas(lugar);

  // Group by temporada
  const byTemporada = new Map<string, Horario[]>();
  for (const h of horarios) {
    const key = h.temporada ?? "Todo el año";
    if (!byTemporada.has(key)) byTemporada.set(key, []);
    byTemporada.get(key)!.push(h);
  }

  const temporadasPresentes = seasonOrder(lugar.temporada_actual).filter((s) =>
    byTemporada.has(s),
  );

  // dia_semana == null son horarios mensuales fijos (dia_mes): no tienen
  // un día de la semana fijo, así que quedan fuera de openingHoursSpecification.
  // Solo los departamentos habilitados tienen página propia (/capillas/<depto>).
  const urlDepartamento = (DEPARTAMENTOS as readonly string[]).includes(lugar.departamento)
    ? `/capillas/${slugDepartamento(lugar.departamento)}`
    : null;
  const migas = [
    { nombre: "Inicio", url: "/" },
    { nombre: "Capillas", url: "/capillas" },
    ...(urlDepartamento ? [{ nombre: lugar.departamento, url: urlDepartamento }] : []),
    { nombre: lugar.nombre, url: `/capilla/${lugar.slug}` },
  ];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: migas.map((m, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: m.nombre,
      item: m.url === "/" ? SITE_URL : `${SITE_URL}${m.url}`,
    })),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CatholicChurch",
    name: lugar.nombre,
    description:
      descripcion ??
      `${lugar.tipo === "parroquia" ? "Parroquia" : lugar.tipo === "santuario" ? "Santuario" : "Capilla"} ubicada en ${lugar.departamento}, Mendoza`,
    address: {
      "@type": "PostalAddress",
      streetAddress: lugar.direccion,
      addressLocality: lugar.departamento,
      addressRegion: "Mendoza",
      addressCountry: "AR",
    },
    ...(lugar.lat && lugar.lng
      ? { geo: { "@type": "GeoCoordinates", latitude: lugar.lat, longitude: lugar.lng } }
      : {}),
    ...(lugar.telefono ? { telephone: lugar.telefono } : {}),
    ...(lugar.email ? { email: lugar.email } : {}),
    ...(lugar.sitio_web ? { url: lugar.sitio_web } : {}),
    ...(foto ? { image: foto } : {}),
    url: `${SITE_URL}/capilla/${lugar.slug}`,
    openingHoursSpecification: horarios
      .filter((h) => h.dia_semana != null)
      .map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
        ][h.dia_semana as number],
        opens: h.hora,
        closes: h.hora,
        description: h.tipo_actividad ?? "Misa",
      })),
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="relative h-52 overflow-hidden rounded-b-xl bg-surface-container-high md:h-[420px]">
        {/* next/image en los dos casos: sirve la foto al tamaño de la
            pantalla (la genérica pesa 500 KB a 2000px) y la prioriza. */}
        <Image
          src={foto ?? fondoCapilla}
          alt={lugar.nombre}
          fill
          priority
          sizes="100vw"
          placeholder={foto ? "empty" : "blur"}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent" />
        {/* Alineados a la columna de contenido (max-w-280), no a los bordes de la pantalla */}
        <div className="absolute inset-x-0 top-4 z-10">
          <div className="mx-auto flex max-w-280 items-center justify-between px-4 md:px-6">
            <BackButton />
            <div className="flex gap-2">
              <ShareButton
                title={lugar.nombre}
                text={`Horarios de misa de ${lugar.nombre} — ${lugar.direccion}`}
              />
              <FavoriteButton id={lugar.id} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-280 px-5 py-6 md:px-6 md:py-8">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
            <nav aria-label="Ruta" className="text-xs text-on-surface-variant">
              <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                {migas.slice(0, -1).map((m, i) => (
                  <li key={m.url} className="flex items-center gap-1.5">
                    {i > 0 && <span aria-hidden="true">/</span>}
                    <Link href={m.url} className="hover:text-primary hover:underline">
                      {m.nombre}
                    </Link>
                  </li>
                ))}
                {/* En celular el nombre ya está en el título de abajo: se omite
                    para que la ruta entre en una línea. */}
                <li aria-current="page" className="hidden min-w-0 items-center gap-1.5 text-on-surface sm:flex">
                  <span aria-hidden="true">/</span>
                  <span className="max-w-xs truncate">{lugar.nombre}</span>
                </li>
              </ol>
            </nav>

            <div className="mt-3 flex flex-wrap items-center gap-2 empty:hidden">

              {lugar.estado_verificacion === "verificada" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Datos verificados
                </span>
              )}

              {lugar.estado_verificacion === "en_revision" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1 text-xs font-medium text-on-surface-variant">
                  En revisión
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-semibold text-on-surface md:text-3xl">
              {lugar.nombre}
            </h1>

            <p className="mt-2 flex items-start gap-1.5 text-sm text-on-surface-variant">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              {lugar.direccion}
            </p>

            {lugar.recibe_caritas && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[var(--color-caritas-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-caritas-text)]">
                <HandHeart className="h-3.5 w-3.5 shrink-0" />
                Recibe donaciones para Cáritas
              </div>
            )}

            {(lugar.telefono || lugar.email) && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {lugar.telefono && (
                  <a
                    href={`tel:${lugar.telefono}`}
                    className="ambient-shadow flex items-center gap-3 rounded-xl bg-secondary-container px-4 py-3 text-sm font-medium text-on-surface transition-all hover:-translate-y-0.5"
                  >
                    <CrossIcon className="h-4 w-4 shrink-0 text-primary" />
                    {lugar.telefono}
                  </a>
                )}
                {lugar.email && (
                  <a
                    href={`mailto:${lugar.email}`}
                    className="ambient-shadow flex items-center gap-3 rounded-xl bg-secondary-container px-4 py-3 text-sm font-medium text-on-surface transition-all hover:-translate-y-0.5"
                  >
                    <CrossIcon className="h-4 w-4 shrink-0 text-primary" />
                    {lugar.email}
                  </a>
                )}
              </div>
            )}

            {lugar.horario_secretaria && (
              <div className="mt-6 rounded-xl border border-outline-variant/50 bg-surface-container-low p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                  <CalendarClock className="h-4 w-4 text-primary" />
                  Horario de secretaría
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                  {lugar.horario_secretaria}
                </p>
              </div>
            )}

            {lugar.hay_confesiones && (
              <div className="mt-6 rounded-xl border border-outline-variant/50 bg-surface-container-low p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                  <CrossIcon className="h-4 w-4 text-primary" />
                  Confesiones disponibles
                </p>
              </div>
            )}

            {/* Información que carga la parroquia o un voluntario: confesiones,
                adoración, catequesis, a qué parroquia pertenece… */}
            {descripcion && (
              <section aria-labelledby="titulo-info" className="mt-6 rounded-xl border border-outline-variant/50 bg-surface-container-low p-4">
                <h2 id="titulo-info" className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                  <Info className="h-4 w-4 text-primary" aria-hidden="true" />
                  Información
                </h2>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-on-surface-variant">
                  {descripcion}
                </p>
              </section>
            )}

            {horarios.length === 0 && (
              <section className="mt-8 rounded-xl border border-dashed border-outline-variant/60 p-5">
                <h2 className="flex items-center gap-2 text-base font-semibold text-on-surface">
                  <Clock className="h-5 w-5 text-primary" />
                  Horarios de misa
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                  Todavía no tenemos los horarios de misa de este lugar.
                  {lugar.telefono ? " Podés consultarlos llamando a la secretaría." : ""} Si los
                  conocés,{" "}
                  <Link href="/contacto" className="font-medium text-primary hover:underline">
                    contanos
                  </Link>{" "}
                  y los cargamos.
                </p>
                {cercanas.length > 0 && (
                  <a href="#cercanas" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                    Ver capillas cercanas con horarios
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </section>
            )}

            <MisasEspecialesFicha misas={especiales} />

            {horarios.length > 0 && (
              <ProximaMisa
                // Solo misas: un rosario o una adoración no es "la próxima misa".
                horarios={horarios.filter((h) => (h.tipo_actividad ?? "Misa") === "Misa")}
                forzada={lugar.temporada_actual}
              />
            )}

            {horarios.length > 0 && (
              <section className="mt-8">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-on-surface">
                  <Clock className="h-5 w-5 text-primary" />
                  Horarios de misa
                </h2>

                {temporadasPresentes.length > 1 && (
                  <p className="mt-1 text-sm text-on-surface-variant">
                    Esta capilla tiene horarios diferenciados según la época del año.
                  </p>
                )}

                <div className="mt-4 space-y-5">
                  {temporadasPresentes.map((temporada) => {
                    const meta = TEMPORADA_META[temporada] ?? TEMPORADA_META["Todo el año"];
                    const allInTemporada = byTemporada.get(temporada)!;
                    const grouped = groupByDay(allInTemporada);
                    const mensuales = allInTemporada.filter((h) => h.dia_mes != null);

                    return (
                      <div
                        key={temporada}
                        className={`overflow-hidden rounded-2xl border border-outline-variant/20 ambient-shadow ${meta.style}`}
                      >
                        {/* Season header */}
                        <div className={`flex items-center gap-2.5 border-b border-outline-variant/20 px-4 py-3 ${meta.headerStyle}`}>
                          {meta.icon === "snow" && <Snowflake className="h-4 w-4 shrink-0" />}
                          {meta.icon === "sun" && <Sun className="h-4 w-4 shrink-0" />}
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <span className="text-sm font-bold">{meta.label}</span>
                            {(temporada === "Invierno" || temporada === "Verano") && (
                              <EstadoTemporada temporada={temporada} forzada={lugar.temporada_actual} />
                            )}
                          </div>
                        </div>

                        {/* Horarios semanales */}
                        <div className="divide-y divide-outline-variant/15 px-4">
                          {grouped.map((group) => (
                            <div
                              key={group.label}
                              className="flex items-baseline justify-between gap-4 py-3"
                            >
                              <p
                                className={`shrink-0 text-sm font-medium ${
                                  group.isSunday ? "text-primary" : "text-on-surface"
                                }`}
                              >
                                {group.label}
                                <MarcaHoy dias={group.days} temporada={temporada} forzada={lugar.temporada_actual} />
                              </p>
                              <div className="text-right">
                                <p className="text-sm tabular-nums text-on-surface-variant">
                                  {group.times.join(" · ")} hs
                                </p>
                                {group.obs.length > 0 && (
                                  <p className="mt-0.5 text-xs italic text-on-surface-variant/70">
                                    {group.obs[0]}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                          {/* Horarios mensuales fijos */}
                          {mensuales.map((h) => (
                            <div
                              key={h.id}
                              className="flex items-baseline justify-between gap-4 py-3"
                            >
                              <div className="shrink-0">
                                <p className="text-sm font-medium text-on-surface">
                                  Día {h.dia_mes} de cada mes
                                </p>
                                {h.tipo_actividad !== "Misa" && (
                                  <p className="text-xs text-on-surface-variant">{h.tipo_actividad}</p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="text-sm tabular-nums text-on-surface-variant">
                                  {h.hora.slice(0, 5)} hs
                                </p>
                                {h.reemplaza_dia && (
                                  <p className="mt-0.5 text-xs italic text-on-surface-variant/70">
                                    Ese día es la única misa
                                  </p>
                                )}
                                {h.observacion && (
                                  <p className="mt-0.5 text-xs italic text-on-surface-variant/70">
                                    {h.observacion}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

          </div>

          {/* Un solo mapa (antes había uno para celular y otro para escritorio,
              y los dos descargaban sus mosaicos). En celular va después de los
              horarios; en escritorio, fijo en la columna derecha. */}
          <div className="mt-8 lg:col-span-1 lg:row-span-2 lg:mt-0">
            <div className="glass-card ambient-shadow rounded-xl border border-white/20 p-4 md:p-6 lg:sticky lg:top-24">
              <h2 className="mb-4 flex items-center gap-2 border-b border-outline-variant/30 pb-4 text-lg font-semibold text-on-surface">
                <Navigation className="h-5 w-5 text-primary" />
                Cómo llegar
              </h2>
              <div>
                <MapWrapper lat={lugar.lat} lng={lugar.lng} nombre={lugar.nombre} />
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <CapillasCercanas capillas={cercanas} />

            <div className="mt-8 rounded-2xl bg-surface-container-high p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center
                                rounded-full bg-primary/10">
                  <MessageSquare className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-on-surface">
                    ¿Encontraste un error en los horarios?
                  </h3>
                  <p className="mt-1 text-sm text-on-surface-variant">
                    Ayudanos a mantener la información actualizada.
                  </p>
                  <Link
                    href={`/contacto?tipo=error_horario&capilla=${encodeURIComponent(lugar.nombre)}&depto=${encodeURIComponent(lugar.departamento)}`}
                    // Una URL distinta por capilla, todas con canónica /contacto:
                    // nofollow para que Google no las rastree una por una.
                    rel="nofollow"
                    className="mt-3 inline-flex items-center gap-1.5
                               text-sm font-medium text-primary
                               hover:underline"
                  >
                    Reportar un error
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
