"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type AppointmentActionsProps = Readonly<{
  appointmentId: string;
  version: number;
  hasStarted: boolean;
  customerWhatsapp?: string;
}>;

export function AppointmentActions({
  appointmentId,
  version,
  hasStarted,
  customerWhatsapp,
}: AppointmentActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"ACTIONS" | "NO_SHOW_CONFIRM" | "CANCEL" | "RESCHEDULE">("ACTIONS");
  const [reason, setReason] = useState("");
  const [localDate, setLocalDate] = useState("");
  const [localTime, setLocalTime] = useState("");
  const [slots, setSlots] = useState<Array<{ startLocalTime: string; startAtUtc: string }>>([]);
  const [confirmingReschedule, setConfirmingReschedule] = useState(false);

  async function transition(action: "complete" | "no-show") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, expectedVersion: version }),
      });
      const body = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        throw new Error(body.error?.message ?? "Não foi possível atualizar o agendamento.");
      }
      setMode("ACTIONS");
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/appointments/${appointmentId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedVersion: version,
          reason: reason.trim() || null,
        }),
      });
      const result = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        throw new Error(result.error?.message ?? "Não foi possível atualizar o agendamento.");
      }
      setMode("ACTIONS");
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function loadSlots(date: string) {
    setLocalDate(date);
    setLocalTime("");
    setConfirmingReschedule(false);
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/appointments/${appointmentId}/reschedule/availability?localDate=${encodeURIComponent(date)}`,
        { cache: "no-store" },
      );
      const body = (await response.json()) as {
        availability?: { slots: Array<{ startLocalTime: string; startAtUtc: string }> };
        error?: { message?: string };
      };
      if (!response.ok || !body.availability) {
        throw new Error(body.error?.message ?? "Não foi possível buscar horários disponíveis.");
      }
      setSlots(body.availability.slots);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function reschedule() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/appointments/${appointmentId}/reschedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedVersion: version,
          localDate,
          localTime,
        }),
      });
      const result = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        throw new Error(result.error?.message ?? "Não foi possível atualizar o agendamento.");
      }
      setMode("ACTIONS");
      router.refresh();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  const cleanWhatsapp = customerWhatsapp ? customerWhatsapp.replace(/\D/g, "") : "";
  const waUrl = cleanWhatsapp ? `https://wa.me/${cleanWhatsapp}` : null;

  return (
    <div className="space-y-6">
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-[var(--v2-danger)]/30 bg-[var(--v2-danger)]/10 p-3.5 text-xs text-[var(--v2-danger)]"
        >
          {error}
        </div>
      ) : null}

      {/* Main Operational Actions Bar */}
      {mode === "ACTIONS" ? (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-[var(--v2-border)]">
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="v2-pressable inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--v2-border)] bg-white px-4 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)] transition-colors"
            >
              <span>Conversar no WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <div />
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            {!hasStarted ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setError("");
                  setMode("RESCHEDULE");
                }}
                className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--v2-border)] bg-white px-4 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)] transition-colors disabled:opacity-60"
              >
                Remarcar horário
              </button>
            ) : null}

            {hasStarted ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setError("");
                  setMode("NO_SHOW_CONFIRM");
                }}
                className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--v2-warning)]/30 bg-transparent px-4 text-xs font-semibold text-[var(--v2-warning)] hover:bg-[var(--v2-warning)]/10 transition-colors disabled:opacity-60"
              >
                Não compareceu
              </button>
            ) : null}

            <button
              type="button"
              disabled={busy || !hasStarted}
              onClick={() => void transition("complete")}
              className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-5 text-xs font-bold text-white shadow-sm hover:bg-[var(--v2-accent-hover)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {busy ? "Salvando…" : "Concluir atendimento"}
            </button>
          </div>

          {!hasStarted ? (
            <p className="w-full text-right text-[11px] text-[var(--v2-text-muted)]">
              Conclusão e não comparecimento ficam disponíveis no horário de início.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Defensive Inline Confirmation for "Não compareceu" */}
      {mode === "NO_SHOW_CONFIRM" ? (
        <div className="rounded-2xl border border-[var(--v2-warning)]/30 bg-[var(--v2-warning)]/5 p-5 space-y-3">
          <h3 className="text-sm font-bold text-[var(--v2-text-display)]">
            Confirmar que o cliente não compareceu?
          </h3>
          <p className="text-xs text-[var(--v2-text-muted)]">
            Registra que o cliente não compareceu ao atendimento agendado.
          </p>
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setError("");
                setMode("ACTIONS");
              }}
              className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--v2-border)] bg-white px-4 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
            >
              Voltar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void transition("no-show")}
              className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--v2-warning)] px-5 text-xs font-bold text-white hover:opacity-90 transition-colors disabled:opacity-60"
            >
              {busy ? "Salvando…" : "Sim, não compareceu"}
            </button>
          </div>
        </div>
      ) : null}

      {/* Inline Reschedule Panel */}
      {mode === "RESCHEDULE" ? (
        <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[var(--v2-text-display)]">
              Remarcar horário
            </h3>
            <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
              O horário atual continua reservado até a confirmação da remarcação.
            </p>
          </div>

          <div>
            <label htmlFor="reschedule-date" className="block text-xs font-semibold text-[var(--v2-text-display)] mb-1.5">
              Nova data
            </label>
            <input
              id="reschedule-date"
              type="date"
              value={localDate}
              onChange={(event) => void loadSlots(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--v2-border)] bg-[var(--v2-canvas)] px-3 text-xs text-[var(--v2-text-display)] focus:outline-none focus:border-[var(--v2-accent)]"
            />
          </div>

          {busy && localDate && slots.length === 0 ? (
            <p className="text-xs text-[var(--v2-text-muted)]">Buscando horários…</p>
          ) : null}

          {localDate && !busy && slots.length === 0 ? (
            <p className="text-xs text-[var(--v2-text-muted)]">
              Nenhum horário disponível nesta data. Escolha outra data.
            </p>
          ) : null}

          {slots.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-[var(--v2-text-display)] mb-2">
                Horários disponíveis
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot.startAtUtc}
                    type="button"
                    aria-pressed={localTime === slot.startLocalTime}
                    onClick={() => {
                      setLocalTime(slot.startLocalTime);
                      setConfirmingReschedule(false);
                    }}
                    className={`min-h-11 rounded-xl border text-xs font-tabular font-semibold transition-colors ${
                      localTime === slot.startLocalTime
                        ? "border-[var(--v2-accent)] bg-[var(--v2-accent)] text-white shadow-sm"
                        : "border-[var(--v2-border)] bg-white text-[var(--v2-text-display)] hover:border-[var(--v2-border-hover)] hover:bg-[var(--v2-surface-subtle)]"
                    }`}
                  >
                    {slot.startLocalTime}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {confirmingReschedule && localTime ? (
            <div className="rounded-xl border border-[var(--v2-border)] bg-[var(--v2-surface-subtle)] p-4 space-y-2">
              <p className="text-xs font-bold text-[var(--v2-text-display)]">
                Confirmar remarcação?
              </p>
              <p className="text-xs text-[var(--v2-text-muted)]">
                O atendimento será transferido para{" "}
                <strong className="text-[var(--v2-text-display)]">
                  {formatDate(localDate)} às {localTime}
                </strong>
                .
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setError("");
                setMode("ACTIONS");
              }}
              className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--v2-border)] bg-white px-4 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
            >
              Voltar
            </button>

            {!confirmingReschedule ? (
              <button
                type="button"
                disabled={busy || !localTime}
                onClick={() => setConfirmingReschedule(true)}
                className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-5 text-xs font-bold text-white hover:bg-[var(--v2-accent-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Revisar e confirmar
              </button>
            ) : (
              <button
                type="button"
                disabled={busy || !localTime}
                onClick={() => void reschedule()}
                className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--v2-accent)] px-5 text-xs font-bold text-white hover:bg-[var(--v2-accent-hover)] transition-colors disabled:opacity-50"
              >
                {busy ? "Salvando…" : "Confirmar remarcação"}
              </button>
            )}
          </div>
        </div>
      ) : null}

      {/* Distinct Danger Zone for Cancellation */}
      {!hasStarted && mode !== "CANCEL" ? (
        <section
          className="pt-6 border-t border-[var(--v2-border)] flex flex-wrap items-center justify-between gap-4"
          aria-label="Zona de cancelamento"
        >
          <div>
            <h3 className="text-sm font-semibold text-[var(--v2-text-display)]">
              Cancelar este atendimento
            </h3>
            <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
              Ao cancelar, o agendamento será cancelado e o horário liberado na agenda.
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setError("");
              setMode("CANCEL");
            }}
            className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--v2-danger)]/30 px-4 text-xs font-semibold text-[var(--v2-danger)] hover:bg-[var(--v2-danger)]/10 transition-colors disabled:opacity-60"
          >
            Cancelar agendamento
          </button>
        </section>
      ) : !hasStarted ? (
        <div className="rounded-2xl border border-[var(--v2-danger)]/30 bg-[var(--v2-danger)]/5 p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[var(--v2-text-display)]">
              Confirmar cancelamento
            </h3>
            <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
              Ao cancelar, o agendamento será cancelado e o horário liberado na agenda.
            </p>
          </div>

          <div>
            <label htmlFor="cancel-reason" className="block text-xs font-semibold text-[var(--v2-text-display)] mb-1.5">
              Motivo (opcional)
            </label>
            <textarea
              id="cancel-reason"
              rows={3}
              value={reason}
              maxLength={240}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Ex: Pedido do cliente, imprevisto pessoal…"
              className="w-full rounded-xl border border-[var(--v2-border)] bg-white p-3 text-xs text-[var(--v2-text-display)] focus:outline-none focus:border-[var(--v2-accent)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setError("");
                setMode("ACTIONS");
              }}
              className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--v2-border)] bg-white px-4 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)]"
            >
              Manter agendamento
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void cancel()}
              className="v2-pressable inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--v2-danger)] px-5 text-xs font-bold text-white hover:opacity-90 transition-colors disabled:opacity-60"
            >
              {busy ? "Cancelando…" : "Cancelar agendamento"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return day && month && year ? `${day}/${month}/${year}` : value;
}

function errorMessage(cause: unknown) {
  return cause instanceof Error ? cause.message : "Não foi possível atualizar o agendamento.";
}
