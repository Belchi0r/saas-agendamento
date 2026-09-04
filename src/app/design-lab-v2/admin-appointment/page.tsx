"use client";

import React, { useState } from "react";
import Link from "next/link";
import { V2_APPOINTMENT_HISTORY } from "@/components/design-lab-v2/v2-data";
import { V2StatusIndicator, V2AdminBottomNav } from "@/components/design-lab-v2/v2-shared";

export default function V2AdminAppointmentDetailPage() {
  const [status, setStatus] = useState<"CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW">("CONFIRMED");
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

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
              <Link href="/design-lab-v2/admin-agenda" className="rounded-lg px-3 py-1.5 font-bold bg-[var(--v2-surface-subtle)] text-[var(--v2-text-display)]">
                Agenda
              </Link>
              <Link href="/design-lab-v2/admin-customers" className="rounded-lg px-3 py-1.5 font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]">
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
      <main className="mx-auto max-w-4xl px-4 pt-6 sm:px-8 sm:pt-10">
        <div className="flex items-center gap-2 text-xs text-[var(--v2-text-muted)] mb-3">
          <Link href="/design-lab-v2/admin-agenda" className="hover:text-[var(--v2-text-display)]">
            ← Voltar para a Agenda
          </Link>
        </div>

        {/* Appointment Header & Main Card */}
        <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(18,18,16,0.05)]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
                Agendamento #APP-1800
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--v2-text-display)]">
                João da Silva
              </h1>
              <p className="text-sm text-[var(--v2-text-muted)] font-tabular mt-0.5">
                (61) 99123-4567 · Cliente há 8 meses (14 atendimentos)
              </p>
            </div>

            <div className="shrink-0">
              <V2StatusIndicator status={status} />
            </div>
          </div>

          {/* Time & Service Block */}
          <div className="mt-6 pt-6 border-t border-[var(--v2-border)] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
                Data e Horário
              </span>
              <p className="text-lg font-extrabold text-[var(--v2-text-display)] font-tabular mt-0.5">
                Quinta-feira, 03 de setembro às 18:00
              </p>
              <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
                Corte Degradê · 25 minutos
              </p>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
                Valor do Serviço
              </span>
              <p className="text-lg font-extrabold text-[var(--v2-text-display)] font-tabular mt-0.5">
                R$ 30,00
              </p>
              <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
                Pagamento no local
              </p>
            </div>
          </div>

          {/* Semantic Action Row (P0: Concluir vs Não compareceu vs WhatsApp) */}
          <div className="mt-8 pt-6 border-t border-[var(--v2-border)] flex flex-wrap items-center justify-between gap-3">
            {/* WhatsApp Utilitária */}
            <a
              href="https://wa.me/5561991234567"
              target="_blank"
              rel="noreferrer"
              className="v2-pressable inline-flex h-11 items-center gap-1.5 rounded-xl border border-[var(--v2-border)] px-4 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
            >
              <span>Conversar no WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>

            {/* Main Operational Actions */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStatus("NO_SHOW")}
                className="v2-pressable inline-flex h-11 items-center justify-center rounded-xl px-4 text-xs font-medium text-[#996417] hover:bg-[#996417]/10 transition-colors"
              >
                Não compareceu
              </button>

              <button
                type="button"
                onClick={() => setStatus("COMPLETED")}
                className="v2-pressable inline-flex h-11 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-xs font-bold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
              >
                Concluir atendimento ✓
              </button>
            </div>
          </div>
        </div>

        {/* Audit Trail & History */}
        <section className="mt-8" aria-label="Histórico do agendamento">
          <h2 className="text-xs font-bold tracking-wider uppercase text-[var(--v2-text-tertiary)] mb-3">
            Histórico e Auditoria
          </h2>

          <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-6 space-y-4">
            {V2_APPOINTMENT_HISTORY.map((ev) => (
              <div key={ev.id} className="flex items-start gap-3 text-xs">
                <span className="h-2 w-2 rounded-full bg-[var(--v2-accent)] mt-1.5 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-baseline justify-between">
                    <p className="font-semibold text-[var(--v2-text-display)]">
                      {ev.description}
                    </p>
                    <span className="text-[11px] text-[var(--v2-text-tertiary)] font-tabular">
                      {ev.occurredAt}
                    </span>
                  </div>
                  {ev.details && (
                    <p className="text-[var(--v2-text-muted)] mt-0.5">{ev.details}</p>
                  )}
                  <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] bg-[var(--v2-surface-subtle)] px-2 py-0.5 rounded">
                    Por: {ev.actor === "ADMIN" ? "Estabelecimento" : "Cliente"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Cancellation Zone (Danger Zone separated at bottom) */}
        <section className="mt-8 pt-6 border-t border-[var(--v2-border)]" aria-label="Zona de cancelamento">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--v2-text-display)]">
                Cancelar este atendimento
              </h3>
              <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
                Libera o horário imediatamente na agenda da barbearia.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsCancelModalOpen(true)}
              className="v2-pressable rounded-xl border border-[#8A2626]/30 px-4 py-2 text-xs font-semibold text-[#8A2626] hover:bg-[#8A2626]/10"
            >
              Cancelar agendamento…
            </button>
          </div>
        </section>

        {/* Cancel Dialog Modal */}
        {isCancelModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-[var(--v2-surface)] p-6 shadow-xl border border-[var(--v2-border)] space-y-4">
              <h3 className="text-lg font-bold text-[var(--v2-text-display)]">
                Deseja cancelar o agendamento?
              </h3>
              <p className="text-xs text-[var(--v2-text-muted)]">
                O cliente receberá o aviso na área de gerenciamento dele. O horário das 18:00 será liberado na agenda.
              </p>

              <div>
                <label htmlFor="cancel-reason" className="block text-xs font-semibold text-[var(--v2-text-display)] mb-1">
                  Motivo do cancelamento (opcional)
                </label>
                <textarea
                  id="cancel-reason"
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Ex: Imprevisto operacional na bancada..."
                  className="w-full rounded-xl border border-[var(--v2-border)] bg-[var(--v2-canvas)] p-3 text-xs focus:outline-none focus:border-[var(--v2-accent)]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(false)}
                  className="flex-1 rounded-xl border border-[var(--v2-border)] h-11 text-xs font-semibold text-[var(--v2-text-display)]"
                >
                  Voltar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("CANCELLED");
                    setIsCancelModalOpen(false);
                  }}
                  className="flex-1 rounded-xl bg-[#8A2626] h-11 text-xs font-semibold text-white"
                >
                  Confirmar cancelamento
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <V2AdminBottomNav activeTab="agenda" />
    </div>
  );
}
