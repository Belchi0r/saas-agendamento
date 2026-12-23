"use client";

import React from "react";
import Link from "next/link";
import { CustomerHeader } from "@/components/design-lab/CustomerHeader";
import { MOCK_SERVICES } from "@/components/design-lab/mock-data";

export default function CustomerServicePage() {
  return (
    <main className="mx-auto max-w-xl px-5 pb-16 sm:px-6">
      <CustomerHeader currentStep={1} totalSteps={5} stepName="Serviço" />

      {/* Main Hero Header */}
      <section className="mt-2 mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--dl-text-primary)] sm:text-4xl">
          Agende seu horário
        </h1>
        <p className="mt-2 text-base text-[var(--dl-text-secondary)] font-normal leading-relaxed">
          Escolha um serviço e encontre o melhor horário para você.
        </p>
      </section>

      {/* Services List - Entire row clickable, subtle dividers, no heavy card soup */}
      <section aria-label="Lista de serviços" className="space-y-3">
        {MOCK_SERVICES.map((service) => (
          <Link
            key={service.id}
            href={`/design-lab/customer/dates?serviceId=${service.id}`}
            className="dl-pressable group block rounded-xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-5 transition-all hover:border-[var(--dl-border-strong)] hover:shadow-[var(--dl-shadow-card)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-[var(--dl-text-primary)] group-hover:text-[var(--dl-accent)] transition-colors">
                    {service.name}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[var(--dl-text-secondary)] line-clamp-2 leading-normal">
                  {service.description}
                </p>
                <div className="mt-3.5 flex items-center gap-2.5 text-xs font-medium text-[var(--dl-text-secondary)]">
                  <span>{service.durationMinutes} min</span>
                  <span className="text-[var(--dl-border-strong)]">·</span>
                  <span className="font-semibold text-[var(--dl-text-primary)]">
                    R$ {service.price.toFixed(2).replace(".", ",")}
                  </span>
                </div>
              </div>

              {/* Action indicator */}
              <div className="flex items-center self-center shrink-0">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dl-accent)] transition-transform group-hover:translate-x-0.5">
                  <span>Escolher</span>
                  <span aria-hidden="true" className="text-sm leading-none">›</span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </section>

      {/* Trust & Location footer note */}
      <footer className="mt-12 border-t border-[var(--dl-border-subtle)] pt-6 text-center text-xs text-[var(--dl-text-tertiary)]">
        <p>Edmar Barberia · Asa Norte, Brasília</p>
        <p className="mt-1">Atendimento com hora marcada e pontualidade.</p>
      </footer>
    </main>
  );
}
