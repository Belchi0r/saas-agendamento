"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CustomerHeader } from "@/components/design-lab/CustomerHeader";
import { MOCK_DATES, MOCK_SERVICES } from "@/components/design-lab/mock-data";

export default function CustomerDatesPage() {
  const [selectedDate, setSelectedDate] = useState<string>("2026-09-04"); // Amanhã as default selection
  const [showAllDates, setShowAllDates] = useState<boolean>(false);
  const [simulateSkeleton, setSimulateSkeleton] = useState<boolean>(false);

  const selectedService = MOCK_SERVICES[0] ?? {
    id: "serv-1",
    name: "Corte Degradê",
    durationMinutes: 25,
    price: 30,
    description: "Fade clássico ou tesoura.",
    category: "Cabelo" as const,
  };

  const visibleDates = showAllDates
    ? MOCK_DATES
    : MOCK_DATES.filter((d) => d.isInitialSix);

  return (
    <main className="mx-auto max-w-xl px-5 pb-24 sm:px-6">
      <CustomerHeader
        currentStep={2}
        totalSteps={5}
        stepName="Data"
        backHref="/design-lab/customer/service"
      />

      {/* Hero Title */}
      <section className="mt-2 mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--dl-text-primary)] sm:text-4xl">
          Quando você quer vir?
        </h1>
        <p className="mt-1.5 text-sm text-[var(--dl-text-secondary)] font-normal">
          {selectedService.name} · {selectedService.durationMinutes} min · R${" "}
          {selectedService.price}
        </p>

        {/* Skeleton Toggle for Demo / QA */}
        <div className="mt-3 flex items-center justify-between rounded-lg bg-[var(--dl-surface-subdued)] px-3 py-2 text-xs">
          <span className="text-[var(--dl-text-secondary)] font-medium">
            Testar experiência de carregamento:
          </span>
          <button
            type="button"
            onClick={() => setSimulateSkeleton(!simulateSkeleton)}
            className="rounded px-2 py-0.5 font-semibold text-[var(--dl-accent)] hover:bg-white transition-colors"
          >
            {simulateSkeleton ? "Ver Conteúdo Real" : "Ver Skeleton Shimmer"}
          </button>
        </div>
      </section>

      {/* Date Options or Skeleton */}
      {simulateSkeleton ? (
        <div className="space-y-3" aria-label="Carregando datas">
          <p className="text-xs text-[var(--dl-text-tertiary)] font-medium">
            Carregando próximas datas disponíveis…
          </p>
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex h-16 w-full items-center justify-between rounded-xl border border-[var(--dl-border-subtle)] bg-[var(--dl-surface)] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="dl-skeleton h-10 w-12 rounded-lg" />
                <div className="space-y-1.5">
                  <div className="dl-skeleton h-4 w-28 rounded" />
                  <div className="dl-skeleton h-3 w-16 rounded" />
                </div>
              </div>
              <div className="dl-skeleton h-3 w-20 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <section aria-label="Datas disponíveis" className="space-y-2.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase">
              Próximas datas com horário
            </span>
            <span className="text-xs text-[var(--dl-text-tertiary)]">
              {visibleDates.length} dias listados
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-1">
            {visibleDates.map((date) => {
              const isSelected = selectedDate === date.dateStr;

              return (
                <button
                  type="button"
                  key={date.dateStr}
                  onClick={() => setSelectedDate(date.dateStr)}
                  className={`dl-pressable group flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? "border-[var(--dl-accent)] bg-[var(--dl-surface)] shadow-[var(--dl-shadow-card)] ring-1 ring-[var(--dl-accent)]"
                      : "border-[var(--dl-border)] bg-[var(--dl-surface)] hover:border-[var(--dl-border-strong)]"
                  }`}
                  aria-pressed={isSelected}
                >
                  <div className="flex items-center gap-3.5">
                    {/* Day Pill */}
                    <div
                      className={`flex h-12 w-12 flex-col items-center justify-center rounded-lg font-semibold transition-colors ${
                        isSelected
                          ? "bg-[var(--dl-accent)] text-white"
                          : "bg-[var(--dl-surface-subdued)] text-[var(--dl-text-primary)] group-hover:bg-[var(--dl-surface-hover)]"
                      }`}
                    >
                      <span className="text-[10px] tracking-wider leading-none uppercase">
                        {date.dayOfWeekShort}
                      </span>
                      <span className="mt-0.5 text-base leading-none">
                        {date.dayNumber}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--dl-text-primary)]">
                          {date.dayOfWeekFull}
                        </span>
                        {date.badgeLabel && (
                          <span className="rounded-full bg-[var(--dl-accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dl-accent-text)]">
                            {date.badgeLabel}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--dl-text-secondary)]">
                        {date.dayNumber} de {date.monthFull}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block text-xs font-medium text-[var(--dl-text-secondary)]">
                      {date.availableCount} horários
                    </span>
                    <span
                      className={`mt-1 inline-block h-4 w-4 rounded-full border transition-all ${
                        isSelected
                          ? "border-[var(--dl-accent)] bg-[var(--dl-accent)]"
                          : "border-[var(--dl-border-strong)] bg-transparent"
                      }`}
                    >
                      {isSelected && (
                        <span className="block h-full w-full rounded-full border-2 border-white" />
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* "Ver mais datas" Expand action */}
          {!showAllDates && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setShowAllDates(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 text-xs font-semibold text-[var(--dl-accent)] hover:bg-[var(--dl-surface-hover)] transition-colors"
              >
                + Ver mais datas disponíveis
              </button>
            </div>
          )}
        </section>
      )}

      {/* Floating / Sticky bottom continuation bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--dl-border)] bg-[var(--dl-surface)]/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div className="hidden sm:block">
            <span className="text-[11px] font-medium text-[var(--dl-text-tertiary)] uppercase tracking-wider">
              Data selecionada
            </span>
            <p className="text-sm font-semibold text-[var(--dl-text-primary)]">
              {MOCK_DATES.find((d) => d.dateStr === selectedDate)?.dayOfWeekFull} ·{" "}
              {MOCK_DATES.find((d) => d.dateStr === selectedDate)?.dayNumber} de{" "}
              {MOCK_DATES.find((d) => d.dateStr === selectedDate)?.monthFull}
            </p>
          </div>

          <Link
            href={`/design-lab/customer/times?dateStr=${selectedDate}`}
            className="dl-pressable flex h-12 w-full flex-1 items-center justify-center rounded-xl bg-[var(--dl-accent)] px-6 text-sm font-semibold text-white shadow-[var(--dl-shadow-subtle)] transition-all hover:bg-[var(--dl-accent-hover)] sm:w-auto sm:flex-initial"
          >
            Continuar para horários
          </Link>
        </div>
      </div>
    </main>
  );
}
