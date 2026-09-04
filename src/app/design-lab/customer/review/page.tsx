"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CustomerHeader } from "@/components/design-lab/CustomerHeader";

export default function CustomerReviewPage() {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);

  function handleConfirm() {
    setIsConfirming(true);
    // Simulate instantaneous verified transition
    setTimeout(() => {
      router.push("/design-lab/customer/success");
    }, 450);
  }

  return (
    <main className="mx-auto max-w-xl px-5 pb-20 sm:px-6">
      <CustomerHeader
        currentStep={5}
        totalSteps={5}
        stepName="Revisão"
        backHref="/design-lab/customer/details"
      />

      {/* Hero Title */}
      <section className="mt-2 mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--dl-text-primary)] sm:text-4xl">
          Confira seu horário
        </h1>
        <p className="mt-1.5 text-sm text-[var(--dl-text-secondary)]">
          Tudo pronto. Revise as informações abaixo antes de confirmar.
        </p>
      </section>

      {/* Review Card with Clean Hierarchy & "Alterar" actions */}
      <section className="overflow-hidden rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] shadow-[var(--dl-shadow-card)]">
        {/* Header summary banner */}
        <div className="border-b border-[var(--dl-border-subtle)] bg-[var(--dl-surface-subdued)]/60 px-6 py-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
              Resumo do Atendimento
            </span>
            <span className="text-xs font-medium text-[var(--dl-accent)]">
              Edmar Barberia
            </span>
          </div>
        </div>

        <div className="divide-y divide-[var(--dl-border-subtle)] px-6">
          {/* Serviço */}
          <div className="flex items-start justify-between py-4">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
                Serviço
              </span>
              <p className="mt-0.5 text-base font-semibold text-[var(--dl-text-primary)]">
                Corte Degradê
              </p>
              <p className="text-xs text-[var(--dl-text-secondary)]">
                25 minutos de duração
              </p>
            </div>
            <Link
              href="/design-lab/customer/service"
              className="text-xs font-medium text-[var(--dl-accent)] hover:underline"
            >
              Alterar
            </Link>
          </div>

          {/* Data & Horário */}
          <div className="flex items-start justify-between py-4">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
                Data e Horário
              </span>
              <p className="mt-0.5 text-base font-semibold text-[var(--dl-text-primary)]">
                Sexta-feira, 4 de setembro
              </p>
              <p className="text-sm font-semibold text-[var(--dl-accent)]">
                14:00 às 14:25
              </p>
            </div>
            <Link
              href="/design-lab/customer/dates"
              className="text-xs font-medium text-[var(--dl-accent)] hover:underline"
            >
              Alterar
            </Link>
          </div>

          {/* Valor */}
          <div className="flex items-center justify-between py-4">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
                Valor total
              </span>
              <p className="text-lg font-bold text-[var(--dl-text-primary)]">
                R$ 30,00
              </p>
            </div>
            <span className="text-xs text-[var(--dl-text-tertiary)]">
              Pagamento no local
            </span>
          </div>

          {/* Cliente */}
          <div className="flex items-start justify-between py-4">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
                Seus dados
              </span>
              <p className="mt-0.5 text-sm font-semibold text-[var(--dl-text-primary)]">
                João da Silva
              </p>
              <p className="text-xs text-[var(--dl-text-secondary)] font-mono">
                (61) 99123-4567
              </p>
            </div>
            <Link
              href="/design-lab/customer/details"
              className="text-xs font-medium text-[var(--dl-accent)] hover:underline"
            >
              Alterar
            </Link>
          </div>
        </div>

        {/* CTA Footer */}
        <div className="border-t border-[var(--dl-border)] bg-[var(--dl-surface)] p-6">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isConfirming}
            className="dl-pressable flex h-13 w-full items-center justify-center rounded-xl bg-[var(--dl-accent)] px-6 text-base font-semibold text-white shadow-[var(--dl-shadow-subtle)] transition-all hover:bg-[var(--dl-accent-hover)]"
          >
            {isConfirming ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Garantindo seu horário…</span>
              </span>
            ) : (
              "Confirmar agendamento"
            )}
          </button>
          <p className="mt-3 text-center text-xs text-[var(--dl-text-tertiary)]">
            Ao confirmar, seu horário fica reservado instantaneamente na barbearia.
          </p>
        </div>
      </section>
    </main>
  );
}
