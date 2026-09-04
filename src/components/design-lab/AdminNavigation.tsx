"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNavigation() {
  const pathname = usePathname();

  const navItems = [
    {
      href: "/design-lab/admin/today",
      label: "Hoje",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      href: "/design-lab/admin/agenda",
      label: "Agenda",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      href: "/design-lab/admin/customers",
      label: "Clientes",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      href: "/design-lab/admin/today",
      label: "Menu",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      ),
    },
  ];

  return (
    <>
      {/* Desktop Header Navigation (integrated into page header) */}
      <nav className="hidden md:flex items-center gap-1.5 border-b border-[var(--dl-border)] bg-[var(--dl-surface)] px-6 py-2.5">
        <div className="mx-auto flex max-w-4xl w-full items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="text-xs font-semibold tracking-wider text-[var(--dl-text-primary)] uppercase">
              Edmar Operacional
            </span>
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[var(--dl-surface-subdued)] text-[var(--dl-text-primary)]"
                        : "text-[var(--dl-text-secondary)] hover:text-[var(--dl-text-primary)] hover:bg-[var(--dl-surface-hover)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-[var(--dl-text-tertiary)]">Edmar Barbearia · Online</span>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar (ultra-refined, thumb-focused, NOT stretched) */}
      <nav
        aria-label="Navegação administrativa"
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-[var(--dl-border)] bg-[var(--dl-surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      >
        <ul className="mx-auto flex max-w-md items-center justify-around px-2 py-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.label} className="flex-1">
                <Link
                  href={item.href}
                  className={`dl-pressable flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
                    isActive
                      ? "text-[var(--dl-accent)] font-semibold"
                      : "text-[var(--dl-text-tertiary)] hover:text-[var(--dl-text-secondary)]"
                  }`}
                >
                  <div
                    className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                      isActive ? "bg-[var(--dl-accent-soft)]" : "bg-transparent"
                    }`}
                  >
                    {item.icon}
                  </div>
                  <span className="text-[10px] tracking-tight mt-0.5">
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
