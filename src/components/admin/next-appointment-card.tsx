"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { OperationalAppointment } from "@/application/agenda/operational-agenda-repository";
import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";
import { formatMinorUnits } from "@/shared/money/minor-units";

export interface NextAppointmentCardProps {
  appointment: OperationalAppointment;
  hasStarted: boolean;
  timezone: string;
}

export function NextAppointmentCard({
  appointment,
  hasStarted,
  timezone,
}: NextAppointmentCardProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmingNoShow, setConfirmingNoShow] = useState(false);

  const whatsappHref = `https://wa.me/${appointment.customerWhatsapp.replace(/\D/g, "")}`;

  const time = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: timezone,
  }).format(appointment.scheduledStartAt);

  async function transition(action: "complete" | "no-show") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/appointments/${appointment.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            expectedVersion: appointment.version,
          }),
        },
      );
      const body = (await response.json()) as {
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(
          body.error?.message ?? "Não foi possível atualizar o atendimento.",
        );
      }
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível atualizar o atendimento.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-5 sm:p-6"
      style={{ boxShadow: "0 4px 24px -4px rgba(18,18,16,0.06)" }}
    >
      {/* Horário + Status */}
      <div className="flex items-start justify-between gap-3">
        <span className="font-tabular text-5xl font-extrabold leading-none tracking-tight text-[var(--v2-text-display)] sm:text-6xl">
          {time}
        </span>
        <div className="text-right">
          <AppointmentStatusIndicator status={appointment.status} />
          {appointment.status === "CONFIRMED" && hasStarted ? (
            <p className="mt-2 text-[11px] font-semibold text-[var(--v2-warning)]">
              Aguardando fechamento
            </p>
          ) : null}
        </div>
      </div>

      {/* Cliente + Serviço */}
      <div className="mt-4">
        <Link
          href={`/admin/agenda/${appointment.id}`}
          className="inline-block max-w-full break-words text-xl font-bold tracking-tight text-[var(--v2-text-display)] transition-colors hover:text-[var(--v2-accent)]"
        >
          {appointment.customerName} →
        </Link>
        <p className="mt-0.5 text-xs text-[var(--v2-text-muted)]">
          {appointment.serviceName} · {appointment.durationMinutes} min ·{" "}
          {formatMinorUnits(appointment.priceMinor, appointment.currencyCode)}
        </p>
      </div>

      {/* Cluster de ações */}
      <div className="mt-6 space-y-3 border-t border-[var(--v2-border)] pt-4">
        {!hasStarted && (
          <p className="text-xs text-[var(--v2-text-muted)]">
            Ações disponíveis no horário de início.
          </p>
        )}

        {error && (
          <p role="alert" className="text-xs text-[var(--v2-danger)]">
            {error}
          </p>
        )}

        {/* Linha 1: WhatsApp (utilitária) + Concluir (primária) */}
        <div className="flex items-center gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            aria-label={`Abrir WhatsApp de ${appointment.customerName}`}
            className="v2-pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--v2-border)] px-3.5 text-xs font-semibold text-[var(--v2-text-display)] hover:bg-[var(--v2-surface-subtle)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
          >
            WhatsApp
            <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            disabled={busy || !hasStarted}
            onClick={() => void transition("complete")}
            aria-label="Concluir atendimento"
            className="v2-pressable inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[var(--v2-accent)] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[var(--v2-accent-hover)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
          >
            {busy ? "Aguarde…" : "Concluir atendimento"}
          </button>
        </div>

        {/* Linha 2: Não compareceu — separada fisicamente */}
        {confirmingNoShow ? (
          <div className="rounded-lg border border-[var(--v2-border)] bg-[var(--v2-surface-subtle)] p-3">
            <p className="text-xs font-semibold text-[var(--v2-text-display)]">
              Confirmar: cliente não compareceu?
            </p>
            <p className="mt-0.5 text-xs text-[var(--v2-text-muted)]">
              O atendimento será marcado como não comparecimento.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmingNoShow(false)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[var(--v2-border)] px-3 text-xs font-semibold transition-colors hover:bg-[var(--v2-surface-active)] focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void transition("no-show")}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[var(--v2-warning,#996417)] px-3 text-xs font-bold text-white transition-colors disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
              >
                {busy ? "Aguarde…" : "Confirmar"}
              </button>
            </div>
          </div>
        ) : (
          <div
            className="flex items-center justify-between border-t border-[var(--v2-border)] pt-2 text-xs"
            style={{ borderTopStyle: "dashed" }}
          >
            <Link
              href={`/admin/agenda/${appointment.id}`}
              className="text-[11px] text-[var(--v2-text-muted)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
            >
              Ver detalhes
            </Link>
            {hasStarted && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmingNoShow(true)}
                className="text-[11px] font-medium text-[var(--v2-warning,#996417)] hover:underline disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
              >
                Não compareceu
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
