"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { V2_AVAILABLE_DATES, V2_TIME_SLOTS } from "@/components/design-lab-v2/v2-data";

export default function V2CustomerReschedulePage() {
  const router = useRouter();
  const [selectedIso, setSelectedIso] = useState("2026-09-04");
  const [selectedTime, setSelectedTime] = useState("08:00");
  const [isConfirming, setIsConfirming] = useState(false);

  const initialDates = V2_AVAILABLE_DATES.filter((d) => d.isInitialSix);
  const selectedDate = V2_AVAILABLE_DATES.find((d) => d.iso === selectedIso) ?? V2_AVAILABLE_DATES[1]!;

  function handleConfirm() {
    setIsConfirming(true);
    setTimeout(() => {
      router.push("/design-lab-v2/manage?remarcado=true");
    }, 700);
  }

  return (
    <main className="mx-auto max-w-4xl px-4 pt-8 pb-32 sm:px-8 sm:pt-12 sm:pb-20">
      <div className="flex items-center gap-2 text-xs text-[var(--v2-text-muted)] mb-3">
        <Link href="/design-lab-v2/manage" className="hover:text-[var(--v2-text-display)]">
          ← Cancelar e voltar ao agendamento
        </Link>
      </div>

      <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] text-[var(--v2-text-tertiary)] uppercase block">
        Edmar Barberia
      </span>

      <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--v2-text-display)]">
        Remarcar horário.
      </h1>

      <p className="mt-2 text-sm text-[var(--v2-text-muted)] leading-relaxed">
        Seu horário atual continua 100% reservado até que você confirme a nova data.
      </p>

      {/* Comparison Banner: ATUAL vs NOVO */}
      <section
        aria-label="Comparativo de horário"
        className="mt-6 rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-5 sm:p-6 shadow-[0_4px_20px_-4px_rgba(18,18,16,0.04)]"
      >
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block mb-3">
          Comparativo de Remarcação
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          {/* Current */}
          <div className="rounded-xl border border-[var(--v2-border)]/70 bg-[var(--v2-surface-subtle)] p-4 font-tabular">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
              Horário Atual
            </span>
            <p className="text-base font-bold text-[var(--v2-text-display)] mt-0.5">
              03 set · 16:30
            </p>
            <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
              Corte Degradê · 25 min
            </p>
          </div>

          {/* New Selected */}
          <div className="rounded-xl border border-[var(--v2-accent)] bg-[var(--v2-accent-tint)] p-4 font-tabular">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-accent)] block">
              Novo Horário Pretendido
            </span>
            <p className="text-base font-bold text-[var(--v2-text-display)] mt-0.5">
              {selectedDate.dayNumber} {selectedDate.monthLong.slice(0, 3)} · {selectedTime}
            </p>
            <p className="text-xs text-[var(--v2-accent)] mt-0.5 font-semibold">
              {selectedDate.weekdayLong}
            </p>
          </div>
        </div>
      </section>

      {/* 1. Escolha da Nova Data */}
      <section className="mt-10" aria-label="Escolha da nova data">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--v2-text-tertiary)] mb-3">
          1. Escolha a nova data
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {initialDates.map((date) => {
            const isSelected = selectedIso === date.iso;

            return (
              <button
                key={date.iso}
                type="button"
                onClick={() => setSelectedIso(date.iso)}
                className={`v2-pressable text-left rounded-xl border p-3.5 transition-all ${
                  isSelected
                    ? "border-[var(--v2-accent)] bg-[var(--v2-surface)] shadow-sm font-semibold"
                    : "border-[var(--v2-border)] bg-[var(--v2-surface)]/70 hover:bg-[var(--v2-surface)] text-[var(--v2-text-muted)]"
                }`}
              >
                <div className="flex items-baseline justify-between font-tabular">
                  <span className="text-xs font-bold uppercase">{date.weekdayShort}</span>
                  <span className="text-lg font-extrabold text-[var(--v2-text-display)]">{date.dayNumber}</span>
                </div>
                <span className="block text-[11px] text-[var(--v2-text-tertiary)] mt-1">
                  {date.availableSlotCount} horários livres
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Escolha do Novo Horário */}
      <section className="mt-10" aria-label="Escolha do novo horário">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--v2-text-tertiary)] mb-3">
          2. Escolha o novo horário em {selectedDate.weekdayLong}
        </h2>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 font-tabular">
          {V2_TIME_SLOTS.slice(0, 12).map((slot) => {
            const isSelected = selectedTime === slot.time;
            const isUnavailable = slot.status === "unavailable";

            return (
              <button
                key={slot.time}
                type="button"
                disabled={isUnavailable}
                onClick={() => setSelectedTime(slot.time)}
                className={`v2-pressable flex flex-col items-center justify-center min-h-[44px] rounded-xl border text-xs transition-all ${
                  isSelected
                    ? "border-[var(--v2-accent)] bg-[var(--v2-accent)] text-white font-bold"
                    : isUnavailable
                    ? "border-[var(--v2-border)]/40 bg-[var(--v2-surface-subtle)] text-[var(--v2-text-tertiary)] cursor-not-allowed line-through"
                    : "border-[var(--v2-border)] bg-[var(--v2-surface)] hover:border-[var(--v2-border-hover)] text-[var(--v2-text-display)] font-semibold"
                }`}
              >
                {slot.time}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--v2-border)] bg-[var(--v2-surface)]/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-[var(--v2-text-tertiary)] uppercase tracking-wider block">
              Novo horário
            </span>
            <p className="text-sm font-semibold text-[var(--v2-text-display)] truncate font-tabular">
              {selectedDate.dayNumber} {selectedDate.monthLong.slice(0, 3)} às {selectedTime}
            </p>
          </div>

          <button
            type="button"
            disabled={isConfirming}
            onClick={handleConfirm}
            className="v2-pressable shrink-0 flex h-12 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--v2-accent-hover)]"
          >
            {isConfirming ? "Confirmando…" : "Confirmar remarcação →"}
          </button>
        </div>
      </div>
    </main>
  );
}
