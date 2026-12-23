"use client";

import React, { useState } from "react";
import Link from "next/link";
import { V2_SERVICES } from "@/components/design-lab-v2/v2-data";
import { V2EditorialProgress } from "@/components/design-lab-v2/v2-shared";

export default function V2CustomerServicePage() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>("degrade");
  const selectedService = V2_SERVICES.find((s) => s.id === selectedServiceId) ?? V2_SERVICES[0]!;

  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
      <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
        {/* Left Column: Brand & Spatial Anchor */}
        <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
            Edmar Barberia
          </span>

          <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--v2-text-display)] leading-[1.08]">
            Agende seu horário.
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-[var(--v2-text-muted)] font-normal leading-relaxed">
            Escolha o atendimento desejado. Atendimento com horário marcado e pontualidade rigorosa.
          </p>

          {/* Stepper Editorial */}
          <div className="mt-6">
            <V2EditorialProgress currentStep="SERVICE" />
          </div>

          <div className="hidden lg:block mt-12 pt-8 border-t border-[var(--v2-border)] text-xs text-[var(--v2-text-muted)] space-y-1.5 leading-relaxed">
            <p className="font-semibold text-[var(--v2-text-display)]">Brasília · Asa Norte</p>
            <p>CLN 307 Bloco B · Estacionamento em frente</p>
            <p className="text-[11px] text-[var(--v2-text-tertiary)] pt-1">
              Segunda a Sábado · 09:00 às 19:00
            </p>
          </div>
        </section>

        {/* Right Column: Service Decision Surface */}
        <section className="lg:col-span-7 space-y-3" aria-label="Escolha de serviço">
          {V2_SERVICES.map((service) => {
            const isSelected = selectedServiceId === service.id;

            return (
              <div
                key={service.id}
                onClick={() => setSelectedServiceId(service.id)}
                className={`v2-pressable relative cursor-pointer rounded-2xl border p-4 sm:p-6 transition-all duration-150 ${
                  isSelected
                    ? "border-[var(--v2-accent)] bg-[var(--v2-surface)] shadow-[0_4px_24px_-4px_rgba(18,18,16,0.06),0_1px_3px_rgba(18,18,16,0.04)]"
                    : "border-[var(--v2-border)] bg-[var(--v2-surface)]/70 hover:bg-[var(--v2-surface)] hover:border-[var(--v2-border-hover)]"
                }`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
              >
                {/* Header row: Name + Price (Fluid layout preventing 360px wrap bugs) */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 transition-colors ${
                          isSelected
                            ? "bg-[var(--v2-accent)]"
                            : "bg-transparent border border-[var(--v2-text-tertiary)]"
                        }`}
                      />
                      <h2
                        className={`text-base sm:text-xl font-semibold tracking-tight truncate ${
                          isSelected ? "text-[var(--v2-accent)]" : "text-[var(--v2-text-display)]"
                        }`}
                      >
                        {service.name}
                      </h2>
                    </div>

                    <div className="mt-1 ml-4 flex items-center gap-2 text-xs text-[var(--v2-text-muted)] font-tabular">
                      <span>{service.durationMinutes} minutos</span>
                      {service.popular && (
                        <>
                          <span className="text-[var(--v2-border)]">·</span>
                          <span className="text-[var(--v2-accent)] font-semibold">Mais escolhido</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-lg sm:text-xl font-bold font-tabular text-[var(--v2-text-display)]">
                      R$ {service.price}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="mt-2.5 ml-4 text-xs sm:text-sm text-[var(--v2-text-muted)] leading-relaxed">
                  {service.description}
                </p>

                {/* Clear Affordance Footer */}
                <div className="mt-3 ml-4 pt-2.5 border-t border-[var(--v2-border)]/60 flex items-center justify-between text-xs">
                  {isSelected ? (
                    <span className="font-semibold text-[var(--v2-accent)] flex items-center gap-1">
                      <span>Serviço selecionado</span>
                      <span aria-hidden="true">✓</span>
                    </span>
                  ) : (
                    <span className="text-[var(--v2-text-tertiary)] hover:text-[var(--v2-text-display)]">
                      Toque no cartão para escolher
                    </span>
                  )}

                  <span
                    className={`font-semibold transition-colors ${
                      isSelected ? "text-[var(--v2-accent)]" : "text-[var(--v2-text-muted)]"
                    }`}
                  >
                    {isSelected ? "Pronto para avançar" : "Selecionar →"}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Desktop Continuation Row */}
          <div className="hidden lg:flex items-center justify-between pt-6 border-t border-[var(--v2-border)]">
            <div className="text-xs text-[var(--v2-text-muted)]">
              Selecionado: <span className="font-semibold text-[var(--v2-text-display)]">{selectedService.name}</span> (R$ {selectedService.price})
            </div>
            <Link
              href="/design-lab-v2/customer/dates"
              className="v2-pressable inline-flex h-11 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-7 text-xs font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
            >
              Continuar para data →
            </Link>
          </div>
        </section>
      </div>

      {/* Mobile Fixed Bottom CTA Bar (Thumb Ergonomics) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--v2-border)] bg-[var(--v2-surface)]/95 p-4 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[var(--v2-text-tertiary)] uppercase tracking-wider block">
              Serviço
            </span>
            <p className="text-sm font-semibold text-[var(--v2-text-display)] truncate">
              {selectedService.name} · <span className="font-tabular">R$ {selectedService.price}</span>
            </p>
          </div>

          <Link
            href="/design-lab-v2/customer/dates"
            className="v2-pressable shrink-0 flex h-12 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
          >
            Continuar →
          </Link>
        </div>
      </div>
    </main>
  );
}
