import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/app/components/theme-provider";
import { RegisterSW } from "@/app/components/register-sw";
import { rangosLiturgicos } from "@/lib/tiempo-liturgico";
import { getColorForzado } from "@/lib/liturgia-server";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Misas Mendoza — Horarios de misas en Mendoza",
    template: "%s | Misas Mendoza",
  },
  description:
    "Horarios de misas en Mendoza. Encontrá la capilla más cercana, sus horarios, confesiones y eventos en Capital, Godoy Cruz, Guaymallén, Las Heras y Maipú.",
  keywords: [
    "misas mendoza",
    "horario de misas mendoza",
    "misa hoy mendoza",
    "capillas mendoza",
    "parroquias mendoza",
    "iglesias mendoza horarios",
    "misas godoy cruz",
    "misas las heras",
    "misas guaymallen",
    "arquidiócesis mendoza",
  ],
  openGraph: {
    siteName: "Misas Mendoza",
    locale: "es_AR",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Misas Mendoza",
      },
    ],
  },
  verification: {
    google: "aewZWHafkvNx-N088LukBEh-WO2cgG9lQdsfRZcS-h8",
  },
  icons: {
    icon: "/icons/icon-512.png",
    apple: "/icons/icon-512.png",
    shortcut: "/icons/icon-512.png",
  },
};

// Script que fija el color litúrgico antes del primer pintado. Corre en el
// navegador (no en el servidor) porque las páginas públicas salen de caché:
// una fecha calculada al renderizar quedaría congelada. Recibe los tramos ya
// calculados por lib/tiempo-liturgico.ts y replica tramoParaFecha().
function scriptLiturgia(): string {
  const año = new Date().getFullYear();
  const tramos = rangosLiturgicos(año - 1, año + 2).map((t) => [t.desde, t.color]);
  return `(function(){try{var r=${JSON.stringify(tramos)},d=new Date(),h=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2),c='verde';for(var i=0;i<r.length&&r[i][0]<=h;i++)c=r[i][1];document.documentElement.setAttribute('data-liturgia',c)}catch(e){}})();`;
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const colorForzado = await getColorForzado();
  return (
    <html lang="es" suppressHydrationWarning data-liturgia={colorForzado ?? undefined}>
      <body className={geist.className}>
        <Script id="theme-init" strategy="beforeInteractive">{`(function(){try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}})();`}</Script>
        {!colorForzado && (
          <Script id="liturgia-init" strategy="beforeInteractive">
            {scriptLiturgia()}
          </Script>
        )}
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <RegisterSW />
        <Analytics />
      </body>
    </html>
  );
}
