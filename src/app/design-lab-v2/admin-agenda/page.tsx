"use client";

import React, { useState } from "react";
import Link from "next/link";
import { V2_TODAY_APPOINTMENTS } from "@/components/design-lab-v2/v2-data";
import { V2StatusIndicator, V2AdminBottomNav } from "@/components/design-lab-v2/v2-shared";

export default function V2AdminAgendaPage() {
  const [selectedDay, setSelectedDay] = useState<string>("2026-09-03");
  const [viewMode, setViewMode] = useState<"DIA" | "SEMANA">("DIA");

  const days = [
    { iso: "2026-09-03", short: "QUI", number: "03", label: "Hoje" },
    { iso: "2026-09-04", short: "SEX", number: "04", label: "Amanhã" },
    { iso: "2026-09-05", short: "SÁB", number: "05", label: "" },
    { iso: "2026-09-07", short: "SEG", number: "07", label: "" },
    { iso: "2026-09-08", short: "TER", number: "08", label: "" },
  ];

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
              <Link
                href="/design-lab-v2/admin-today"
                className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
              >
                Hoje
              </Link>
              <Link
                href="/design-lab-v2/admin-agenda"
                className="rounded-lg px-3 py-1.5 font-bold bg-[var(--v2-surface-subtle)] text-[var(--v2-text-display)]"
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
              className="v2-pressable rounded-lg border border-[var(--v2-border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--v2-text-display)]"
            >
              + Novo agendamento
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-8 sm:pt-10">
        {/* Header with Day/Week Toggle */}
        <header className="border-b border-[var(--v2-border)] pb-4 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
              Operacional
            </span>
            <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--v2-text-display)]">
              Agenda
            </h1>
            <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
              Setembro de 2026 · Horário de funcionamento 09:00 às 19:00
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="inline-flex rounded-lg border border-[var(--v2-border)] bg-[var(--v2-surface)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("DIA")}
              className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                viewMode === "DIA"
                  ? "bg-[var(--v2-accent)] text-white"
                  : "text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
              }`}
            >
              Dia
            </button>
            <button
              type="button"
              onClick={() => setViewMode("SEMANA")}
              className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                viewMode === "SEMANA"
                  ? "bg-[var(--v2-accent)] text-white"
                  : "text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
              }`}
            >
              Semana
            </button>
          </div>
        </header>

        {/* Day Selector Strip */}
        <section className="mt-6 flex items-center gap-2 overflow-x-auto pb-2" aria-label="Seletor de dias">
          {days.map((day) => {
            const isSelected = selectedDay === day.iso;

            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => setSelectedDay(day.iso)}
                className={`v2-pressable shrink-0 flex flex-col items-center justify-center h-16 w-16 sm:h-18 sm:w-18 rounded-2xl border font-tabular transition-all ${
                  isSelected
                    ? "border-[var(--v2-accent)] bg-[var(--v2-accent)] text-white shadow-sm"
                    : "border-[var(--v2-border)] bg-[var(--v2-surface)] text-[var(--v2-text-display)] hover:border-[var(--v2-border-hover)]"
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider">{day.short}</span>
                <span className="text-xl font-extrabold leading-none mt-1">{day.number}</span>
                {day.label && (
                  <span className={`text-[9px] font-medium mt-0.5 ${isSelected ? "text-white/80" : "text-[var(--v2-accent)]"}`}>
                    {day.label}
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {/* Agenda Appointments List */}
        <section className="mt-8 space-y-3" aria-label="Atendimentos do dia">
          <div className="flex items-center justify-between text-xs text-[var(--v2-text-muted)] mb-2">
            <span>5 agendamentos programados</span>
            <span>Total estimado: R$ 145,00</span>
          </div>

          <div className="divide-y divide-[var(--v2-border)] rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] shadow-sm">
            {V2_TODAY_APPOINTMENTS.map((app) => {
              const isCancelled = app.status === "CANCELLED";

              return (
                <Link
                  key={app.id}
                  href="/design-lab-v2/admin-appointment"
                  className="flex items-center justify-between p-4 sm:p-5 hover:bg-[var(--v2-surface-subtle)]/60 transition-colors group"
                >
                  <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                    {/* Time */}
                    <span className="text-base sm:text-lg font-bold font-tabular text-[var(--v2-text-display)] w-14 shrink-0">
                      {app.time}
                    </span>

                    {/* Info */}
                    <div className="min-w-0">
                      <p
                        className={`text-sm sm:text-base font-semibold group-hover:text-[var(--v2-accent)] truncate ${
                          isCancelled ? "line-through text-[var(--v2-text-muted)]" : "text-[var(--v2-text-display)]"
                        }`}
                      >
                        {app.customerName}
                      </p>
                      <p className="text-xs text-[var(--v2-text-muted)] font-tabular mt-0.5">
                        {app.serviceName} · {app.durationMinutes} min · R$ {app.price},00
                      </p>
                    </div>
                  </div>

                  {/* Status indicator */}
                  <div className="shrink-0 pl-3">
                    <V2StatusIndicator status={app.status} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      {/* Mobile Bottom Navigation */}
      <V2AdminBottomNav activeTab="agenda" />
    </div>
  );
}
