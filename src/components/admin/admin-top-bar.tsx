"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface AdminTopBarProps {
  businessName?: string | null | undefined;
}

interface NavItem {
  label: string;
  href: string;
  matches: (pathname: string) => boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Hoje",
    href: "/admin/hoje",
    matches: (p) => p === "/admin/hoje" || p.startsWith("/admin/hoje/"),
  },
  {
    label: "Agenda",
    href: "/admin/agenda",
    matches: (p) => p === "/admin/agenda" || p.startsWith("/admin/agenda/"),
  },
  {
    label: "Clientes",
    href: "/admin/clientes",
    matches: (p) => p === "/admin/clientes" || p.startsWith("/admin/clientes/"),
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
  },
];

export function AdminTopBar({ businessName }: AdminTopBarProps) {
  const pathname = usePathname() ?? "";

  return (
    <header
      aria-label="Navegação administrativa desktop"
      className="sticky top-0 z-40 hidden md:block border-b border-[var(--v2-border)] bg-[var(--v2-surface)]"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-8">
          <Link
            href="/admin/hoje"
            className="text-xs font-bold tracking-[0.16em] text-[var(--v2-text-display)] uppercase hover:opacity-80 transition-opacity"
          >
            {businessName || "Painel"}
          </Link>
          <nav
            aria-label="Navegação principal desktop"
            className="flex items-center gap-1 text-xs"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.matches(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)] ${
                    isActive
                      ? "bg-[var(--v2-surface-subtle)] font-bold text-[var(--v2-text-display)]"
                      : "font-medium text-[var(--v2-text-muted)] hover:bg-[var(--v2-surface-subtle)]/70 hover:text-[var(--v2-text-display)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/agenda/novo"
            className="v2-pressable inline-flex items-center justify-center rounded-lg border border-[var(--v2-border)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--v2-text-display)] hover:border-[var(--v2-border-hover)] hover:bg-[var(--v2-surface-subtle)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
          >
            + Novo agendamento
          </Link>
        </div>
      </div>
    </header>
  );
}
