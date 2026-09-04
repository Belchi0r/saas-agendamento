"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MOCK_DATES } from "@/components/design-lab/mock-data";

export default function CustomerReschedulePage() {
  const [selectedDate, setSelectedDate] = useState("2026-09-04");
  const [selectedTime, setSelectedTime] = useState("08:00");
  const [isSuccess, setIsSuccess] = useState(false);

  const visibleDates = MOCK_DATES.filter((d) => d.isInitialSix);
  const slots = [
    "08:00",
    "08:30",
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "14:00",
    "14:30",
    "15:00",
  ];

  if (isSuccess) {
    return (
      <main className="mx-auto max-w-xl px-5 pt-16 pb-20 sm:px-6 text-center">
        <div className="dl-success-circle mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--dl-accent-soft)] text-[var(--dl-accent)]">
          <svg
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path
              className="dl-check-path"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <p className="mt-6 text-xs font-semibold tracking-wider text-[var(--dl-accent)] uppercase">
          Edmar Barberia
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--dl-text-primary)]">
          Horário remarcado!
        </h1>
        <p className="mt-2 text-sm text-[var(--dl-text-secondary)]">
          Sua remarcação foi confirmada com sucesso.
        </p>

        {/* Comparison Result Card */}
        <div className="mt-8 rounded-2xl border border-[var(--dl-border)] bg-[var(--dl-surface)] p-6 shadow-[var(--dl-shadow-card)]">
          <div className="flex items-center justify-center gap-6 py-3">
            <div className="text-left">
              <span className="text-[10px] uppercase font-semibold text-[var(--dl-text-tertiary)] block">
                Horário anterior
              </span>
              <span className="line-through text-sm font-medium text-[var(--dl-text-secondary)]">
                03/09 · 16:30
              </span>
            </div>
            <span className="text-xl text-[var(--dl-accent)]">→</span>
            <div className="text-left">
              <span className="text-[10px] uppercase font-semibold text-[var(--dl-accent-text)] block">
                Novo horário
              </span>
              <span className="text-base font-bold text-[var(--dl-text-primary)]">
                04/09 · 08:00
              </span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-[var(--dl-border-subtle)]">
            <Link
              href="/design-lab/customer/manage"
              className="dl-pressable flex h-12 w-full items-center justify-center rounded-xl bg-[var(--dl-accent)] px-6 text-sm font-semibold text-white shadow-[var(--dl-shadow-subtle)]"
            >
              Ver agendamento atualizado
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-5 pb-28 sm:px-6">
      {/* Header */}
      <div className="pt-8 pb-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-[var(--dl-text-tertiary)] uppercase">
            Edmar Barberia
          </span>
          <Link
            href="/design-lab/customer/manage"
            className="text-xs font-medium text-[var(--dl-text-secondary)] hover:text-[var(--dl-text-primary)]"
          >
            Cancelar e voltar
          </Link>
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--dl-text-primary)]">
          Remarcar horário
        </h1>
        <p className="mt-1 text-sm text-[var(--dl-text-secondary)]">
          Corte Degradê · Seu horário atual continua seguro até a confirmação.
        </p>
      </div>

      {/* Current Appointment Banner */}
      <section className="mt-4 rounded-xl border border-[var(--dl-border)] bg-[var(--dl-surface-subdued)] p-4">
        <span className="text-[10px] font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase block">
          Seu horário atual
        </span>
        <p className="mt-0.5 text-sm font-semibold text-[var(--dl-text-primary)]">
          Quinta-feira, 03/09 às 16:30
        </p>
      </section>

      {/* Step 1: Nova Data */}
      <section className="mt-8">
        <h2 className="text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase mb-3">
          1. Escolha a nova data
        </h2>
        <div className="grid gap-2">
          {visibleDates.map((date) => {
            const isSelected = selectedDate === date.dateStr;
            return (
              <button
                type="button"
                key={date.dateStr}
                onClick={() => setSelectedDate(date.dateStr)}
                className={`dl-pressable flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? "border-[var(--dl-accent)] bg-[var(--dl-surface)] shadow-[var(--dl-shadow-card)] ring-1 ring-[var(--dl-accent)]"
                    : "border-[var(--dl-border)] bg-[var(--dl-surface)] hover:border-[var(--dl-border-strong)]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 flex-col items-center justify-center rounded-lg font-semibold ${
                      isSelected
                        ? "bg-[var(--dl-accent)] text-white"
                        : "bg-[var(--dl-surface-subdued)] text-[var(--dl-text-primary)]"
                    }`}
                  >
                    <span className="text-[9px] uppercase leading-none">
                      {date.dayOfWeekShort}
                    </span>
                    <span className="text-sm leading-none mt-0.5">
                      {date.dayNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-[var(--dl-text-primary)]">
                      {date.dayOfWeekFull}
                    </span>
                    <span className="block text-xs text-[var(--dl-text-secondary)]">
                      {date.dayNumber} de {date.monthFull}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-medium text-[var(--dl-text-secondary)]">
                  {date.availableCount} livres
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Novo Horário */}
      <section className="mt-8">
        <h2 className="text-xs font-semibold tracking-wider text-[var(--dl-text-tertiary)] uppercase mb-3">
          2. Escolha o novo horário
        </h2>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {slots.map((slot) => {
            const isSelected = selectedTime === slot;
            return (
              <button
                type="button"
                key={slot}
                onClick={() => setSelectedTime(slot)}
                className={`dl-pressable flex h-12 items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                  isSelected
                    ? "border-[var(--dl-accent)] bg-[var(--dl-accent)] text-white shadow-[var(--dl-shadow-card)] ring-2 ring-[var(--dl-accent)] ring-offset-2"
                    : "border border-[var(--dl-border)] bg-[var(--dl-surface)] text-[var(--dl-text-primary)] hover:border-[var(--dl-border-strong)]"
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>
      </section>

      {/* Comparison & Confirmation Footer */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--dl-border)] bg-[var(--dl-surface)]/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div className="text-left">
            <span className="text-[10px] font-semibold text-[var(--dl-text-tertiary)] uppercase block">
              Comparativo
            </span>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="line-through text-[var(--dl-text-secondary)]">
                03/09 · 16:30
              </span>
              <span className="text-[var(--dl-accent)]">→</span>
              <span className="font-bold text-[var(--dl-text-primary)]">
                04/09 · {selectedTime}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSuccess(true)}
            className="dl-pressable flex h-12 items-center justify-center rounded-xl bg-[var(--dl-accent)] px-6 text-sm font-semibold text-white shadow-[var(--dl-shadow-subtle)] hover:bg-[var(--dl-accent-hover)]"
          >
            Confirmar remarcação
          </button>
        </div>
      </div>
    </main>
  );
}
