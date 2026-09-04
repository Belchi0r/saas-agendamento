"use client";

import React from "react";
import Link from "next/link";
import { AdminNavigation } from "@/components/design-lab/AdminNavigation";
import { StatusIndicator } from "@/components/design-lab/StatusIndicator";
import { MOCK_TODAY_APPOINTMENTS } from "@/components/design-lab/mock-data";

export default function AdminTodayPage() {
  const nextClient = MOCK_TODAY_APPOINTMENTS.find((a) => a.isNext);
  const otherClients = MOCK_TODAY_APPOINTMENTS.filter((a) => !a.isNext);

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <AdminNavigation />

      <main className="mx-auto max-w-2xl px-5 pt-6 sm:px-6">
        {/* Date / Today Top Bar */}
        <header className="flex items-center justify-between border-b border-[var(--dl-border)] pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--dl-status-confirmed-dot)] animate-pulse" />
              <span className="text-[11px] font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
                Operação em tempo real
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--dl-text-primary)] sm:text-3xl">
              Hoje
            </h1>
            <p className="text-xs text-[var(--dl-text-secondary)]">
              quinta-feira, 3 de setembro de 2026
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/design-lab/admin/appointment?id=new"
              className="dl-pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--dl-accent)] px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--dl-accent-hover)]"
            >
              <span>+ Novo</span>
            </Link>
          </div>
        </header>

        {/* PROMINENT NEXT CLIENT BLOCK - Designed specifically so the barber can glance from across the room */}
        {nextClient && (
          <section className="mt-6" aria-label="Próximo atendimento">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-[var(--dl-accent)] uppercase">
                Próximo Atendimento
              </span>
              <span className="text-xs font-medium text-[var(--dl-text-tertiary)]">
                Em instantes
              </span>
            </div>

            <Link
              href={`/design-lab/admin/appointment?id=${nextClient.id}`}
              className="dl-pressable block rounded-2xl border-2 border-[var(--dl-accent)] bg-[var(--dl-surface)] p-5 shadow-[var(--dl-shadow-card)] transition-all hover:shadow-[var(--dl-shadow-float)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-3xl font-extrabold tracking-tight text-[var(--dl-text-primary)] font-mono">
                    {nextClient.time}
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[var(--dl-text-primary)]">
                    {nextClient.customerName}
                  </h2>
                  <p className="text-sm font-medium text-[var(--dl-text-secondary)]">
                    {nextClient.serviceName} · {nextClient.durationMinutes} min
                  </p>
                </div>
                <StatusIndicator status={nextClient.status} />
              </div>

              <div className="mt-4 flex items-center justify-between pt-4 border-t border-[var(--dl-border-subtle)]">
                <span className="text-xs font-mono text-[var(--dl-text-secondary)]">
                  {nextClient.phone}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dl-accent)]">
                  Ver detalhes & ações ›
                </span>
              </div>
            </Link>
          </section>
        )}

        {/* OTHER APPOINTMENTS LIST - Understated & High-Information Density */}
        <section className="mt-8" aria-label="Todos os atendimentos de hoje">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
              Outros atendimentos do dia ({otherClients.length})
            </h2>
            <span className="text-xs text-[var(--dl-text-tertiary)]">
              Em ordem cronológica
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] divide-y divide-[var(--dl-border-subtle)]">
            {otherClients.map((app) => {
              const isFinishedOrInactive =
                app.status === "COMPLETED" ||
                app.status === "CANCELLED" ||
                app.status === "NO_SHOW";

              return (
                <Link
                  key={app.id}
                  href={`/design-lab/admin/appointment?id=${app.id}`}
                  className={`dl-pressable flex items-center justify-between p-4 transition-colors hover:bg-[var(--dl-surface-hover)] ${
                    isFinishedOrInactive ? "opacity-70 bg-[var(--dl-surface-subdued)]/40" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Time */}
                    <span
                      className={`text-base font-semibold font-mono tracking-tight w-14 ${
                        app.status === "CANCELLED"
                          ? "line-through text-[var(--dl-text-tertiary)]"
                          : "text-[var(--dl-text-primary)]"
                      }`}
                    >
                      {app.time}
                    </span>

                    {/* Customer & Service */}
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          app.status === "CANCELLED"
                            ? "line-through text-[var(--dl-text-secondary)]"
                            : "text-[var(--dl-text-primary)]"
                        }`}
                      >
                        {app.customerName}
                      </p>
                      <p className="text-xs text-[var(--dl-text-secondary)]">
                        {app.serviceName} · {app.durationMinutes} min
                      </p>
                    </div>
                  </div>

                  {/* Status Indicator (quiet, not noisy badge) */}
                  <div className="flex items-center gap-2">
                    <StatusIndicator status={app.status} size="sm" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Fast Actions Bar for Barber */}
        <section className="mt-8 rounded-xl border border-[var(--dl-border-subtle)] bg-[var(--dl-surface-subdued)] p-4 text-xs text-[var(--dl-text-secondary)] flex items-center justify-between">
          <div>
            <span className="font-semibold text-[var(--dl-text-primary)] block">
              Precisa de ajuda rápida?
            </span>
            <span>Edmar Barbearia está configurada com intervalo de 5 min entre cortes.</span>
          </div>
          <Link
            href="/design-lab/admin/agenda"
            className="text-xs font-semibold text-[var(--dl-accent)] hover:underline shrink-0"
          >
            Ver toda agenda ›
          </Link>
        </section>
      </main>
    </div>
  );
}
