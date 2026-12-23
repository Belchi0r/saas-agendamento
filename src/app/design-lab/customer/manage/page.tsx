"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StatusIndicator } from "@/components/design-lab/StatusIndicator";

export default function CustomerManagePage() {
  const [showRescheduledAlert, setShowRescheduledAlert] = useState(true);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);

  return (
    <main className="mx-auto max-w-xl px-5 pt-8 pb-20 sm:px-6">
      {/* Dev / Design Lab Toggle for States */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--dl-surface-subdued)] p-3 text-xs">
        <span className="font-medium text-[var(--dl-text-secondary)]">
          Alternar estado do agendamento:
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setShowRescheduledAlert(!showRescheduledAlert);
              setIsCancelled(false);
            }}
            className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
              showRescheduledAlert && !isCancelled
                ? "bg-[var(--dl-accent)] text-white"
                : "bg-white text-[var(--dl-text-primary)] border border-[var(--dl-border)]"
            }`}
          >
            Aviso de Alteração {showRescheduledAlert && !isCancelled ? "✓" : ""}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsCancelled(!isCancelled);
            }}
            className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
              isCancelled
                ? "bg-[var(--dl-status-cancelled-dot)] text-white"
                : "bg-white text-[var(--dl-text-primary)] border border-[var(--dl-border)]"
            }`}
          >
            Estado Cancelado {isCancelled ? "✓" : ""}
          </button>
        </div>
      </div>

      {/* Brand Header */}
      <header className="border-b border-[var(--dl-border)] pb-6">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-[var(--dl-text-tertiary)] uppercase">
            Edmar Barberia
          </span>
          <StatusIndicator status={isCancelled ? "CANCELLED" : "CONFIRMED"} />
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--dl-text-primary)] sm:text-3xl">
          {isCancelled ? "Agendamento cancelado" : "Seu horário está confirmado"}
        </h1>
        <p className="mt-1 text-xs text-[var(--dl-text-secondary)]">
          Gerenciamento direto do cliente · Sem necessidade de login
        </p>
      </header>

      {/* Admin Reschedule Notice State (when rescheduled by Edmar) */}
      {!isCancelled && showRescheduledAlert && (
        <section
          aria-label="Aviso de alteração de horário"
          className="mt-6 rounded-xl border border-[var(--dl-accent-border)] bg-[var(--dl-accent-soft)] p-4 text-xs"
        >
          <div className="flex items-center gap-2 font-semibold text-[var(--dl-accent-text)]">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--dl-accent)]" />
            <span>Seu horário foi alterado pela Edmar Barberia</span>
          </div>
          <div className="mt-2.5 flex items-center gap-4 text-xs">
            <div>
              <span className="block text-[10px] text-[var(--dl-text-tertiary)] uppercase font-semibold">
                Antes
              </span>
              <span className="line-through text-[var(--dl-text-secondary)] font-medium">
                03 set · 16:30
              </span>
            </div>
            <span className="text-base text-[var(--dl-accent)]">→</span>
            <div>
              <span className="block text-[10px] text-[var(--dl-accent-text)] uppercase font-semibold">
                Novo horário
              </span>
              <span className="font-bold text-[var(--dl-text-primary)]">
                04 set · 08:00
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Main Appointment Card */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-6 shadow-[var(--dl-shadow-card)]">
        <div className="border-b border-[var(--dl-border-subtle)] pb-5">
          <span className="text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
            Data e Horário
          </span>
          <p className="mt-1 text-2xl font-bold text-[var(--dl-text-primary)]">
            {showRescheduledAlert && !isCancelled
              ? "Sexta-feira, 04 de setembro"
              : "Quinta-feira, 03 de setembro"}
          </p>
          <p className="text-xl font-semibold text-[var(--dl-accent)]">
            {showRescheduledAlert && !isCancelled ? "às 08:00" : "às 16:30"}
          </p>
        </div>

        <div className="py-5 space-y-3.5 text-sm">
          <div>
            <span className="text-xs text-[var(--dl-text-tertiary)] block">
              Serviço
            </span>
            <span className="font-semibold text-base text-[var(--dl-text-primary)]">
              Corte Degradê
            </span>
            <span className="text-xs text-[var(--dl-text-secondary)] ml-2">
              25 min · R$ 30,00
            </span>
          </div>

          <div>
            <span className="text-xs text-[var(--dl-text-tertiary)] block">
              Localização
            </span>
            <span className="font-medium text-[var(--dl-text-primary)]">
              Edmar Barberia · CLN 307 Bloco B, Asa Norte · Brasília
            </span>
          </div>

          <div>
            <span className="text-xs text-[var(--dl-text-tertiary)] block">
              Contato do barbeiro
            </span>
            <a
              href="https://wa.me/5561994402561"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--dl-accent)] hover:underline mt-0.5"
            >
              <span>(61) 99440-2561 no WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Actions - Primary vs Subtle Destructive */}
        {!isCancelled && (
          <div className="mt-4 pt-5 border-t border-[var(--dl-border-subtle)] space-y-3">
            <Link
              href="/design-lab/customer/reschedule"
              className="dl-pressable flex h-12 w-full items-center justify-center rounded-xl bg-[var(--dl-accent)] px-6 text-sm font-semibold text-white shadow-[var(--dl-shadow-subtle)] transition-all hover:bg-[var(--dl-accent-hover)]"
            >
              Remarcar horário
            </Link>

            {!showCancelDialog ? (
              <button
                type="button"
                onClick={() => setShowCancelDialog(true)}
                className="flex h-11 w-full items-center justify-center rounded-xl text-xs font-semibold text-[var(--dl-status-cancelled-text)] transition-all hover:bg-[var(--dl-status-cancelled-bg)]/60"
              >
                Cancelar este agendamento
              </button>
            ) : (
              <div className="rounded-xl border border-[var(--dl-status-cancelled-dot)]/20 bg-[var(--dl-status-cancelled-bg)] p-4 text-left">
                <p className="text-xs font-bold text-[var(--dl-status-cancelled-text)]">
                  Tem certeza que deseja cancelar?
                </p>
                <p className="mt-1 text-xs text-[var(--dl-text-secondary)]">
                  O horário será liberado imediatamente para outros clientes.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCancelDialog(false)}
                    className="flex-1 rounded-lg border border-[var(--dl-border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--dl-text-primary)]"
                  >
                    Manter horário
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCancelled(true);
                      setShowCancelDialog(false);
                    }}
                    className="flex-1 rounded-lg bg-[var(--dl-status-cancelled-dot)] px-3 py-2 text-xs font-semibold text-white"
                  >
                    Sim, cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {isCancelled && (
          <div className="mt-4 pt-4 border-t border-[var(--dl-border-subtle)] text-center">
            <p className="text-xs text-[var(--dl-text-secondary)]">
              Este agendamento foi cancelado. Deseja escolher um novo horário?
            </p>
            <Link
              href="/design-lab/customer/service"
              className="mt-3 inline-flex h-11 items-center justify-center rounded-xl bg-[var(--dl-accent)] px-6 text-xs font-semibold text-white"
            >
              Fazer novo agendamento
            </Link>
          </div>
        )}
      </section>

      {/* Navigation Footer */}
      <footer className="mt-8 text-center">
        <Link
          href="/design-lab/customer/service"
          className="text-xs font-medium text-[var(--dl-text-tertiary)] hover:text-[var(--dl-text-primary)] transition-colors"
        >
          ← Voltar para agendamento
        </Link>
      </footer>
    </main>
  );
}
