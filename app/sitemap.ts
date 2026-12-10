import type { MetadataRoute } from "next";
import { supabasePublic } from "@/lib/supabase-public";
import { SITE_URL } from "@/lib/site";
import { slugDepartamento } from "@/lib/departamentos";

const BASE_URL = SITE_URL;

// Regenerar cada hora para reflejar capillas/eventos nuevos sin redeploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ data: lugares }, { data: eventos }, { data: articulos }] = await Promise.all([
    supabasePublic.from("lugares").select("slug, updated_at, departamento").eq("activo", true),
    supabasePublic.from("eventos").select("slug").eq("activo", true),
    supabasePublic.from("articulos").select("slug, updated_at").eq("publicado", true),
  ]);

  return [
    { url: BASE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/noticias`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/navidad`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/capillas`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/mapa`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${BASE_URL}/acerca`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/contacto`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/voluntarios`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/guia`, changeFrequency: "monthly", priority: 0.4 },
    ...[...new Set((lugares ?? []).map((l) => l.departamento as string))].map((dep) => ({
      url: `${BASE_URL}/capillas/${slugDepartamento(dep)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...(lugares ?? []).map((l) => ({
      url: `${BASE_URL}/capilla/${l.slug}`,
      lastModified: l.updated_at ? new Date(l.updated_at) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...(articulos ?? []).map((a) => ({
      url: `${BASE_URL}/noticias/${a.slug}`,
      lastModified: a.updated_at ? new Date(a.updated_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...(eventos ?? []).map((e) => ({
      url: `${BASE_URL}/eventos/${e.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
