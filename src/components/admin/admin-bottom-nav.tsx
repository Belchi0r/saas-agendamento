"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface BottomNavItem {
  label: string;
  href: string;
  matches: (pathname: string) => boolean;
  icon: (active: boolean) => React.ReactNode;
}

const BOTTOM_NAV_ITEMS: readonly BottomNavItem[] = [
  {
    label: "Hoje",
    href: "/admin/hoje",
    matches: (p) => p === "/admin/hoje" || p.startsWith("/admin/hoje/"),
    icon: (active) => (
      <svg
        className={`h-5 w-5 transition-colors ${
          active ? "text-[var(--v2-accent)]" : "text-[var(--v2-text-muted)]"
        }`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.75}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    label: "Agenda",
    href: "/admin/agenda",
    matches: (p) => p === "/admin/agenda" || p.startsWith("/admin/agenda/"),
    icon: (active) => (
      <svg
        className={`h-5 w-5 transition-colors ${
          active ? "text-[var(--v2-accent)]" : "text-[var(--v2-text-muted)]"
        }`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.75}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    label: "Clientes",
    href: "/admin/clientes",
    matches: (p) => p === "/admin/clientes" || p.startsWith("/admin/clientes/"),
    icon: (active) => (
      <svg
        className={`h-5 w-5 transition-colors ${
          active ? "text-[var(--v2-accent)]" : "text-[var(--v2-text-muted)]"
        }`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.75}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
    ),
  },
  {
    label: "Menu",
    href: "/admin/menu",
    matches: (p) =>
      p === "/admin/menu" ||
      p.startsWith("/admin/menu/") ||
      p.startsWith("/admin/servicos") ||
      p.startsWith("/admin/horarios") ||
      p.startsWith("/admin/datas-especiais") ||
      p.startsWith("/admin/bloqueios") ||
      p.startsWith("/admin/politicas"),
    icon: (active) => (
      <svg
        className={`h-5 w-5 transition-colors ${
          active ? "text-[var(--v2-accent)]" : "text-[var(--v2-text-muted)]"
        }`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.75}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 6h16M4 12h16M4 18h16"
        />
      </svg>
    ),
  },
];

export function AdminBottomNav() {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Navegação administrativa mobile"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--v2-border)] bg-[var(--v2-surface)] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 py-1">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isActive = item.matches(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[48px] min-w-[48px] flex-1 flex-col items-center justify-center rounded-lg px-2 py-1 text-center transition-colors focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)] ${
                isActive
                  ? "font-semibold text-[var(--v2-accent)]"
                  : "font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
              }`}
            >
              {item.icon(isActive)}
              <span className="mt-0.5 text-[11px] leading-tight tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
