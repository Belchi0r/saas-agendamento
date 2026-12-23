"use client";

import React, { useState } from "react";
import Link from "next/link";
import { V2_TODAY_APPOINTMENTS } from "@/components/design-lab-v2/v2-data";
import { V2StatusIndicator, V2AdminBottomNav } from "@/components/design-lab-v2/v2-shared";

export default function V2AdminTodayPage() {
  const [appointments, setAppointments] = useState(V2_TODAY_APPOINTMENTS);

  const nextItem = appointments.find((a) => a.isNext);
  const otherItems = appointments.filter((a) => !a.isNext);

  function handleCompleteNext() {
    setAppointments((prev) =>
      prev.map((a) => (a.isNext ? { ...a, status: "COMPLETED", isNext: false } : a))
    );
  }

  return (
    <div className="min-h-screen pb-28 md:pb-16">
      {/* Desktop Clean Top Toolbar */}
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
              <Link
                href="/design-lab-v2/admin-today"
                className="rounded-lg px-3 py-1.5 font-bold bg-[var(--v2-surface-subtle)] text-[var(--v2-text-display)]"
              >
                Hoje
              </Link>
              <Link
                href="/design-lab-v2/admin-agenda"
                className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
              >
                Agenda
              </Link>
              <Link
                href="/design-lab-v2/admin-customers"
                className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
              >
                Clientes
              </Link>
              <Link
                href="/design-lab-v2/admin-menu"
                className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
              >
                Menu
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--v2-text-tertiary)]">Asa Norte · Online</span>
            <Link
              href="/design-lab-v2/customer/service"
              className="v2-pressable rounded-lg border border-[var(--v2-border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
            >
              + Novo agendamento
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-8 sm:pt-10">
        {/* Header */}
        <header className="border-b border-[var(--v2-border)] pb-4 flex items-baseline justify-between">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
              Edmar Barberia
            </span>
            <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--v2-text-display)]">
              Hoje
            </h1>
            <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
              Quinta-feira, 3 de setembro de 2026
            </p>
          </div>

          {/* Mobile + Novo button */}
          <div className="md:hidden">
            <Link
              href="/design-lab-v2/customer/service"
              className="v2-pressable inline-flex h-9 items-center justify-center rounded-lg border border-[var(--v2-border)] bg-[var(--v2-surface)] px-3 text-xs font-semibold text-[var(--v2-text-display)]"
            >
              + Novo
            </Link>
          </div>
        </header>

        {/* 2 Columns on Desktop */}
        <div className="mt-8 lg:grid lg:grid-cols-12 lg:gap-12 items-start">
          {/* PRÓXIMO ATENDIMENTO (P0: Destaque Monumental com Cluster Semântico) */}
          <section className="lg:col-span-5 mb-8 lg:mb-0" aria-label="Próximo atendimento">
            <span className="text-[11px] font-bold tracking-[0.2em] text-[var(--v2-accent)] uppercase block mb-2">
              Próximo
            </span>

            {nextItem ? (
              <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-5 sm:p-6 shadow-[0_4px_24px_-4px_rgba(18,18,16,0.06)]">
                <div className="flex items-center justify-between">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--v2-text-display)] font-tabular">
                    {nextItem.time}
                  </span>
                  <V2StatusIndicator status={nextItem.status} />
                </div>

                <div className="mt-4">
                  <Link
                    href="/design-lab-v2/admin-appointment"
                    className="text-xl font-bold text-[var(--v2-text-display)] tracking-tight hover:text-[var(--v2-accent)] transition-colors inline-block"
                  >
                    {nextItem.customerName} →
                  </Link>
                  <p className="text-xs text-[var(--v2-text-muted)] mt-0.5 font-tabular">
                    {nextItem.serviceName} · {nextItem.durationMinutes} min · R$ {nextItem.price},00
                  </p>
                </div>

                {/* Semantic Action Cluster (P0: Rigorously separated to prevent misclicks) */}
                <div className="mt-6 pt-4 border-t border-[var(--v2-border)] space-y-3">
                  {/* Row 1: WhatsApp (utility) and Concluir (primary) */}
                  <div className="flex items-center justify-between gap-3">
                    {nextItem.phone && (
                      <a
                        href={`https://wa.me/55${nextItem.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="v2-pressable inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--v2-border)] px-3 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
                      >
                        <span>WhatsApp</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={handleCompleteNext}
                      className="v2-pressable flex-1 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--v2-accent)] px-4 text-xs font-bold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
                    >
                      Concluir atendimento ✓
                    </button>
                  </div>

                  {/* Row 2: Secondary exception action (Não compareceu) with safety distance */}
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--v2-border)]/50">
                    <Link
                      href="/design-lab-v2/admin-appointment"
                      className="text-[11px] text-[var(--v2-text-muted)] hover:underline"
                    >
                      Ver detalhes e histórico
                    </Link>

                    <button
                      type="button"
                      onClick={() => alert("Simulação: Confirmar marcação de 'Não compareceu'?")}
                      className="text-[11px] font-medium text-[#996417] hover:underline"
                    >
                      Não compareceu
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-6 text-center text-sm text-[var(--v2-text-muted)]">
                Nenhum atendimento pendente para agora.
              </div>
            )}
          </section>

          {/* DIA — LINHA DO TEMPO (P0: Legibilidade Plena sem Opacity Degradante) */}
          <section className="lg:col-span-7" aria-label="Cronograma do dia">
            <h2 className="text-xs font-bold tracking-wider text-[var(--v2-text-tertiary)] uppercase mb-3">
              Dia
            </h2>

            <div className="divide-y divide-[var(--v2-border)] border-y border-[var(--v2-border)]">
              {otherItems.map((item) => {
                const isCancelled = item.status === "CANCELLED";

                return (
                  <Link
                    key={item.id}
                    href="/design-lab-v2/admin-appointment"
                    className="flex items-baseline justify-between py-3.5 px-1 hover:bg-[var(--v2-surface-subtle)]/50 rounded-lg transition-colors group"
                  >
                    <div className="flex items-baseline gap-4">
                      {/* Time (100% sharp contrast) */}
                      <span className="text-sm font-bold font-tabular text-[var(--v2-text-display)] w-12 shrink-0">
                        {item.time}
                      </span>

                      {/* Customer & Service */}
                      <div>
                        <p
                          className={`text-sm font-medium leading-snug group-hover:text-[var(--v2-accent)] ${
                            isCancelled
                              ? "line-through text-[var(--v2-text-muted)]"
                              : "text-[var(--v2-text-display)]"
                          }`}
                        >
                          {item.customerName}
                        </p>
                        <p className="text-xs text-[var(--v2-text-muted)]">
                          {item.serviceName} · {item.durationMinutes} min
                        </p>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="text-right shrink-0">
                      <V2StatusIndicator status={item.status} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <V2AdminBottomNav activeTab="hoje" />
    </div>
  );
}
