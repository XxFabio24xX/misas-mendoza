import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { getColorForzado } from "@/lib/liturgia-server";
import {
  COLOR_LABEL,
  hoyEnMendoza,
  proximoCambio,
  rangosLiturgicos,
  tramoParaFecha,
} from "@/lib/tiempo-liturgico";
import { SelectorColor } from "./selector";

export const dynamic = "force-dynamic";

function fechaLarga(iso: string): string {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d)).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export default async function LiturgiaPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("rol")
    .eq("id", user.id)
    .maybeSingle();
  if (perfil?.rol !== "super_admin") redirect("/admin");

  // Página dinámica: acá sí se puede calcular con la fecha de hoy.
  const hoy = hoyEnMendoza();
  const año = Number(hoy.slice(0, 4));
  const rangos = rangosLiturgicos(año - 1, año + 1);
  const actual = tramoParaFecha(rangos, hoy);
  const proximo = proximoCambio(rangos, hoy);
  const forzado = await getColorForzado();

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-semibold text-on-surface md:text-2xl">Color litúrgico</h1>
      <p className="mt-0.5 text-sm text-on-surface-variant">
        El color de acento de la página (botones, links, íconos y marcadores del
        mapa) sigue el tiempo litúrgico. Podés dejarlo automático o forzar un color.
      </p>

      <div className="mt-6 rounded-xl border border-outline-variant/50 bg-surface-container-low p-4 text-sm">
        <p className="text-on-surface">
          <span className="font-medium">Según el calendario, hoy:</span>{" "}
          {actual ? `${actual.nombre} — ${COLOR_LABEL[actual.color].toLowerCase()}` : "—"}
        </p>
        {proximo && (
          <p className="mt-1 text-on-surface-variant">
            Próximo cambio: {fechaLarga(proximo.desde)} — {proximo.nombre} (
            {COLOR_LABEL[proximo.color].toLowerCase()})
          </p>
        )}
        {forzado && (
          <p className="mt-2 font-medium text-on-surface">
            Ahora está forzado en {COLOR_LABEL[forzado].toLowerCase()}: el cambio
            automático no corre hasta que vuelvas a &quot;Automático&quot;.
          </p>
        )}
      </div>

      <SelectorColor inicial={forzado ?? "auto"} colorHoy={actual?.color ?? "verde"} />
    </div>
  );
}
