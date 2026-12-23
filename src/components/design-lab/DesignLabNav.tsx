"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function DesignLabNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const customerLinks = [
    { href: "/design-lab/customer/service", label: "1. Serviço" },
    { href: "/design-lab/customer/dates", label: "2. Datas" },
    { href: "/design-lab/customer/times", label: "3. Horários" },
    { href: "/design-lab/customer/details", label: "4. Dados" },
    { href: "/design-lab/customer/review", label: "5. Revisão" },
    { href: "/design-lab/customer/success", label: "6. Sucesso" },
    { href: "/design-lab/customer/manage", label: "7. /manage" },
    { href: "/design-lab/customer/reschedule", label: "8. Remarcação" },
  ];

  const adminLinks = [
    { href: "/design-lab/admin/today", label: "Hoje" },
    { href: "/design-lab/admin/agenda", label: "Agenda" },
    { href: "/design-lab/admin/appointment", label: "Detalhe" },
    { href: "/design-lab/admin/customers", label: "Clientes" },
  ];

  const isCustomer = pathname.includes("/customer");
  const isAdmin = pathname.includes("/admin");

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--dl-border)] bg-[var(--dl-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/design-lab"
            className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--dl-text-primary)] uppercase transition-opacity hover:opacity-80"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--dl-accent)]" />
            <span>Design Lab</span>
          </Link>
          <span className="text-[var(--dl-border-strong)]">/</span>
          <span className="text-xs font-medium text-[var(--dl-text-secondary)]">
            {isCustomer ? "Fluxo do Cliente" : isAdmin ? "Painel Admin" : "Visão Geral"}
          </span>
        </div>

        {/* Quick horizontal switcher */}
        <div className="hidden items-center gap-1 md:flex">
          <Link
            href="/design-lab/customer/service"
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              isCustomer
                ? "bg-[var(--dl-surface-subdued)] text-[var(--dl-text-primary)] font-semibold"
                : "text-[var(--dl-text-secondary)] hover:text-[var(--dl-text-primary)]"
            }`}
          >
            Cliente
          </Link>
          <Link
            href="/design-lab/admin/today"
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              isAdmin
                ? "bg-[var(--dl-surface-subdued)] text-[var(--dl-text-primary)] font-semibold"
                : "text-[var(--dl-text-secondary)] hover:text-[var(--dl-text-primary)]"
            }`}
          >
            Admin
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="ml-2 flex items-center gap-1 rounded-md border border-[var(--dl-border)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--dl-text-secondary)] hover:bg-[var(--dl-surface-subdued)]"
          >
            <span>Telas ({customerLinks.length + adminLinks.length})</span>
            <span className="text-[10px]">{open ? "▲" : "▼"}</span>
          </button>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 rounded-md border border-[var(--dl-border)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--dl-text-primary)] md:hidden"
        >
          <span>Navegar Telas</span>
          <span className="text-[10px]">{open ? "▲" : "▼"}</span>
        </button>
      </div>

      {/* Expanded drawer for all screens */}
      {open && (
        <div className="border-t border-[var(--dl-border)] bg-[var(--dl-canvas)] px-4 py-4 sm:px-6">
          <div className="mx-auto max-w-5xl grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase mb-2">
                Experiência do Cliente
              </p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-2">
                {customerLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      pathname === item.href
                        ? "bg-[var(--dl-accent)] text-white"
                        : "bg-white border border-[var(--dl-border)] text-[var(--dl-text-primary)] hover:border-[var(--dl-border-strong)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase mb-2">
                Experiência Admin Operacional
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {adminLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      pathname === item.href
                        ? "bg-[var(--dl-accent)] text-white"
                        : "bg-white border border-[var(--dl-border)] text-[var(--dl-text-primary)] hover:border-[var(--dl-border-strong)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
