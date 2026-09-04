"use client";

import React from "react";
import Link from "next/link";
import { V2_SERVICES } from "@/components/design-lab-v2/v2-data";

export default function V2CustomerSuccessPage() {
  const service = V2_SERVICES[0]!;

  return (
    <main className="mx-auto max-w-lg px-6 pt-12 pb-24 sm:pt-20 sm:pb-32 text-center">
      {/* Brand Kicker */}
      <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.28em] text-[var(--v2-text-tertiary)] uppercase block">
        Edmar Barberia
      </span>

      {/* Hero Affirmation */}
      <div className="mt-3 inline-flex items-center justify-center h-12 w-12 rounded-full bg-[var(--v2-accent-tint)] text-[var(--v2-accent)] mb-2">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--v2-text-display)]">
        Horário confirmado.
      </h1>
      <p className="mt-2 text-sm text-[var(--v2-text-muted)] font-normal">
        Seu atendimento foi agendado com sucesso. Guarde o link para gerenciar.
      </p>

      {/* Monumental Date Display with Weekday */}
      <section aria-label="Data e horário agendado" className="mt-10 sm:mt-12">
        <span className="text-xs font-bold tracking-[0.24em] text-[var(--v2-accent)] uppercase block mb-1">
          Sexta-feira
        </span>

        <div className="leading-none">
          <span className="font-extrabold text-7xl sm:text-8xl tracking-tighter text-[var(--v2-text-display)] font-tabular block">
            04
          </span>
          <span className="mt-3 block text-xs sm:text-sm font-bold tracking-[0.3em] text-[var(--v2-text-tertiary)] uppercase">
            Setembro
          </span>
        </div>

        {/* Time */}
        <div className="mt-6">
          <span className="text-3xl sm:text-4xl font-extrabold font-tabular tracking-tight text-[var(--v2-accent)]">
            14:00
          </span>
        </div>

        {/* Service metadata */}
        <div className="mt-10 space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--v2-text-display)] tracking-tight">
            {service.name}
          </h2>
          <p className="text-sm font-medium text-[var(--v2-text-muted)] font-tabular">
            {service.durationMinutes} min · R$ {service.price},00
          </p>
          <p className="pt-2 text-xs text-[var(--v2-text-tertiary)]">
            Edmar Barberia · CLN 307 Bloco B, Asa Norte · Brasília
          </p>
        </div>

        {/* Hairline Divider */}
        <div className="mt-12 border-t border-[var(--v2-border)]" />

        {/* Primary & Secondary CTAs */}
        <div className="mt-8 space-y-3 max-w-xs mx-auto">
          <Link
            href="/design-lab-v2/manage"
            className="v2-pressable flex h-13 w-full items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
          >
            Gerenciar agendamento →
          </Link>

          <Link
            href="/design-lab-v2/customer/service"
            className="v2-pressable flex h-10 w-full items-center justify-center rounded-xl text-xs font-medium text-[var(--v2-text-muted)] hover:text-[var(--v2-text-display)] transition-colors"
          >
            Voltar ao início
          </Link>
        </div>
      </section>
    </main>
  );
}
