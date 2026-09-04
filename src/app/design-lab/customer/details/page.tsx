"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CustomerHeader } from "@/components/design-lab/CustomerHeader";

export default function CustomerDetailsPage() {
  const [name, setName] = useState("João da Silva");
  const [whatsapp, setWhatsapp] = useState("(61) 99123-4567");

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 11);
    if (raw.length <= 2) {
      setWhatsapp(raw.length > 0 ? `(${raw}` : "");
    } else if (raw.length <= 7) {
      setWhatsapp(`(${raw.slice(0, 2)}) ${raw.slice(2)}`);
    } else {
      setWhatsapp(`(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7)}`);
    }
  }

  const isValid = name.trim().length >= 3 && whatsapp.length >= 14;

  return (
    <main className="mx-auto max-w-xl px-5 pb-20 sm:px-6">
      <CustomerHeader
        currentStep={4}
        totalSteps={5}
        stepName="Seus dados"
        backHref="/design-lab/customer/times"
      />

      {/* Hero Title */}
      <section className="mt-2 mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--dl-text-primary)] sm:text-4xl">
          Só faltam seus dados
        </h1>
        <p className="mt-1.5 text-sm text-[var(--dl-text-secondary)]">
          Corte Degradê · Sexta, 04/09 às 14:00
        </p>
      </section>

      {/* Clean Form Card */}
      <section className="rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-6 shadow-[var(--dl-shadow-card)]">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="space-y-5"
        >
          {/* Nome */}
          <div>
            <label
              htmlFor="customer-name"
              className="block text-xs font-semibold tracking-wider text-[var(--dl-text-secondary)] uppercase"
            >
              Seu nome completo
            </label>
            <input
              id="customer-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como você prefere ser chamado?"
              className="mt-2 block w-full rounded-xl border border-[var(--dl-border)] bg-[var(--dl-canvas)] px-4 py-3 text-base text-[var(--dl-text-primary)] transition-all placeholder:text-[var(--dl-text-tertiary)] focus:border-[var(--dl-accent)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--dl-accent)]/20"
            />
          </div>

          {/* WhatsApp */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="customer-phone"
                className="block text-xs font-semibold tracking-wider text-[var(--dl-text-secondary)] uppercase"
              >
                WhatsApp com DDD
              </label>
              <span className="text-[11px] text-[var(--dl-text-tertiary)]">
                Para confirmação e lembrete
              </span>
            </div>
            <input
              id="customer-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={whatsapp}
              onChange={handlePhoneChange}
              placeholder="(61) 99999-9999"
              className="mt-2 block w-full rounded-xl border border-[var(--dl-border)] bg-[var(--dl-canvas)] px-4 py-3 text-base text-[var(--dl-text-primary)] transition-all placeholder:text-[var(--dl-text-tertiary)] focus:border-[var(--dl-accent)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--dl-accent)]/20 font-mono tracking-tight"
            />
            {/* Required Short Copy */}
            <p className="mt-2.5 text-xs text-[var(--dl-text-secondary)] leading-relaxed">
              Usaremos seu WhatsApp apenas para informações sobre seu agendamento.
            </p>
          </div>

          {/* CTA */}
          <div className="pt-4">
            <Link
              href={`/design-lab/customer/review?name=${encodeURIComponent(
                name
              )}&phone=${encodeURIComponent(whatsapp)}`}
              className={`dl-pressable flex h-13 w-full items-center justify-center rounded-xl text-base font-semibold text-white shadow-[var(--dl-shadow-subtle)] transition-all ${
                isValid
                  ? "bg-[var(--dl-accent)] hover:bg-[var(--dl-accent-hover)]"
                  : "bg-[var(--dl-text-tertiary)] opacity-60 cursor-not-allowed pointer-events-none"
              }`}
            >
              Revisar agendamento
            </Link>
          </div>
        </form>
      </section>

      {/* Safety info */}
      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[var(--dl-text-tertiary)]">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--dl-accent)]" />
        <span>Não pedimos senhas e não enviamos spam.</span>
      </div>
    </main>
  );
}
