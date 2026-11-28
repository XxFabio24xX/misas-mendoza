// next/image solo optimiza imágenes de nuestro Supabase (remotePatterns en
// next.config.ts, y la CSP solo las permite desde ahí). Cualquier otra URL
// guardada en la base se descarta y se usa el fallback.
const SUPABASE_HOST = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host;
  } catch {
    return "";
  }
})();

export function imagenPropia(url?: string | null): string | null {
  if (!url || !SUPABASE_HOST) return null;
  try {
    return new URL(url).host === SUPABASE_HOST ? url : null;
  } catch {
    return null;
  }
}
