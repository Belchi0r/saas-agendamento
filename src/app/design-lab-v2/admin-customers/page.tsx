"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { V2_CUSTOMERS_LIST } from "@/components/design-lab-v2/v2-data";
import { V2AdminBottomNav } from "@/components/design-lab-v2/v2-shared";

export default function V2AdminCustomersPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return V2_CUSTOMERS_LIST;
    return V2_CUSTOMERS_LIST.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.whatsapp.replace(/\D/g, "").includes(term.replace(/\D/g, ""))
    );
  }, [searchTerm]);

  return (
    <div className="min-h-screen pb-28 md:pb-16">
      {/* Desktop Topbar */}
      <nav
        aria-label="Navegação administrativa desktop"
        className="hidden md:block border-b border-[var(--v2-border)] bg-[var(--v2-surface)]"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-8">
            <span className="text-[11px] font-bold tracking-[0.22em] text-[var(--v2-text-display)] uppercase">
              Edmar Barberia
            </span>
            <div className="flex items-center gap-1 text-xs">
              <Link href="/design-lab-v2/admin-today" className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]">
                Hoje
              </Link>
              <Link href="/design-lab-v2/admin-agenda" className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]">
                Agenda
              </Link>
              <Link href="/design-lab-v2/admin-customers" className="rounded-lg px-3 py-1.5 font-bold bg-[var(--v2-surface-subtle)] text-[var(--v2-text-display)]">
                Clientes
              </Link>
              <Link href="/design-lab-v2/admin-menu" className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]">
                Menu
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--v2-text-tertiary)]">Asa Norte · Online</span>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-8 sm:pt-10">
        <header className="border-b border-[var(--v2-border)] pb-4 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
              Base de Contatos
            </span>
            <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--v2-text-display)]">
              Clientes
            </h1>
            <p className="text-xs text-[var(--v2-text-muted)] mt-0.5 font-tabular">
              {V2_CUSTOMERS_LIST.length} clientes cadastrados na barbearia
            </p>
          </div>
        </header>

        {/* Instant Search Bar (no submit button) */}
        <div className="mt-6">
          <div className="relative">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou WhatsApp…"
              className="h-12 w-full rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] px-4 pl-11 text-sm text-[var(--v2-text-display)] placeholder:text-[var(--v2-text-tertiary)] shadow-sm focus:border-[var(--v2-accent)] focus:outline-none transition-colors"
            />
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--v2-text-tertiary)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Customers List */}
        <section className="mt-6 space-y-3" aria-label="Lista de clientes">
          <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] divide-y divide-[var(--v2-border)] shadow-sm">
            {filtered.map((customer) => (
              <div
                key={customer.id}
                className="flex flex-wrap items-center justify-between p-4 sm:p-5 hover:bg-[var(--v2-surface-subtle)]/50 transition-colors gap-4"
              >
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[var(--v2-text-display)]">
                    {customer.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--v2-text-muted)] mt-1 font-tabular">
                    <span>{customer.whatsapp}</span>
                    <span className="text-[var(--v2-border)]">·</span>
                    <span>{customer.totalVisits} atendimentos</span>
                    <span className="text-[var(--v2-border)]">·</span>
                    <span>Última visita: {customer.lastVisit}</span>
                  </div>

                  {customer.nextAppointment && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[var(--v2-accent-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--v2-accent)]">
                      <span>Próximo: {customer.nextAppointment}</span>
                    </div>
                  )}
                </div>

                {/* Quick WhatsApp Action */}
                <div className="shrink-0">
                  <a
                    href={`https://wa.me/55${customer.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="v2-pressable inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--v2-border)] px-3 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
                  >
                    <span>Conversar</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="p-8 text-center text-xs text-[var(--v2-text-muted)]">
                Nenhum cliente encontrado com &quot;{searchTerm}&quot;.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Mobile Bottom Navigation */}
      <V2AdminBottomNav activeTab="clientes" />
    </div>
  );
}
