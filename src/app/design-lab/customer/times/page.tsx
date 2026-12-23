"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CustomerHeader } from "@/components/design-lab/CustomerHeader";
import { MOCK_TIMES } from "@/components/design-lab/mock-data";

export default function CustomerTimesPage() {
  const [selectedTime, setSelectedTime] = useState<string>("14:00");

  const morningSlots = MOCK_TIMES.filter((t) => t.period === "morning");
  const afternoonSlots = MOCK_TIMES.filter((t) => t.period === "afternoon");
  const eveningSlots = MOCK_TIMES.filter((t) => t.period === "evening");

  return (
    <main className="mx-auto max-w-xl px-5 pb-28 sm:px-6">
      <CustomerHeader
        currentStep={3}
        totalSteps={5}
        stepName="Horário"
        backHref="/design-lab/customer/dates"
      />

      {/* Hero Title */}
      <section className="mt-2 mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--dl-text-primary)] sm:text-4xl">
          Escolha um horário
        </h1>
        <p className="mt-1.5 text-sm text-[var(--dl-text-secondary)]">
          Sexta-feira, 4 de setembro · Corte Degradê (25 min)
        </p>
      </section>

      {/* Periods Groups */}
      <div className="space-y-6">
        {/* Manhã */}
        <section aria-label="Horários da manhã">
          <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
            Manhã (09:00 às 12:00)
          </h2>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {morningSlots.map((slot) => {
              const isSelected = selectedTime === slot.time;
              return (
                <button
                  type="button"
                  key={slot.time}
                  disabled={!slot.available}
                  onClick={() => setSelectedTime(slot.time)}
                  className={`dl-pressable flex h-12 items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                    !slot.available
                      ? "border border-transparent bg-[var(--dl-surface-subdued)] text-[var(--dl-text-tertiary)] opacity-40 line-through cursor-not-allowed"
                      : isSelected
                      ? "border-[var(--dl-accent)] bg-[var(--dl-accent)] text-white shadow-[var(--dl-shadow-card)] ring-2 ring-[var(--dl-accent)] ring-offset-2"
                      : "border border-[var(--dl-border)] bg-[var(--dl-surface)] text-[var(--dl-text-primary)] hover:border-[var(--dl-border-strong)]"
                  }`}
                  aria-pressed={isSelected}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        </section>

        {/* Tarde */}
        <section aria-label="Horários da tarde">
          <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
            Tarde (14:00 às 17:00)
          </h2>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {afternoonSlots.map((slot) => {
              const isSelected = selectedTime === slot.time;
              return (
                <button
                  type="button"
                  key={slot.time}
                  disabled={!slot.available}
                  onClick={() => setSelectedTime(slot.time)}
                  className={`dl-pressable flex h-12 items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                    !slot.available
                      ? "border border-transparent bg-[var(--dl-surface-subdued)] text-[var(--dl-text-tertiary)] opacity-40 line-through cursor-not-allowed"
                      : isSelected
                      ? "border-[var(--dl-accent)] bg-[var(--dl-accent)] text-white shadow-[var(--dl-shadow-card)] ring-2 ring-[var(--dl-accent)] ring-offset-2"
                      : "border border-[var(--dl-border)] bg-[var(--dl-surface)] text-[var(--dl-text-primary)] hover:border-[var(--dl-border-strong)]"
                  }`}
                  aria-pressed={isSelected}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        </section>

        {/* Noite / Final da Tarde */}
        <section aria-label="Horários da noite">
          <h2 className="mb-2.5 text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
            Final de Tarde (17:00 às 18:30)
          </h2>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {eveningSlots.map((slot) => {
              const isSelected = selectedTime === slot.time;
              return (
                <button
                  type="button"
                  key={slot.time}
                  disabled={!slot.available}
                  onClick={() => setSelectedTime(slot.time)}
                  className={`dl-pressable flex h-12 items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                    !slot.available
                      ? "border border-transparent bg-[var(--dl-surface-subdued)] text-[var(--dl-text-tertiary)] opacity-40 line-through cursor-not-allowed"
                      : isSelected
                      ? "border-[var(--dl-accent)] bg-[var(--dl-accent)] text-white shadow-[var(--dl-shadow-card)] ring-2 ring-[var(--dl-accent)] ring-offset-2"
                      : "border border-[var(--dl-border)] bg-[var(--dl-surface)] text-[var(--dl-text-primary)] hover:border-[var(--dl-border-strong)]"
                  }`}
                  aria-pressed={isSelected}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Sticky Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--dl-border)] bg-[var(--dl-surface)]/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-medium text-[var(--dl-text-tertiary)] uppercase tracking-wider">
              Horário selecionado
            </span>
            <p className="text-base font-semibold text-[var(--dl-text-primary)]">
              {selectedTime} · Sex, 04/09
            </p>
          </div>

          <Link
            href={`/design-lab/customer/details?time=${selectedTime}`}
            className="dl-pressable flex h-12 items-center justify-center rounded-xl bg-[var(--dl-accent)] px-8 text-sm font-semibold text-white shadow-[var(--dl-shadow-subtle)] transition-all hover:bg-[var(--dl-accent-hover)]"
          >
            Continuar
          </Link>
        </div>
      </div>
    </main>
  );
}
