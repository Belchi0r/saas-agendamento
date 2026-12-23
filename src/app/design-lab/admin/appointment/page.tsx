"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AdminNavigation } from "@/components/design-lab/AdminNavigation";
import { StatusIndicator } from "@/components/design-lab/StatusIndicator";

export default function AdminAppointmentDetailPage() {
  const [status, setStatus] = useState<"CONFIRMED" | "COMPLETED" | "NO_SHOW" | "CANCELLED">("CONFIRMED");
  const [showCancelArea, setShowCancelArea] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [history, setHistory] = useState([
    {
      title: "Agendamento criado pelo cliente",
      timestamp: "02/09 às 14:10",
      actor: "Origem: Link público no WhatsApp",
    },
    {
      title: "Lembrete automático enviado",
      timestamp: "03/09 às 08:00",
      actor: "Sistema",
    },
  ]);

  function handleComplete() {
    setStatus("COMPLETED");
    setHistory((prev) => [
      ...prev,
      {
        title: "Atendimento concluído",
        timestamp: "Hoje às 18:25",
        actor: "Barbeiro Edmar",
      },
    ]);
  }

  function handleNoShow() {
    setStatus("NO_SHOW");
    setHistory((prev) => [
      ...prev,
      {
        title: "Marcado como não compareceu",
        timestamp: "Hoje às 18:30",
        actor: "Barbeiro Edmar",
      },
    ]);
  }

  function handleCancel() {
    setStatus("CANCELLED");
    setShowCancelArea(false);
    setHistory((prev) => [
      ...prev,
      {
        title: `Agendamento cancelado pelo estabelecimento${cancelReason ? ` · Motivo: ${cancelReason}` : ""}`,
        timestamp: "Hoje às 18:05",
        actor: "Barbeiro Edmar",
      },
    ]);
  }

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <AdminNavigation />

      <main className="mx-auto max-w-xl px-5 pt-6 sm:px-6">
        {/* Back Link */}
        <div className="mb-4">
          <Link
            href="/design-lab/admin/today"
            className="text-xs font-semibold text-[var(--dl-text-secondary)] hover:text-[var(--dl-text-primary)] inline-flex items-center gap-1"
          >
            <span>‹</span> Voltar para Hoje
          </Link>
        </div>

        {/* Status and Title Card */}
        <section className="rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-6 shadow-[var(--dl-shadow-card)]">
          <div className="flex items-center justify-between border-b border-[var(--dl-border-subtle)] pb-4">
            <StatusIndicator status={status} />
            <span className="text-xs text-[var(--dl-text-tertiary)] font-mono">
              ID: #APP-101
            </span>
          </div>

          <div className="pt-4">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-extrabold tracking-tight text-[var(--dl-text-primary)] font-mono">
                18:00
              </span>
              <span className="text-sm font-medium text-[var(--dl-text-secondary)]">
                quinta-feira, 3 de setembro
              </span>
            </div>

            <div className="mt-4 pt-4 border-t border-[var(--dl-border-subtle)] space-y-3 text-sm">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--dl-text-tertiary)] block">
                  Cliente
                </span>
                <p className="text-lg font-bold text-[var(--dl-text-primary)]">
                  João da Silva
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-mono text-[var(--dl-text-secondary)]">
                    (61) 99123-4567
                  </span>
                  <a
                    href="https://wa.me/5561991234567"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--dl-accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--dl-accent)] hover:bg-[var(--dl-accent)] hover:text-white transition-colors"
                  >
                    <span>Chamar no WhatsApp</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--dl-text-tertiary)] block">
                  Serviço & Valor
                </span>
                <p className="text-sm font-semibold text-[var(--dl-text-primary)]">
                  Corte Degradê · 25 minutos
                </p>
                <p className="text-sm font-bold text-[var(--dl-accent)]">
                  R$ 30,00
                </p>
              </div>
            </div>
          </div>

          {/* Operational Primary Actions */}
          {status === "CONFIRMED" && (
            <div className="mt-6 pt-6 border-t border-[var(--dl-border-subtle)] space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleComplete}
                  className="dl-pressable flex h-11 items-center justify-center rounded-xl bg-[var(--dl-accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--dl-accent-hover)]"
                >
                  Concluir atendimento
                </button>
                <button
                  type="button"
                  onClick={handleNoShow}
                  className="flex h-11 items-center justify-center rounded-xl border border-[var(--dl-border)] bg-white px-4 text-xs font-semibold text-[var(--dl-status-noshow-text)] hover:bg-[var(--dl-status-noshow-bg)]"
                >
                  Não compareceu
                </button>
              </div>

              <Link
                href="/design-lab/customer/reschedule"
                className="flex h-11 w-full items-center justify-center rounded-xl border border-[var(--dl-border)] bg-white px-4 text-xs font-semibold text-[var(--dl-text-secondary)] hover:bg-[var(--dl-surface-hover)]"
              >
                Remarcar horário
              </Link>
            </div>
          )}
        </section>

        {/* Separated Destructive Danger Zone */}
        {status === "CONFIRMED" && (
          <section className="mt-6 rounded-2xl border border-[var(--dl-status-cancelled-dot)]/20 bg-[var(--dl-surface)] p-5">
            {!showCancelArea ? (
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-[var(--dl-status-cancelled-text)]">
                    Zona de cancelamento
                  </h3>
                  <p className="text-[11px] text-[var(--dl-text-tertiary)]">
                    Libera o horário imediatamente na agenda pública.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCancelArea(true)}
                  className="rounded-lg border border-[var(--dl-status-cancelled-dot)]/30 px-3 py-1.5 text-xs font-semibold text-[var(--dl-status-cancelled-text)] hover:bg-[var(--dl-status-cancelled-bg)]"
                >
                  Cancelar agendamento
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-bold text-[var(--dl-status-cancelled-text)]">
                  Confirmar cancelamento deste horário?
                </p>
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Motivo (opcional, ex: cliente pediu desmarcação)"
                  className="w-full rounded-lg border border-[var(--dl-border)] p-2.5 text-xs focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCancelArea(false)}
                    className="rounded-lg border border-[var(--dl-border)] px-3 py-1.5 text-xs font-medium"
                  >
                    Voltar
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-lg bg-[var(--dl-status-cancelled-dot)] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Confirmar cancelamento
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Clean Activity History Timeline */}
        <section className="mt-8">
          <h3 className="text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase mb-3">
            Histórico do Agendamento
          </h3>
          <div className="rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-5">
            <ol className="relative border-l border-[var(--dl-border)] ml-2 space-y-4">
              {history.map((item, idx) => (
                <li key={idx} className="ml-4">
                  <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-[var(--dl-accent)]" />
                  <p className="text-xs font-semibold text-[var(--dl-text-primary)]">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[var(--dl-text-tertiary)]">
                    {item.timestamp} · {item.actor}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </div>
  );
}
