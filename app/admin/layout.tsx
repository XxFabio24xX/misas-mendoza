"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Church,
  Calendar,
  LogOut,
  Inbox,
  ListChecks,
  MessageSquare,
  User,
  Home,
  Users,
  Menu,
  Newspaper,
  Palette,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ThemeToggle } from "@/app/components/theme-toggle";
import { CandleLoader } from "@/app/components/candle-loader";

type Perfil = {
  id: string;
  nombre_completo: string;
  email: string;
  rol: "super_admin" | "admin_departamento" | "editor";
  departamento_asignado: string | null;
  activo: boolean;
};

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  tooltip?: string;
};

const superAdminNavItems: NavItem[] = [
  { href: "/admin", label: "Inicio del panel", icon: LayoutDashboard },
  { href: "/admin/capillas", label: "Capillas", icon: Church },
  { href: "/admin/noticias", label: "Noticias", icon: Newspaper },
  { href: "/admin/eventos", label: "Agenda", icon: Calendar },
  {
    href: "/admin/voluntarios",
    label: "Voluntarios",
    icon: Users,
    tooltip: "Gestión de usuarios y asignación de roles. Visible solo para Super Admin.",
  },
  {
    href: "/admin/solicitudes",
    label: "Solicitudes",
    icon: Inbox,
    tooltip: "Pedidos de alta, baja y edición enviados por los editores.",
  },
  {
    href: "/admin/mensajes",
    label: "Mensajes",
    icon: MessageSquare,
    tooltip: "Mensajes y reportes de la comunidad",
  },
  {
    href: "/admin/liturgia",
    label: "Color litúrgico",
    icon: Palette,
    tooltip: "Color de la página según el tiempo litúrgico. Visible solo para Super Admin.",
  },
];

const adminDepartamentoNavItems: NavItem[] = [
  { href: "/admin", label: "Inicio del panel", icon: LayoutDashboard },
  { href: "/admin/capillas", label: "Capillas", icon: Church },
  { href: "/admin/noticias", label: "Noticias", icon: Newspaper },
  { href: "/admin/eventos", label: "Agenda", icon: Calendar },
  {
    href: "/admin/solicitudes",
    label: "Solicitudes",
    icon: Inbox,
    tooltip: "Pedidos de alta, baja y edición de tu departamento.",
  },
  {
    href: "/admin/mensajes",
    label: "Mensajes",
    icon: MessageSquare,
    tooltip: "Mensajes y reportes de la comunidad",
  },
];

const editorNavItems: NavItem[] = [
  { href: "/admin", label: "Inicio del panel", icon: LayoutDashboard },
  { href: "/admin/capillas", label: "Capillas", icon: Church },
  { href: "/admin/noticias", label: "Noticias", icon: Newspaper },
  { href: "/admin/eventos", label: "Agenda", icon: Calendar },
  {
    href: "/admin/mis-solicitudes",
    label: "Mis solicitudes",
    icon: ListChecks,
    tooltip: "Estado de tus pedidos de alta, baja y edición.",
  },
];

// Barra inferior del celular: lo que cada rol usa más. El resto (Noticias,
// Voluntarios, Salir…) queda en el menú "Más", así no se cierra sesión sin querer.
const mobileTabsAdmin: NavItem[] = [
  { href: "/admin", label: "Panel", icon: LayoutDashboard },
  { href: "/admin/capillas", label: "Capillas", icon: Church },
  { href: "/admin/solicitudes", label: "Solicitudes", icon: Inbox },
  { href: "/admin/mensajes", label: "Mensajes", icon: MessageSquare },
];

