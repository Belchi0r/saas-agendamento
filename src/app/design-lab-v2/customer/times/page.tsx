"use client";

import React, { useState } from "react";
import Link from "next/link";
import { V2_TIME_SLOTS, V2_SERVICES } from "@/components/design-lab-v2/v2-data";
import { V2EditorialProgress } from "@/components/design-lab-v2/v2-shared";

export default function V2CustomerTimesPage() {
  const [selectedTime, setSelectedTime] = useState<string>("14:00");
  const [isSimulatingLoading, setIsSimulatingLoading] = useState<boolean>(false);

  const morningSlots = V2_TIME_SLOTS.filter((s) => s.period === "MANHÃ");
  const afternoonSlots = V2_TIME_SLOTS.filter((s) => s.period === "TARDE");
  const eveningSlots = V2_TIME_SLOTS.filter((s) => s.period === "NOITE");

  const selectedService = V2_SERVICES[0]!;

  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
      <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-start">
        {/* Left Column: Context & Progress */}
        <section className="lg:col-span-5 lg:sticky lg:top-14 mb-8 lg:mb-0">
          <div className="flex items-center gap-2 text-xs text-[var(--v2-text-muted)] mb-2">
            <Link href="/design-lab-v2/customer/dates" className="hover:text-[var(--v2-text-display)]">
              ← Alterar data (Sex, 04 set)
            </Link>
          </div>

          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
            Edmar Barberia
          </span>

          <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--v2-text-display)] leading-[1.08]">
            Escolha um horário.
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-[var(--v2-text-muted)] font-normal leading-relaxed">
            Sexta-feira, 4 de setembro de 2026. Atendimento com pontualidade rigorosa.
          </p>

          <div className="mt-4 rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-3 text-xs space-y-1">
            <p className="font-semibold text-[var(--v2-text-display)]">
              {selectedService.name} · <span className="font-tabular">R$ {selectedService.price}</span>
            </p>
            <p className="text-[var(--v2-text-muted)]">
              Duração estimada: {selectedService.durationMinutes} minutos
            </p>
          </div>

          <div className="mt-6">
            <V2EditorialProgress currentStep="TIME" />
          </div>

          {/* Discreet simulator toggle */}
          <div className="mt-8 pt-4 border-t border-[var(--v2-border)] text-xs flex items-center justify-between text-[var(--v2-text-muted)]">
            <span>Simulação de rede:</span>
            <button
              type="button"
              onClick={() => setIsSimulatingLoading(!isSimulatingLoading)}
              className="text-[11px] font-semibold text-[var(--v2-accent)] underline underline-offset-2"
            >
              {isSimulatingLoading ? "Ver horários reais ✕" : "Simular Skeleton UI"}
            </button>
          </div>
        </section>

        {/* Right Column: Time Slots Grid */}
        <section className="lg:col-span-7 space-y-8" aria-label="Seleção de horário">
          {isSimulatingLoading ? (
            /* Skeleton Loading State */
            <div className="space-y-6" aria-busy="true">
              {[1, 2, 3].map((section) => (
                <div key={section} className="space-y-3">
                  <div className="h-4 w-20 rounded bg-[var(--v2-surface-subtle)] animate-pulse" />
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {[1, 2, 3, 4].map((slot) => (
                      <div
                        key={slot}
                        className="h-12 rounded-xl bg-[var(--v2-surface-subtle)] animate-pulse"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Manhã */}
              <div>
                <h2 className="text-xs font-bold tracking-[0.16em] text-[var(--v2-text-tertiary)] uppercase mb-3 flex items-center gap-2">
                  <span>Manhã</span>
                  <span className="h-px flex-1 bg-[var(--v2-border)]" />
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {morningSlots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    const isUnavailable = slot.status === "unavailable";

                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => setSelectedTime(slot.time)}
                        className={`v2-pressable relative flex flex-col items-center justify-center min-h-[48px] rounded-xl border font-tabular transition-all ${
                          isSelected
                            ? "border-[var(--v2-accent)] bg-[var(--v2-accent)] text-white shadow-sm font-bold"
                            : isUnavailable
                            ? "border-[var(--v2-border)]/50 bg-[var(--v2-surface-subtle)]/60 text-[var(--v2-text-tertiary)] cursor-not-allowed"
                            : "border-[var(--v2-border)] bg-[var(--v2-surface)] text-[var(--v2-text-display)] hover:border-[var(--v2-border-hover)] font-semibold"
                        }`}
                        aria-pressed={isSelected}
                      >
                        <span className={`text-sm ${isUnavailable ? "line-through opacity-70" : ""}`}>
                          {slot.time}
                        </span>
                        {isUnavailable && (
                          <span className="text-[9px] font-medium tracking-tight text-[var(--v2-text-tertiary)] -mt-0.5">
                            Ocupado
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tarde */}
              <div>
                <h2 className="text-xs font-bold tracking-[0.16em] text-[var(--v2-text-tertiary)] uppercase mb-3 flex items-center gap-2">
                  <span>Tarde</span>
                  <span className="h-px flex-1 bg-[var(--v2-border)]" />
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {afternoonSlots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    const isUnavailable = slot.status === "unavailable";

                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => setSelectedTime(slot.time)}
                        className={`v2-pressable relative flex flex-col items-center justify-center min-h-[48px] rounded-xl border font-tabular transition-all ${
                          isSelected
                            ? "border-[var(--v2-accent)] bg-[var(--v2-accent)] text-white shadow-sm font-bold"
                            : isUnavailable
                            ? "border-[var(--v2-border)]/50 bg-[var(--v2-surface-subtle)]/60 text-[var(--v2-text-tertiary)] cursor-not-allowed"
                            : "border-[var(--v2-border)] bg-[var(--v2-surface)] text-[var(--v2-text-display)] hover:border-[var(--v2-border-hover)] font-semibold"
                        }`}
                        aria-pressed={isSelected}
                      >
                        <span className={`text-sm ${isUnavailable ? "line-through opacity-70" : ""}`}>
                          {slot.time}
                        </span>
                        {isUnavailable && (
                          <span className="text-[9px] font-medium tracking-tight text-[var(--v2-text-tertiary)] -mt-0.5">
                            Ocupado
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Noite */}
              <div>
                <h2 className="text-xs font-bold tracking-[0.16em] text-[var(--v2-text-tertiary)] uppercase mb-3 flex items-center gap-2">
                  <span>Noite</span>
                  <span className="h-px flex-1 bg-[var(--v2-border)]" />
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {eveningSlots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    const isUnavailable = slot.status === "unavailable";

                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => setSelectedTime(slot.time)}
                        className={`v2-pressable relative flex flex-col items-center justify-center min-h-[48px] rounded-xl border font-tabular transition-all ${
                          isSelected
                            ? "border-[var(--v2-accent)] bg-[var(--v2-accent)] text-white shadow-sm font-bold"
                            : isUnavailable
                            ? "border-[var(--v2-border)]/50 bg-[var(--v2-surface-subtle)]/60 text-[var(--v2-text-tertiary)] cursor-not-allowed"
                            : "border-[var(--v2-border)] bg-[var(--v2-surface)] text-[var(--v2-text-display)] hover:border-[var(--v2-border-hover)] font-semibold"
                        }`}
                        aria-pressed={isSelected}
                      >
                        <span className={`text-sm ${isUnavailable ? "line-through opacity-70" : ""}`}>
                          {slot.time}
                        </span>
                        {isUnavailable && (
                          <span className="text-[9px] font-medium tracking-tight text-[var(--v2-text-tertiary)] -mt-0.5">
                            Ocupado
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Desktop Continuation Row */}
              <div className="hidden lg:flex items-center justify-between pt-6 border-t border-[var(--v2-border)]">
                <div className="text-xs text-[var(--v2-text-muted)]">
                  Horário: <span className="font-semibold text-[var(--v2-text-display)]">{selectedTime}</span> · Sex, 04/09
                </div>
                <Link
                  href="/design-lab-v2/customer/details"
                  className="v2-pressable inline-flex h-11 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-7 text-xs font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
                >
                  Continuar para seus dados →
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
              Horário selecionado
            </span>
            <p className="text-sm font-semibold text-[var(--v2-text-display)] truncate">
              <span className="font-tabular">{selectedTime}</span> · Sex, 04/09
            </p>
          </div>

          <Link
            href="/design-lab-v2/customer/details"
            className="v2-pressable shrink-0 flex h-12 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
          >
            Continuar →
          </Link>
        </div>
      </div>
    </main>
  );
}
