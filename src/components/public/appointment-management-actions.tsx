"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookingSkeleton,
  DateAvailabilitySelector,
  type BookingDateOption,
} from "./booking-flow-presentation";

export function PublicAppointmentManagementActions({
  handle,
  version,
  canCancel,
  canReschedule,
  cancellationMessage,
  currentLocalDate,
  currentLocalTime,
  serviceName,
  serviceId,
}: Readonly<{
  handle: string;
  version: number;
  canCancel: boolean;
  canReschedule: boolean;
  cancellationMessage: string | null;
  currentLocalDate?: string;
  currentLocalTime?: string;
  serviceName?: string;
  serviceId: string;
}>) {
  const router = useRouter();
  const [mode, setMode] = useState<"ACTIONS" | "CANCEL" | "RESCHEDULE">("ACTIONS");
  const [localDate, setLocalDate] = useState("");
  const [localTime, setLocalTime] = useState("");
  const [dates, setDates] = useState<BookingDateOption[]>([]);
  const [visibleDateCount, setVisibleDateCount] = useState(6);
  const [slots, setSlots] = useState<Array<{ startLocalTime: string; startAtUtc: string }>>([]);
  const [loadingDates, setLoadingDates] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [confirmingReschedule, setConfirmingReschedule] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    await mutate(
      "/api/public/manage/cancel",
      { handle, expectedVersion: version },
      "Não foi possível cancelar. Seu agendamento continua confirmado.",
    );
  }

  async function openReschedule() {
    setMode("RESCHEDULE");
    setLocalDate("");
    setLocalTime("");
    setSlots([]);
    setDates([]);
    setVisibleDateCount(6);
    setConfirmingReschedule(false);
    setError("");
    setLoadingDates(true);
    try {
      const params = new URLSearchParams({ serviceId });
      const response = await fetch(`/api/public/availability/dates?${params}`, { cache: "no-store" });
      const body = (await response.json()) as {
        availability?: { dates: BookingDateOption[] };
        error?: { message?: string };
      };
      if (!response.ok || !body.availability) {
        throw new Error(body.error?.message ?? "Não foi possível buscar as próximas datas.");
      }
      setDates(body.availability.dates.filter((date) => date.status === "AVAILABLE"));
    } catch (cause) {
      setError(message(cause, "Não foi possível buscar as próximas datas."));
    } finally {
      setLoadingDates(false);
    }
  }

  async function loadSlots(date: string) {
    setLocalDate(date);
    setLocalTime("");
    setSlots([]);
    setConfirmingReschedule(false);
    setLoadingSlots(true);
    setError("");
    try {
      const params = new URLSearchParams({ handle, localDate: date });
      const response = await fetch(`/api/public/manage/reschedule/availability?${params}`, {
        cache: "no-store",
      });
      const body = (await response.json()) as {
        availability?: { slots: Array<{ startLocalTime: string; startAtUtc: string }> };
        error?: { message?: string };
      };
      if (!response.ok || !body.availability) {
        throw new Error(body.error?.message ?? "Não foi possível buscar horários.");
      }
      setSlots(body.availability.slots);
    } catch (cause) {
      setError(message(cause, "Não foi possível buscar horários."));
    } finally {
      setLoadingSlots(false);
    }
  }

  async function reschedule() {
    await mutate(
      "/api/public/manage/reschedule",
      { handle, expectedVersion: version, localDate, localTime },
      "Não foi possível remarcar. Seu horário atual continua confirmado.",
    );
  }

  async function mutate(url: string, body: Record<string, unknown>, fallback: string) {
    setMutating(true);
    setError("");
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) throw new Error(result.error?.message ?? fallback);
      setMode("ACTIONS");
      router.refresh();
    } catch (cause) {
      setError(message(cause, fallback));
    } finally {
      setMutating(false);
    }
  }

  if (!canCancel && !canReschedule && !cancellationMessage) return null;

  return (
    <section
      className="mt-6 rounded-2xl border p-5 sm:p-6"
      style={{
        borderColor: "var(--v2-border)",
        backgroundColor: "var(--v2-surface)",
      }}
    >
      <h2
        className="text-base font-bold tracking-tight"
        style={{ color: "var(--v2-text-display)" }}
      >
        Gerenciar agendamento
      </h2>

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border-l-4 p-3 text-xs font-medium"
          style={{
            borderColor: "#b96b6b",
            backgroundColor: "#f8e8e6",
            color: "#752020",
          }}
        >
          {error}
        </p>
      ) : null}

      {mode === "ACTIONS" ? (
        <>
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            {canReschedule ? (
              <button
                type="button"
                onClick={() => void openReschedule()}
                className="v2-pressable flex min-h-12 flex-1 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white shadow-sm transition-all"
                style={{ backgroundColor: "var(--v2-accent)" }}
              >
                Remarcar horário
              </button>
            ) : null}
            {canCancel ? (
              <button
                type="button"
                onClick={() => setMode("CANCEL")}
                className="v2-pressable flex min-h-12 flex-1 items-center justify-center rounded-xl border px-5 text-sm font-semibold transition-colors"
                style={{
                  borderColor: "var(--v2-border)",
                  color: "var(--v2-text-muted)",
                  backgroundColor: "transparent",
                }}
              >
                Cancelar agendamento
              </button>
            ) : null}
          </div>
          {cancellationMessage ? (
            <p className="mt-3 text-xs text-center" style={{ color: "var(--v2-text-muted)" }}>
              {cancellationMessage}
            </p>
          ) : null}
        </>
      ) : null}

      {mode === "CANCEL" ? (
        <div
          className="mt-4 rounded-xl border p-4 text-center space-y-2"
          style={{
            borderColor: "var(--v2-border)",
            backgroundColor: "var(--v2-surface-subtle)",
          }}
        >
          <p className="font-semibold text-sm" style={{ color: "var(--v2-text-display)" }}>
            Deseja mesmo cancelar?
          </p>
          <p className="text-xs" style={{ color: "var(--v2-text-muted)" }}>
            O horário será liberado para outra pessoa.
          </p>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              disabled={mutating}
              onClick={() => setMode("ACTIONS")}
              className="v2-pressable flex-1 min-h-11 rounded-xl border text-xs font-semibold"
              style={{
                borderColor: "var(--v2-border)",
                backgroundColor: "var(--v2-surface)",
                color: "var(--v2-text-display)",
              }}
            >
              Manter agendamento
            </button>
            <button
              type="button"
              disabled={mutating}
              onClick={() => void cancel()}
              className="v2-pressable flex-1 min-h-11 rounded-xl text-xs font-semibold text-white"
              style={{ backgroundColor: "#8A2626" }}
            >
              {mutating ? "Cancelando…" : "Sim, cancelar agendamento"}
            </button>
          </div>
        </div>
      ) : null}

      {mode === "RESCHEDULE" ? (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs" style={{ color: "var(--v2-text-muted)" }}>
              Seu horário atual continua reservado até a nova confirmação.
            </p>
            <button
              type="button"
              onClick={() => {
                setError("");
                setMode("ACTIONS");
              }}
              className="text-xs font-semibold"
              style={{ color: "var(--v2-text-muted)" }}
            >
              ✕ Fechar
            </button>
          </div>

          {/* Comparison Banner */}
          <div
            className="rounded-xl border p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 font-tabular"
            style={{
              borderColor: "var(--v2-border)",
              backgroundColor: "var(--v2-surface-subtle)",
            }}
          >
            <div>
              <span
                className="block text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "var(--v2-text-tertiary)" }}
              >
                Horário Atual
              </span>
              <p className="text-sm font-bold mt-0.5" style={{ color: "var(--v2-text-display)" }}>
                {currentLocalDate ? formatDate(currentLocalDate) : "Atual"} · {currentLocalTime || ""}
              </p>
              {serviceName ? (
                <p className="text-xs mt-0.5" style={{ color: "var(--v2-text-muted)" }}>
                  {serviceName}
                </p>
              ) : null}
            </div>
            <div
              className="rounded-lg p-2.5 border"
              style={{
                borderColor: localDate && localTime ? "var(--v2-accent)" : "var(--v2-border)",
                backgroundColor: localDate && localTime ? "var(--v2-accent-tint)" : "transparent",
              }}
            >
              <span
                className="block text-[10px] font-bold uppercase tracking-wider"
                style={{
                  color: localDate && localTime ? "var(--v2-accent)" : "var(--v2-text-tertiary)",
                }}
              >
                Novo Horário Pretendido
              </span>
              <p
                className="text-sm font-bold mt-0.5"
                style={{
                  color: localDate && localTime ? "var(--v2-accent)" : "var(--v2-text-muted)",
                }}
              >
                {localDate ? formatDate(localDate) : "Escolha a data"}{" "}
                {localTime ? `· ${localTime}` : ""}
              </p>
            </div>
          </div>

          <section aria-labelledby="reschedule-date-heading">
            <h3
              id="reschedule-date-heading"
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--v2-text-tertiary)" }}
            >
              Escolha uma nova data
            </h3>
            <p className="mt-1 text-xs" style={{ color: "var(--v2-text-muted)" }}>
              Mostramos apenas datas com horários disponíveis.
            </p>
            <div className="mt-3">
              {loadingDates ? <BookingSkeleton variant="dates" /> : null}
              {!loadingDates && dates.length > 0 ? (
                <DateAvailabilitySelector
                  dates={dates}
                  visibleCount={visibleDateCount}
                  onSelect={(date) => void loadSlots(date)}
                  onShowMore={() => setVisibleDateCount((count) => count + 6)}
                />
              ) : null}
              {!loadingDates && dates.length === 0 ? (
                <p className="rounded-xl border p-4 text-center text-xs" style={{ borderColor: "var(--v2-border)", color: "var(--v2-text-muted)" }}>
                  Não há próximas datas disponíveis para este serviço.
                </p>
              ) : null}
            </div>
          </section>

          {/* Slots */}
          {loadingSlots ? (
            <div className="py-6 text-center text-xs" style={{ color: "var(--v2-text-muted)" }}>
              Buscando horários…
            </div>
          ) : localDate && slots.length > 0 ? (
            <div>
              <span
                className="block text-[11px] font-bold uppercase tracking-wider mb-2"
                style={{ color: "var(--v2-text-tertiary)" }}
              >
                Horários disponíveis em {formatDate(localDate)}
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 font-tabular">
                {slots.map((slot) => {
                  const selected = localTime === slot.startLocalTime;
                  return (
                    <button
                      key={slot.startAtUtc}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setLocalTime(slot.startLocalTime)}
                      className="v2-pressable flex min-h-11 items-center justify-center rounded-xl border text-xs font-semibold transition-all"
                      style={{
                        borderColor: selected ? "var(--v2-accent)" : "var(--v2-border)",
                        backgroundColor: selected ? "var(--v2-accent)" : "var(--v2-surface)",
                        color: selected ? "#fff" : "var(--v2-text-display)",
                      }}
                    >
                      {slot.startLocalTime}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : localDate && !loadingSlots && slots.length === 0 ? (
            <p className="py-4 text-center text-xs" style={{ color: "var(--v2-text-muted)" }}>
              Nenhum horário disponível para esta data. Escolha outro dia.
            </p>
          ) : null}

          {confirmingReschedule ? (
            <div className="rounded-xl border p-4 text-center" style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface-subtle)" }}>
              <p className="text-sm font-semibold" style={{ color: "var(--v2-text-display)" }}>
                Confirmar remarcação?
              </p>
              <p className="mt-1 text-xs" style={{ color: "var(--v2-text-muted)" }}>
                Seu horário atual será trocado por {formatDate(localDate)} · {localTime}.
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => setConfirmingReschedule(false)}
                  className="v2-pressable min-h-11 flex-1 rounded-xl border px-4 text-xs font-semibold"
                  style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text-display)" }}
                >
                  Voltar
                </button>
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => void reschedule()}
                  className="v2-pressable min-h-11 flex-1 rounded-xl px-4 text-xs font-semibold text-white disabled:opacity-40"
                  style={{ backgroundColor: "var(--v2-accent)" }}
                >
                  {mutating ? "Remarcando…" : "Confirmar remarcação"}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={loadingDates || loadingSlots || mutating}
                onClick={() => setMode("ACTIONS")}
                className="v2-pressable min-h-11 rounded-xl border px-5 text-xs font-semibold"
                style={{ borderColor: "var(--v2-border)", backgroundColor: "var(--v2-surface)", color: "var(--v2-text-display)" }}
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={loadingDates || loadingSlots || mutating || !localTime}
                onClick={() => setConfirmingReschedule(true)}
                className="v2-pressable flex-1 min-h-11 rounded-xl px-5 text-xs font-semibold text-white disabled:opacity-40"
                style={{ backgroundColor: "var(--v2-accent)" }}
              >
                Revisar e confirmar
              </button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return day && month && year ? `${day}/${month}/${year}` : value;
}

function message(cause: unknown, fallback: string) {
  return cause instanceof Error ? cause.message : fallback;
}
