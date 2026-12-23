"use client";

import React, { useState } from "react";
import Link from "next/link";
import { V2_AVAILABLE_DATES, V2_SERVICES } from "@/components/design-lab-v2/v2-data";
import { V2EditorialProgress } from "@/components/design-lab-v2/v2-shared";

export default function V2CustomerDatesPage() {
  const [selectedIso, setSelectedIso] = useState<string>("2026-09-04");
  const [showAllDates, setShowAllDates] = useState<boolean>(false);
  const [isSimulatingLoading, setIsSimulatingLoading] = useState<boolean>(false);

  const currentDates = showAllDates
    ? V2_AVAILABLE_DATES
    : V2_AVAILABLE_DATES.filter((d) => d.isInitialSix);

  const selectedDate = V2_AVAILABLE_DATES.find((d) => d.iso === selectedIso) ?? V2_AVAILABLE_DATES[0]!;
  const selectedService = V2_SERVICES[0]!;

  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
      <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
        {/* Left Column: Context & Progress */}
        <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
          <div className="flex items-center gap-2 text-xs text-[var(--v2-text-muted)] mb-2">
            <Link href="/design-lab-v2/customer/service" className="hover:text-[var(--v2-text-display)]">
              ← Alterar serviço
            </Link>
          </div>

          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
            Edmar Barberia
          </span>

          <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--v2-text-display)] leading-[1.08]">
            Quando você quer vir?
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-[var(--v2-text-muted)] font-normal leading-relaxed">
            Mostramos apenas as datas em que este atendimento ainda cabe na agenda.
          </p>

          <div className="mt-4 rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-3 text-xs">
            <span className="text-[10px] font-semibold text-[var(--v2-text-tertiary)] uppercase tracking-wider block">
              Serviço Escolhido
            </span>
            <p className="font-semibold text-[var(--v2-text-display)] mt-0.5">
              {selectedService.name} · <span className="font-tabular">R$ {selectedService.price}</span> ({selectedService.durationMinutes} min)
            </p>
          </div>

          <div className="mt-6">
            <V2EditorialProgress currentStep="DATE" />
          </div>

          {/* Discreet Simulator Toggle */}
          <div className="mt-8 pt-4 border-t border-[var(--v2-border)] text-xs flex items-center justify-between text-[var(--v2-text-muted)]">
            <span>Simulação de rede:</span>
            <button
              type="button"
              onClick={() => setIsSimulatingLoading(!isSimulatingLoading)}
              className="text-[11px] font-semibold text-[var(--v2-accent)] underline underline-offset-2"
            >
              {isSimulatingLoading ? "Ver dados reais ✕" : "Simular Skeleton UI"}
            </button>
          </div>
        </section>

        {/* Right Column: Dates List */}
        <section className="lg:col-span-7 space-y-3" aria-label="Seleção de data">
          {isSimulatingLoading ? (
            /* Skeleton Loading Mode */
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-4 animate-pulse flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-[var(--v2-surface-subtle)]" />
                    <div className="space-y-2">
                      <div className="h-4 w-28 rounded bg-[var(--v2-surface-subtle)]" />
                      <div className="h-3 w-20 rounded bg-[var(--v2-surface-subtle)]" />
                    </div>
                  </div>
                  <div className="h-6 w-20 rounded bg-[var(--v2-surface-subtle)]" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {currentDates.map((date) => {
                const isSelected = selectedIso === date.iso;

                return (
                  <div
                    key={date.iso}
                    onClick={() => setSelectedIso(date.iso)}
                    className={`v2-pressable relative cursor-pointer rounded-2xl border p-4 sm:p-5 transition-all duration-150 ${
                      isSelected
                        ? "border-[var(--v2-accent)] bg-[var(--v2-surface)] shadow-[0_4px_24px_-4px_rgba(18,18,16,0.06),0_1px_3px_rgba(18,18,16,0.04)]"
                        : "border-[var(--v2-border)] bg-[var(--v2-surface)]/70 hover:bg-[var(--v2-surface)] hover:border-[var(--v2-border-hover)]"
                    }`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                  >
                    <div className="flex items-center justify-between gap-4">
                      {/* Left: Date Monument block */}
                      <div className="flex items-center gap-4">
                        {/* Day square */}
                        <div
                          className={`flex flex-col items-center justify-center h-13 w-13 sm:h-14 sm:w-14 rounded-xl font-tabular border transition-colors ${
                            isSelected
                              ? "bg-[var(--v2-accent)] text-white border-transparent"
                              : "bg-[var(--v2-surface-subtle)] text-[var(--v2-text-display)] border-[var(--v2-border)]"
                          }`}
                        >
                          <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
                            {date.weekdayShort}
                          </span>
                          <span className="text-xl sm:text-2xl font-extrabold leading-none mt-1">
                            {date.dayNumber}
                          </span>
                        </div>

                        {/* Date details */}
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-base sm:text-lg font-semibold text-[var(--v2-text-display)]">
                              {date.weekdayLong}
                            </h2>
                            {date.badge && (
                              <span className="rounded-full bg-[var(--v2-accent-tint)] px-2 py-0.5 text-[10px] font-bold text-[var(--v2-accent)]">
                                {date.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
                            {date.monthLong} · a partir de {date.firstTime}
                          </p>
                        </div>
                      </div>

                      {/* Right: Available count & Selection status */}
                      <div className="text-right shrink-0">
                        <span className="block text-xs sm:text-sm font-semibold text-[var(--v2-text-display)] font-tabular">
                          {date.availableSlotCount} {date.availableSlotCount === 1 ? "horário" : "horários"}
                        </span>
                        <span
                          className={`text-[11px] font-medium transition-colors ${
                            isSelected ? "text-[var(--v2-accent)] font-semibold" : "text-[var(--v2-text-tertiary)]"
                          }`}
                        >
                          {isSelected ? "Selecionada ✓" : "Selecionar →"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Show more dates button (Horizon expansion) */}
              {!showAllDates && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllDates(true)}
                    className="v2-pressable inline-flex h-11 items-center justify-center rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] px-6 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
                  >
                    Mostrar mais datas (próximos 30 dias) ↓
                  </button>
                </div>
              )}

              {/* Desktop Continuation Row */}
              <div className="hidden lg:flex items-center justify-between pt-6 border-t border-[var(--v2-border)]">
                <div className="text-xs text-[var(--v2-text-muted)]">
                  Data: <span className="font-semibold text-[var(--v2-text-display)]">{selectedDate.weekdayLong}, {selectedDate.dayNumber} de {selectedDate.monthLong}</span>
                </div>
                <Link
                  href="/design-lab-v2/customer/times"
                  className="v2-pressable inline-flex h-11 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-7 text-xs font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
                >
                  Continuar para horários →
                </Link>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Mobile Fixed Bottom CTA Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--v2-border)] bg-[var(--v2-surface)]/95 p-4 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[var(--v2-text-tertiary)] uppercase tracking-wider block">
              Data selecionada
            </span>
            <p className="text-sm font-semibold text-[var(--v2-text-display)] truncate">
              {selectedDate.weekdayShort}, {selectedDate.dayNumber}/{selectedDate.monthLong.slice(0, 3)}
            </p>
          </div>

          <Link
            href="/design-lab-v2/customer/times"
            className="v2-pressable shrink-0 flex h-12 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
          >
            Ver horários →
          </Link>
        </div>
      </div>
    </main>
  );
}
