"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function V2LabHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const customerLinks = [
    { href: "/design-lab-v2/customer/service", label: "1. Serviço" },
    { href: "/design-lab-v2/customer/dates", label: "2. Data" },
    { href: "/design-lab-v2/customer/times", label: "3. Horário" },
    { href: "/design-lab-v2/customer/details", label: "4. Dados" },
    { href: "/design-lab-v2/customer/review", label: "5. Revisão" },
    { href: "/design-lab-v2/customer/success", label: "6. Sucesso" },
    { href: "/design-lab-v2/manage", label: "7. Manage" },
    { href: "/design-lab-v2/customer/reschedule", label: "8. Remarcação" },
  ];

  const adminLinks = [
    { href: "/design-lab-v2/admin-today", label: "Hoje" },
    { href: "/design-lab-v2/admin-agenda", label: "Agenda" },
    { href: "/design-lab-v2/admin-appointment", label: "Detalhe" },
    { href: "/design-lab-v2/admin-customers", label: "Clientes" },
    { href: "/design-lab-v2/admin-menu", label: "Menu" },
  ];

  return (
    <aside className="sticky top-0 z-50 border-b border-[var(--v2-border)] bg-[var(--v2-canvas)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-3 py-1.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--v2-accent)]" />
          <Link
            href="/design-lab-v2"
            className="font-semibold tracking-wider uppercase text-[var(--v2-text-display)] text-[10px]"
          >
            V2 LAB
          </Link>
        </div>

        {/* Quick horizontal scrollable tabs on tablet/desktop */}
        <nav className="hidden sm:flex items-center gap-1 overflow-x-auto text-[11px]">
          <span className="text-[10px] uppercase font-bold text-[var(--v2-text-tertiary)] px-1">Cliente:</span>
          {customerLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded px-1.5 py-0.5 font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[var(--v2-accent)] text-white font-semibold"
                    : "text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <span className="text-[var(--v2-border)] px-1">|</span>
          <span className="text-[10px] uppercase font-bold text-[var(--v2-text-tertiary)] px-1">Admin:</span>
          {adminLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded px-1.5 py-0.5 font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[var(--v2-accent)] text-white font-semibold"
                    : "text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu trigger */}
        <div className="sm:hidden">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="rounded px-2 py-1 text-[11px] font-semibold text-[var(--v2-accent)] border border-[var(--v2-border)] bg-[var(--v2-surface)]"
          >
            {isOpen ? "Fechar rotas ✕" : "Explorar 12 rotas ▾"}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="sm:hidden border-t border-[var(--v2-border)] bg-[var(--v2-surface)] p-3 space-y-3">
          <div>
            <span className="text-[10px] font-bold text-[var(--v2-text-tertiary)] uppercase tracking-wider block mb-1">
              Fluxo do Cliente (V2)
            </span>
            <div className="grid grid-cols-2 gap-1 text-xs">
              {customerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`rounded p-1.5 ${
                    pathname === link.href
                      ? "bg-[var(--v2-accent)] text-white font-semibold"
                      : "text-[var(--v2-text-body)] hover:bg-[var(--v2-surface-subtle)]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--v2-border)] pt-2">
            <span className="text-[10px] font-bold text-[var(--v2-text-tertiary)] uppercase tracking-wider block mb-1">
              Operação Administrativa (V2)
            </span>
            <div className="grid grid-cols-2 gap-1 text-xs">
              {adminLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`rounded p-1.5 ${
                    pathname === link.href
                      ? "bg-[var(--v2-accent)] text-white font-semibold"
                      : "text-[var(--v2-text-body)] hover:bg-[var(--v2-surface-subtle)]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export function V2EditorialProgress({
  currentStep,
}: {
  currentStep: "SERVICE" | "DATE" | "TIME" | "DETAILS" | "REVIEW";
}) {
  const steps = [
    { id: "SERVICE", label: "Serviço" },
    { id: "DATE", label: "Data" },
    { id: "TIME", label: "Horário" },
    { id: "DETAILS", label: "Dados" },
    { id: "REVIEW", label: "Confirmar" },
  ];

  const currentIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <nav aria-label="Progresso do agendamento" className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium">
      {steps.map((step, idx) => {
        const isCurrent = step.id === currentStep;
        const isPast = idx < currentIndex;

        return (
          <React.Fragment key={step.id}>
            <span
              className={
                isCurrent
                  ? "text-[var(--v2-text-display)] font-bold"
                  : isPast
                  ? "text-[var(--v2-accent)] font-semibold"
                  : "text-[var(--v2-text-tertiary)]"
              }
            >
              {step.label}
            </span>
            {idx < steps.length - 1 && (
              <span
                className={`h-[2px] rounded-full transition-all ${
                  isPast || isCurrent
                    ? "w-4 sm:w-6 bg-[var(--v2-accent)]"
                    : "w-3 sm:w-4 bg-[var(--v2-border)]"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function V2StatusIndicator({
  status,
}: {
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
}) {
  switch (status) {
    case "CONFIRMED":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--v2-accent)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--v2-accent)]" />
          <span>Confirmado</span>
        </span>
      );
    case "COMPLETED":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--v2-text-muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--v2-text-muted)]" />
          <span>Concluído</span>
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8A2626]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8A2626]" />
          <span>Cancelado</span>
        </span>
      );
    case "NO_SHOW":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#996417]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#996417]" />
          <span>Não compareceu</span>
        </span>
      );
  }
}

export function V2AdminBottomNav({ activeTab }: { activeTab: "hoje" | "agenda" | "clientes" | "menu" }) {
  return (
    <nav
      aria-label="Navegação mobile administrativa"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--v2-border)] bg-[var(--v2-surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-sm items-center justify-around py-1.5">
        <Link
          href="/design-lab-v2/admin-today"
          className={`flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
            activeTab === "hoje"
              ? "text-[var(--v2-accent)] font-semibold"
              : "text-[var(--v2-text-tertiary)]"
          }`}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="mt-0.5">Hoje</span>
        </Link>
        <Link
          href="/design-lab-v2/admin-agenda"
          className={`flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
            activeTab === "agenda"
              ? "text-[var(--v2-accent)] font-semibold"
              : "text-[var(--v2-text-tertiary)]"
          }`}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="mt-0.5">Agenda</span>
        </Link>
        <Link
          href="/design-lab-v2/admin-customers"
          className={`flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
            activeTab === "clientes"
              ? "text-[var(--v2-accent)] font-semibold"
              : "text-[var(--v2-text-tertiary)]"
          }`}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span className="mt-0.5">Clientes</span>
        </Link>
        <Link
          href="/design-lab-v2/admin-menu"
          className={`flex flex-col items-center py-1 text-[10px] font-medium transition-colors ${
            activeTab === "menu"
              ? "text-[var(--v2-accent)] font-semibold"
              : "text-[var(--v2-text-tertiary)]"
          }`}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span className="mt-0.5">Menu</span>
        </Link>
      </div>
    </nav>
  );
}
