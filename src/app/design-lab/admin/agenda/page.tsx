"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AdminNavigation } from "@/components/design-lab/AdminNavigation";
import { StatusIndicator } from "@/components/design-lab/StatusIndicator";
import { MOCK_TODAY_APPOINTMENTS } from "@/components/design-lab/mock-data";

export default function AdminAgendaPage() {
  const [currentDateIndex, setCurrentDateIndex] = useState(0);

  const days = [
    { label: "Hoje", dateFormatted: "Qui, 03 de setembro", count: 5 },
    { label: "Amanhã", dateFormatted: "Sex, 04 de setembro", count: 11 },
    { label: "Sábado", dateFormatted: "Sáb, 05 de setembro", count: 8 },
    { label: "Segunda", dateFormatted: "Seg, 07 de setembro", count: 14 },
  ];

  const currentDay = days[currentDateIndex] ?? days[0]!;

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <AdminNavigation />

      <main className="mx-auto max-w-2xl px-5 pt-6 sm:px-6">
        {/* Day Navigator */}
        <div className="flex items-center justify-between border-b border-[var(--dl-border)] pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--dl-text-primary)]">
              Agenda
            </h1>
            <p className="text-xs text-[var(--dl-text-secondary)]">
              {currentDay.dateFormatted} · {currentDay.count} atendimentos
            </p>
          </div>

          {/* Quick day switcher controls */}
          <div className="flex items-center gap-1.5 bg-[var(--dl-surface-subdued)] p-1 rounded-xl">
            <button
              type="button"
              disabled={currentDateIndex === 0}
              onClick={() => setCurrentDateIndex((prev) => Math.max(0, prev - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-sm text-[var(--dl-text-primary)] hover:bg-white disabled:opacity-30"
              aria-label="Dia anterior"
            >
              ‹
            </button>
            <span className="px-2 text-xs font-semibold text-[var(--dl-text-primary)]">
              {currentDay.label}
            </span>
            <button
              type="button"
              disabled={currentDateIndex === days.length - 1}
              onClick={() => setCurrentDateIndex((prev) => Math.min(days.length - 1, prev + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-sm text-[var(--dl-text-primary)] hover:bg-white disabled:opacity-30"
              aria-label="Próximo dia"
            >
              ›
            </button>
          </div>
        </div>

        {/* Vertical Timeline List with Strong Typography Rhythm */}
        <section aria-label="Linha do tempo da agenda" className="mt-6">
          <div className="space-y-2">
            {MOCK_TODAY_APPOINTMENTS.map((app) => {
              const isCancelled = app.status === "CANCELLED";

              return (
                <Link
                  key={app.id}
                  href={`/design-lab/admin/appointment?id=${app.id}`}
                  className="dl-pressable group flex items-start gap-4 rounded-xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-4 transition-all hover:border-[var(--dl-border-strong)] hover:shadow-[var(--dl-shadow-card)]"
                >
                  {/* Hora: elemento visual primário com tipografia tabular */}
                  <div className="w-16 shrink-0 text-left">
                    <span
                      className={`text-lg font-bold font-mono tracking-tight ${
                        isCancelled
                          ? "line-through text-[var(--dl-text-tertiary)]"
                          : "text-[var(--dl-text-primary)]"
                      }`}
                    >
                      {app.time}
                    </span>
                    <span className="block text-[10px] text-[var(--dl-text-tertiary)] font-medium">
                      {app.durationMinutes} min
                    </span>
                  </div>

                  {/* Cliente e Serviço: ritmo secundário e terciário limpo */}
                  <div className="flex-1 min-w-0">
                    <h2
                      className={`text-sm font-semibold truncate ${
                        isCancelled
                          ? "line-through text-[var(--dl-text-secondary)]"
                          : "text-[var(--dl-text-primary)] group-hover:text-[var(--dl-accent)] transition-colors"
                      }`}
                    >
                      {app.customerName}
                    </h2>
                    <p className="text-xs text-[var(--dl-text-secondary)] truncate">
                      {app.serviceName} · R$ {app.price.toFixed(2).replace(".", ",")}
                    </p>
                  </div>

                  {/* Status: discreto e objetivo */}
                  <div className="shrink-0 self-center">
                    <StatusIndicator status={app.status} size="sm" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Add manual slot action */}
        <div className="mt-8 text-center">
          <Link
            href="/design-lab/admin/today"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--dl-border)] bg-[var(--dl-surface)] px-5 text-xs font-semibold text-[var(--dl-text-primary)] hover:bg-[var(--dl-surface-subdued)] transition-colors"
          >
            + Adicionar agendamento manual
          </Link>
        </div>
      </main>
    </div>
  );
}
