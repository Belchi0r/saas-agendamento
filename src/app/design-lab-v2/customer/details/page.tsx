"use client";

import React, { useState } from "react";
import Link from "next/link";
import { V2_SERVICES } from "@/components/design-lab-v2/v2-data";
import { V2EditorialProgress } from "@/components/design-lab-v2/v2-shared";

export default function V2CustomerDetailsPage() {
  const [name, setName] = useState("Rafael Medeiros");
  const [phone, setPhone] = useState("(61) 99123-4567");

  const selectedService = V2_SERVICES[0]!;

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "");
    if (raw.length <= 11) {
      // Máscara brasileira (XX) XXXXX-XXXX
      let formatted = raw;
      if (raw.length > 2) {
        formatted = `(${raw.slice(0, 2)}) ${raw.slice(2)}`;
      }
      if (raw.length > 7) {
        formatted = `(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7, 11)}`;
      }
      setPhone(formatted);
    }
  }

  const isFormValid = name.trim().length >= 2 && phone.replace(/\D/g, "").length >= 10;

  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
      <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
        {/* Left Column: Context & Progress */}
        <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
          <div className="flex items-center gap-2 text-xs text-[var(--v2-text-muted)] mb-2">
            <Link href="/design-lab-v2/customer/times" className="hover:text-[var(--v2-text-display)]">
              ← Alterar horário (14:00)
            </Link>
          </div>

          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
            Edmar Barberia
          </span>

          <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--v2-text-display)] leading-[1.08]">
            Seus dados.
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-[var(--v2-text-muted)] font-normal leading-relaxed">
            Informe como devemos te chamar e o número para confirmação.
          </p>

          <div className="mt-4 rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-3 text-xs space-y-1">
            <p className="font-semibold text-[var(--v2-text-display)]">
              {selectedService.name} · <span className="font-tabular">R$ {selectedService.price}</span>
            </p>
            <p className="text-[var(--v2-text-muted)] font-tabular">
              Sexta-feira, 04/09 às 14:00 (25 min)
            </p>
          </div>

          <div className="mt-6">
            <V2EditorialProgress currentStep="DETAILS" />
          </div>
        </section>

        {/* Right Column: Clean Form Fields */}
        <section className="lg:col-span-7">
          <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(18,18,16,0.04)] space-y-6">
            <div>
              <label htmlFor="customer-name" className="block text-xs font-bold uppercase tracking-wider text-[var(--v2-text-display)]">
                Nome completo
              </label>
              <input
                id="customer-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: João da Silva"
                className="mt-2 h-12 w-full rounded-xl border border-[var(--v2-border)] bg-[var(--v2-canvas)] px-4 text-sm font-medium text-[var(--v2-text-display)] focus:border-[var(--v2-accent)] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="customer-phone" className="block text-xs font-bold uppercase tracking-wider text-[var(--v2-text-display)]">
                WhatsApp com DDD
              </label>
              <input
                id="customer-phone"
                type="tel"
                value={phone}
                onChange={handlePhoneChange}
                placeholder="(61) 99999-9999"
                className="mt-2 h-12 w-full rounded-xl border border-[var(--v2-border)] bg-[var(--v2-canvas)] px-4 text-sm font-medium font-tabular text-[var(--v2-text-display)] focus:border-[var(--v2-accent)] focus:outline-none transition-colors"
              />
              <p className="mt-2 text-xs text-[var(--v2-text-muted)] leading-relaxed">
                Usaremos seu WhatsApp apenas para informações sobre seu agendamento. Sem spam.
              </p>
            </div>

            {/* Desktop Continuation Row */}
            <div className="hidden lg:flex items-center justify-between pt-6 border-t border-[var(--v2-border)]">
              <span className="text-xs text-[var(--v2-text-muted)]">
                Pagamento realizado presencialmente após o atendimento.
              </span>
              <Link
                href={isFormValid ? "/design-lab-v2/customer/review" : "#"}
                className={`v2-pressable inline-flex h-11 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-7 text-xs font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)] ${
                  !isFormValid ? "opacity-40 pointer-events-none" : ""
                }`}
              >
                Revisar agendamento →
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Fixed Bottom CTA Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--v2-border)] bg-[var(--v2-surface)]/95 p-4 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[var(--v2-text-tertiary)] uppercase tracking-wider block">
              Cliente
            </span>
            <p className="text-sm font-semibold text-[var(--v2-text-display)] truncate">
              {name || "Informe seus dados"}
            </p>
          </div>

          <Link
            href={isFormValid ? "/design-lab-v2/customer/review" : "#"}
            className={`v2-pressable shrink-0 flex h-12 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)] ${
              !isFormValid ? "opacity-40 pointer-events-none" : ""
            }`}
          >
            Revisar →
          </Link>
        </div>
      </div>
    </main>
  );
}
