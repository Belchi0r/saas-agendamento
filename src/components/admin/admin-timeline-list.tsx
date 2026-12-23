import Link from "next/link";
import type { OperationalAppointment } from "@/application/agenda/operational-agenda-repository";
import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";

export interface AdminTimelineListProps {
  appointments: readonly OperationalAppointment[];
  nextId: string | null;
  timezone: string;
}

export function AdminTimelineList({
  appointments,
  nextId,
  timezone,
}: AdminTimelineListProps) {
  if (appointments.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm text-[var(--v2-text-muted)]">
          Nenhum cliente agendado para hoje.
        </p>
        <Link
          href="/admin/agenda/novo"
          className="v2-pressable mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-[var(--v2-border)] bg-[var(--v2-surface)] px-4 text-xs font-semibold text-[var(--v2-text-display)] transition-colors hover:bg-[var(--v2-surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
        >
          + Agendar cliente
        </Link>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--v2-border)] border-y border-[var(--v2-border)]">
      {appointments.map((appointment) => {
        const isCancelled = appointment.status === "CANCELLED";
        const isCompleted = appointment.status === "COMPLETED";
        const isNext = appointment.id === nextId;
        const time = formatTime(
          appointment.scheduledStartAt,
          timezone ?? appointment.timezoneSnapshot,
        );

        return (
          <Link
            key={appointment.id}
            href={`/admin/agenda/${appointment.id}`}
            className={`group flex items-center justify-between gap-4 rounded-lg px-1 py-3.5 transition-colors hover:bg-[var(--v2-surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)] ${
              isNext ? "pl-3" : ""
            }`}
            style={
              isNext
                ? { borderLeft: "3px solid var(--v2-accent)", paddingLeft: "12px" }
                : undefined
            }
          >
            <div className="flex min-w-0 items-baseline gap-3">
              {/* Horário */}
              <span
                className={`font-tabular w-12 shrink-0 text-sm font-bold ${
                  isCancelled
                    ? "text-[var(--v2-text-tertiary)]"
                    : "text-[var(--v2-text-display)]"
                }`}
              >
                {time}
              </span>

              {/* Cliente + Serviço */}
              <div className="min-w-0">
                <p
                  className={`truncate text-sm font-medium leading-snug group-hover:text-[var(--v2-accent)] ${
                    isCancelled
                      ? "text-[var(--v2-text-muted)] line-through"
                      : isCompleted
                        ? "text-[var(--v2-text-body)]"
                        : "text-[var(--v2-text-display)]"
                  }`}
                >
                  {appointment.customerName}
                </p>
                <p
                  className={`mt-0.5 truncate text-xs ${
                    isCancelled
                      ? "text-[var(--v2-text-tertiary)]"
                      : "text-[var(--v2-text-muted)]"
                  }`}
                >
                  {appointment.serviceName} · {appointment.durationMinutes} min
                </p>
              </div>
            </div>

            {/* Status */}
            <div className="shrink-0">
              <AppointmentStatusIndicator status={appointment.status} />
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function formatTime(value: Date, timezone: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: timezone,
  }).format(value);
}
