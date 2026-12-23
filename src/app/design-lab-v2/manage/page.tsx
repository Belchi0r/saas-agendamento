"use client";

import React, { useState } from "react";
import Link from "next/link";

type ManageScenario = "CONFIRMED" | "ALTERADO_BARBEARIA" | "CANCELADO" | "REMARCADO_CLIENTE";

export default function V2CustomerManagePage() {
  const [scenario, setScenario] = useState<ManageScenario>("CONFIRMED");

  const isConfirmed = scenario === "CONFIRMED";
  const isAlteredByBarber = scenario === "ALTERADO_BARBEARIA";
  const isCancelled = scenario === "CANCELADO";
  const isRescheduledByCustomer = scenario === "REMARCADO_CLIENTE";

  return (
    <main className="mx-auto max-w-lg px-5 pt-8 pb-28 sm:pt-14 sm:pb-32 text-center">
      {/* Discreet Scenario Switcher (Lab tool at top, non-intrusive) */}
      <div className="mb-8 inline-flex items-center gap-1 rounded-full border border-[var(--v2-border)] bg-[var(--v2-surface)] p-1 text-[11px] shadow-sm">
        <span className="text-[10px] uppercase font-bold text-[var(--v2-text-tertiary)] px-2">Cenário:</span>
        <button
          type="button"
          onClick={() => setScenario("CONFIRMED")}
          className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
            isConfirmed ? "bg-[var(--v2-accent)] text-white font-semibold" : "text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
          }`}
        >
          Confirmado
        </button>
        <button
          type="button"
          onClick={() => setScenario("ALTERADO_BARBEARIA")}
          className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
            isAlteredByBarber ? "bg-[var(--v2-accent)] text-white font-semibold" : "text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
          }`}
        >
          Alterado
        </button>
        <button
          type="button"
          onClick={() => setScenario("REMARCADO_CLIENTE")}
          className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
            isRescheduledByCustomer ? "bg-[var(--v2-accent)] text-white font-semibold" : "text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
          }`}
        >
          Remarcado
        </button>
        <button
          type="button"
          onClick={() => setScenario("CANCELADO")}
          className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
            isCancelled ? "bg-[#8A2626] text-white font-semibold" : "text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)]"
          }`}
        >
          Cancelado
        </button>
      </div>

      {/* Brand Kicker */}
      <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.28em] text-[var(--v2-text-tertiary)] uppercase block">
        Edmar Barberia
      </span>

      <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--v2-text-display)]">
        {isCancelled ? "Agendamento cancelado." : "Seu horário está confirmado."}
      </h1>

      <p className="mt-1 text-sm text-[var(--v2-text-muted)] font-normal">
        {isCancelled
          ? "O horário foi liberado na barbearia."
          : "Apresente-se no endereço no horário marcado com pontualidade."}
      </p>

      {/* Notice: ALTERADO PELO ESTABELECIMENTO */}
      {isAlteredByBarber && (
        <section
          aria-label="Aviso de alteração de horário pela barbearia"
          className="mt-6 rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-5 text-center shadow-[0_4px_20px_-4px_rgba(18,18,16,0.04)]"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--v2-accent)] block">
            Seu horário mudou
          </span>

          <div className="mt-3 flex items-center justify-center gap-6 text-sm font-tabular">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[var(--v2-text-tertiary)] font-semibold">
                Antes
              </span>
              <span className="line-through text-[var(--v2-text-muted)] font-medium">
                03 set · 16:30
              </span>
            </div>
            <span className="text-lg text-[var(--v2-accent)] font-light">→</span>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[var(--v2-accent)] font-semibold">
                Agora
              </span>
              <span className="font-bold text-[var(--v2-text-display)] text-base">
                04 set · 08:00
              </span>
            </div>
          </div>

          <p className="mt-3 text-xs text-[var(--v2-text-muted)]">
            Alterado pela Edmar Barberia · Qualquer dúvida, fale no WhatsApp.
          </p>
        </section>
      )}

      {/* Notice: REMARCADO PELO CLIENTE */}
      {isRescheduledByCustomer && (
        <section
          aria-label="Aviso de remarcação confirmada"
          className="mt-6 rounded-2xl border border-[var(--v2-accent)]/30 bg-[var(--v2-accent-tint)] p-4 text-center"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--v2-accent)] block">
            Agendamento remarcado por você
          </span>
          <p className="mt-1 text-xs text-[var(--v2-accent)] font-tabular">
            03 set · 16:30 → 04 set · 08:00
          </p>
        </section>
      )}

      {/* The Monumental Date & Time Editorial Block (P0: Com Dia da Semana) */}
      {!isCancelled && (
        <section aria-label="Horário marcado" className="mt-10 sm:mt-14">
          {/* Weekday Kicker */}
          <span className="text-xs font-bold tracking-[0.24em] text-[var(--v2-accent)] uppercase block mb-1">
            {isAlteredByBarber || isRescheduledByCustomer ? "Sexta-feira" : "Quinta-feira"}
          </span>

          {/* Monument Day & Month */}
          <div className="leading-none">
            <span className="font-extrabold text-7xl sm:text-8xl lg:text-9xl tracking-tighter text-[var(--v2-text-display)] font-tabular block">
              {isAlteredByBarber || isRescheduledByCustomer ? "04" : "03"}
            </span>
            <span className="mt-3 block text-xs sm:text-sm font-bold tracking-[0.3em] text-[var(--v2-text-tertiary)] uppercase">
              Setembro
            </span>
          </div>

          {/* Time Hero */}
          <div className="mt-6">
            <span className="text-3xl sm:text-4xl font-extrabold font-tabular tracking-tight text-[var(--v2-accent)]">
              {isAlteredByBarber || isRescheduledByCustomer ? "08:00" : "16:30"}
            </span>
          </div>

          {/* Service & Venue Details */}
          <div className="mt-10 space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-[var(--v2-text-display)] tracking-tight">
              Corte Degradê
            </h2>
            <p className="text-sm font-medium text-[var(--v2-text-muted)] font-tabular">
              25 min · R$ 30,00
            </p>
            <p className="pt-2 text-xs text-[var(--v2-text-tertiary)]">
              Edmar Barberia · CLN 307 Bloco B, Asa Norte · Brasília
            </p>
          </div>

          {/* Hairline divider */}
          <div className="mt-12 border-t border-[var(--v2-border)]" />

          {/* Primary & Secondary Actions */}
          <div className="mt-8 space-y-3 max-w-xs mx-auto">
            <Link
              href="/design-lab-v2/customer/reschedule"
              className="v2-pressable flex h-13 w-full items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
            >
              Remarcar horário
            </Link>

            <button
              type="button"
              onClick={() => setScenario("CANCELADO")}
              className="v2-pressable flex h-10 w-full items-center justify-center rounded-xl text-xs font-medium text-[var(--v2-text-muted)] hover:text-[#8A2626] transition-colors"
            >
              Cancelar agendamento
            </button>
          </div>
        </section>
      )}

      {/* Cancelled State */}
      {isCancelled && (
        <div className="mt-12 text-center max-w-xs mx-auto">
          <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-6 text-sm text-[var(--v2-text-muted)] space-y-2">
            <p className="font-semibold text-[var(--v2-text-display)]">Atendimento cancelado</p>
            <p>Se você precisar de um novo horário, pode escolher qualquer data aberta na agenda.</p>
          </div>

          <Link
            href="/design-lab-v2/customer/service"
            className="v2-pressable mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white"
          >
            Fazer novo agendamento
          </Link>
        </div>
      )}
    </main>
  );
}
