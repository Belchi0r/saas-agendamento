"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { V2_SERVICES } from "@/components/design-lab-v2/v2-data";
import { V2EditorialProgress } from "@/components/design-lab-v2/v2-shared";

export default function V2CustomerReviewPage() {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);

  const selectedService = V2_SERVICES[0]!;

  function handleConfirm() {
    setIsConfirming(true);
    setTimeout(() => {
      router.push("/design-lab-v2/customer/success");
    }, 800);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
      <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
        {/* Left Column: Context & Progress */}
        <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
          <div className="flex items-center gap-2 text-xs text-[var(--v2-text-muted)] mb-2">
            <Link href="/design-lab-v2/customer/details" className="hover:text-[var(--v2-text-display)]">
              ← Alterar dados de contato
            </Link>
          </div>

          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
            Edmar Barberia
          </span>

          <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--v2-text-display)] leading-[1.08]">
            Confira seu horário.
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-[var(--v2-text-muted)] font-normal leading-relaxed">
            Revise as informações antes de confirmar. O pagamento é realizado diretamente no estabelecimento.
          </p>

          <div className="mt-6">
            <V2EditorialProgress currentStep="REVIEW" />
          </div>
        </section>

        {/* Right Column: Review Details Card */}
        <section className="lg:col-span-7">
          <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(18,18,16,0.04)] space-y-6 divide-y divide-[var(--v2-border)]">
            {/* 1. Serviço */}
            <div className="pt-0 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
                  Serviço
                </span>
                <p className="text-base sm:text-lg font-bold text-[var(--v2-text-display)] mt-0.5">
                  {selectedService.name}
                </p>
                <p className="text-xs text-[var(--v2-text-muted)] font-tabular mt-0.5">
                  Duração: {selectedService.durationMinutes} minutos
                </p>
              </div>

              <Link
                href="/design-lab-v2/customer/service"
                className="text-xs font-semibold text-[var(--v2-accent)] hover:underline shrink-0 pt-1"
              >
                Alterar
              </Link>
            </div>

            {/* 2. Data e Horário */}
            <div className="pt-5 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
                  Data e Horário
                </span>
                <p className="text-base sm:text-lg font-bold text-[var(--v2-text-display)] font-tabular mt-0.5">
                  Sexta-feira, 04 de setembro às 14:00
                </p>
                <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
                  Edmar Barberia · CLN 307 Bloco B, Asa Norte · Brasília
                </p>
              </div>

              <Link
                href="/design-lab-v2/customer/dates"
                className="text-xs font-semibold text-[var(--v2-accent)] hover:underline shrink-0 pt-1"
              >
                Alterar
              </Link>
            </div>

            {/* 3. Seus Dados */}
            <div className="pt-5 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
                  Seus Dados
                </span>
                <p className="text-base font-bold text-[var(--v2-text-display)] mt-0.5">
                  Rafael Medeiros
                </p>
                <p className="text-xs text-[var(--v2-text-muted)] font-tabular mt-0.5">
                  WhatsApp: (61) 99123-4567
                </p>
              </div>

              <Link
                href="/design-lab-v2/customer/details"
                className="text-xs font-semibold text-[var(--v2-accent)] hover:underline shrink-0 pt-1"
              >
                Alterar
              </Link>
            </div>

            {/* 4. Valor e Pagamento */}
            <div className="pt-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
                  Total a Pagar
                </span>
                <span className="text-2xl font-extrabold font-tabular text-[var(--v2-text-display)]">
                  R$ {selectedService.price},00
                </span>
                <span className="block text-[11px] text-[var(--v2-text-muted)]">
                  Pagamento no local (Pix, Dinheiro ou Cartão)
                </span>
              </div>
            </div>

            {/* Desktop Confirmation Row */}
            <div className="hidden lg:flex items-center justify-between pt-6">
              <span className="text-xs text-[var(--v2-text-muted)]">
                Ao confirmar, seu horário é reservado imediatamente.
              </span>
              <button
                type="button"
                disabled={isConfirming}
                onClick={handleConfirm}
                className="v2-pressable inline-flex h-12 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-8 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
              >
                {isConfirming ? "Confirmando agendamento…" : "Confirmar agendamento →"}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Fixed Bottom CTA Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--v2-border)] bg-[var(--v2-surface)]/95 p-4 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[var(--v2-text-tertiary)] uppercase tracking-wider block">
              Total presencial
            </span>
            <p className="text-sm font-semibold text-[var(--v2-text-display)] truncate font-tabular">
              R$ {selectedService.price},00
            </p>
          </div>

          <button
            type="button"
            disabled={isConfirming}
            onClick={handleConfirm}
            className="v2-pressable shrink-0 flex h-12 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
          >
            {isConfirming ? "Confirmando…" : "Confirmar agendamento →"}
          </button>
        </div>
      </div>
    </main>
  );
}