const mobileTabsEditor: NavItem[] = [
  { href: "/admin", label: "Panel", icon: LayoutDashboard },
  { href: "/admin/capillas", label: "Capillas", icon: Church },
  { href: "/admin/eventos", label: "Agenda", icon: Calendar },
  { href: "/admin/mis-solicitudes", label: "Propuestas", icon: ListChecks },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendientes, setPendientes] = useState(0);
  const [mensajesNuevos, setMensajesNuevos] = useState(0);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data } = await supabase
        .from("perfiles")
        .select("*")
        .eq("id", user.id)
        .single();
      if (data) {
        if (!(data as Perfil).activo) {
          await supabase.auth.signOut();
          router.push("/login");
          return;
        }
        setPerfil(data as Perfil);
      }
      setLoading(false);
    })();
  }, [router]);

  // Contador para el badge de Solicitudes (RLS ya escopea: super_admin ve
  // todas, admin_departamento solo las de su departamento).
  // Se refresca en cada navegación para reflejar solicitudes resueltas/nuevas.
  useEffect(() => {
    if (perfil?.rol !== "super_admin" && perfil?.rol !== "admin_departamento") return;
    supabase
      .from("solicitudes")
      .select("id", { count: "exact", head: true })
      .eq("estado", "pendiente")
      .then(({ count }) => setPendientes(count ?? 0));
    supabase
      .from("mensajes")
      .select("id", { count: "exact", head: true })
      .eq("estado", "nuevo")
      .then(({ count }) => setMensajesNuevos(count ?? 0));
  }, [perfil, pathname]);

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    router.push("/login");
  }, [router]);

  // Auto-logout por inactividad — 1 hora, con aviso 2 minutos antes para no
  // perder lo que se esté escribiendo.
  const [avisoInactividad, setAvisoInactividad] = useState(false);
  useEffect(() => {
    const INACTIVIDAD_MS = 60 * 60 * 1000; // 1 hora
    const AVISO_MS = 2 * 60 * 1000;
    let timer: ReturnType<typeof setTimeout>;
    let timerAviso: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(timer);
      clearTimeout(timerAviso);
      setAvisoInactividad(false);
      timerAviso = setTimeout(() => setAvisoInactividad(true), INACTIVIDAD_MS - AVISO_MS);
      timer = setTimeout(handleLogout, INACTIVIDAD_MS);
    };

    const eventos = ["mousedown", "keydown", "touchstart", "scroll"];
    eventos.forEach((e) => window.addEventListener(e, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timer);
      clearTimeout(timerAviso);
      eventos.forEach((e) => window.removeEventListener(e, resetTimer));
    };
  }, [handleLogout]);

  const closeDrawer = () => setDrawerOpen(false);

  const contadorDe = (href: string) =>
    href === "/admin/solicitudes" ? pendientes : href === "/admin/mensajes" ? mensajesNuevos : 0;
  const etiquetaConContador = (item: { href: string; label: string }) => {
    const n = contadorDe(item.href);
    if (!n) return item.label;
    return `${item.label}, ${n} ${item.href === "/admin/mensajes" ? (n === 1 ? "nuevo" : "nuevos") : n === 1 ? "pendiente" : "pendientes"}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <CandleLoader />
      </div>
    );
  }

  const isAdmin = perfil?.rol === "super_admin";
  const isAdminDepartamento = perfil?.rol === "admin_departamento";
  const navItems = isAdmin
    ? superAdminNavItems
    : isAdminDepartamento
      ? adminDepartamentoNavItems
      : editorNavItems;
  const roleLabel = isAdmin ? "Super Admin" : isAdminDepartamento ? "Admin Depto." : "Editor";

  return (
    <div className="flex min-h-screen bg-surface-container-low">
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:self-start lg:overflow-y-auto lg:border-r lg:border-outline-variant/30 lg:bg-surface-container">
        <Link
          href="/"
          className="flex items-center gap-2 border-b border-outline-variant/30 px-6 py-5"
        >
          <span className="text-base font-semibold tracking-tight text-primary">
            Misas Mendoza
          </span>
        </Link>

        <div className="border-b border-outline-variant/30 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-on-surface">
                {perfil?.nombre_completo ?? "Voluntario"}
              </p>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  isAdmin || isAdminDepartamento
                    ? "bg-primary/10 text-primary"
                    : "bg-secondary-container/30 text-secondary"
                }`}
              >
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 px-3 py-4">
          {navItems.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.tooltip}
                aria-label={etiquetaConContador(item)}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.href === "/admin/solicitudes" && pendientes > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-on-primary">
                    {pendientes}
                  </span>
                )}
                {item.href === "/admin/mensajes" && mensajesNuevos > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-on-primary">
                    {mensajesNuevos}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-outline-variant/30 px-3 py-4 space-y-0.5">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-xs font-medium text-on-surface-variant">Apariencia</span>
            <ThemeToggle />
          </div>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
          >
            <Home className="h-5 w-5" />
            Ir al sitio
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error"
          >
            <LogOut className="h-5 w-5" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <div className="flex w-full items-center justify-between border-b border-outline-variant/30 bg-surface-container/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            onClick={() => setDrawerOpen(true)}
            className="relative rounded-md p-2.5 text-on-surface transition-colors hover:bg-surface-container"
            aria-label={pendientes + mensajesNuevos > 0 ? "Abrir menú (hay pendientes)" : "Abrir menú"}
          >
            <Menu className="h-5 w-5" />
            {pendientes + mensajesNuevos > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-error ring-2 ring-surface-container" aria-hidden="true" />
            )}
          </button>
          <span className="text-sm font-semibold text-on-surface">
            Panel Admin
          </span>
          <ThemeToggle />
        </div>

        {avisoInactividad && (
          <div role="alert" className="sticky top-0 z-1150 bg-error-container px-4 py-3 text-center text-sm font-medium text-on-error-container">
            Por inactividad, tu sesión se cierra en 2 minutos. Tocá la pantalla o una tecla para seguir; si tenés algo sin guardar, guardalo.
          </div>
        )}
        <main className="flex-1 w-full max-w-[100vw] overflow-x-hidden px-4 py-6 lg:px-8 pb-20 lg:pb-6">
          {children}
        </main>

        {/* z-1100: por encima de los panes de Leaflet del minimapa de ubicación */}
        <nav className="fixed bottom-0 left-0 right-0 z-1100 border-t border-outline-variant/30 bg-surface-container lg:hidden">
          <div className="flex items-stretch justify-around pb-safe">
            {(isAdmin || perfil?.rol === "admin_departamento" ? mobileTabsAdmin : mobileTabsEditor).map((tab) => {
              const isActive =
                tab.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(tab.href);
              const n = contadorDe(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-label={etiquetaConContador(tab)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex min-h-14 min-w-16 flex-col items-center justify-center gap-0.5 px-2 ${
                    isActive ? "text-primary" : "text-on-surface-variant"
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{tab.label}</span>
                  {n > 0 && (
                    <span className="absolute right-2 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[11px] font-semibold text-on-error" aria-hidden="true">
                      {n > 99 ? "99+" : n}
                    </span>
                  )}
                </Link>
              );
            })}
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Más opciones"
              className="flex min-h-14 min-w-16 flex-col items-center justify-center gap-0.5 px-2 text-on-surface-variant"
            >
              <Menu className="h-5 w-5" />
              <span className="text-xs font-medium">Más</span>
            </button>
          </div>
        </nav>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-1200 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeDrawer}
          />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-surface-container shadow-xl">
            <div className="flex items-center justify-between border-b border-outline-variant/30 px-5 py-4">
              <Link
                href="/"
                onClick={closeDrawer}
                className="flex items-center gap-2"
              >
                <span className="text-base font-semibold tracking-tight text-primary">
                  Misas Mendoza
                </span>
              </Link>
              <button
                onClick={closeDrawer}
                className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
                aria-label="Cerrar menú"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-outline-variant/30 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-on-surface">
                    {perfil?.nombre_completo ?? "Voluntario"}
                  </p>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      isAdmin || isAdminDepartamento
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary-container/30 text-secondary"
                    }`}
                  >
                    {roleLabel}
                  </span>
                </div>
              </div>
            </div>

            <nav className="flex-1 space-y-0.5 px-3 py-4">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDrawer}
                    title={item.tooltip}
                    aria-label={etiquetaConContador(item)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                    }`}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.href === "/admin/solicitudes" && pendientes > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-on-primary">
                        {pendientes}
                      </span>
                    )}
                    {item.href === "/admin/mensajes" && mensajesNuevos > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-on-primary">
                        {mensajesNuevos}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-outline-variant/30 px-3 py-4 space-y-0.5">
              <Link
                href="/"
                onClick={closeDrawer}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
              >
                <Home className="h-5 w-5" />
                Ir al sitio
              </Link>
              <button
                onClick={() => { handleLogout(); }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-error"
              >
                <LogOut className="h-5 w-5" />
                Cerrar sesión
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
