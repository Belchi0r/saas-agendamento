import Link from "next/link";
import {
  findNextOperationalAppointment,
  hasAppointmentStarted,
  listOperationalDay,
  todayInBusinessTimezone,
} from "@/application/agenda/operational-agenda-use-cases";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";
import { formatMinorUnits } from "@/shared/money/minor-units";
import { AdminTimelineList } from "@/components/admin/admin-timeline-list";
import { NextAppointmentCard } from "@/components/admin/next-appointment-card";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function TodayPage() {
  const context = await loadOperationalPageContext();
  const timezone = context.business.timezone ?? "UTC";
  const today = todayInBusinessTimezone(timezone);
  const appointments = await listOperationalDay(context.agenda, today, timezone);
  const next = findNextOperationalAppointment(appointments);
  const hasStarted = next ? hasAppointmentStarted(next.scheduledStartAt) : false;

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "COMPLETED",
  ).length;
  const completedValue = appointments
    .filter((appointment) => appointment.status === "COMPLETED")
    .reduce((sum, appointment) => sum + appointment.priceMinor, 0);
  const totalCount = appointments.length;

  const currencyCode =
    appointments.find((a) => a.currencyCode)?.currencyCode ?? "BRL";

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-10 pt-6 sm:px-8 sm:pt-10">
      {/* Cabeçalho */}
      <header className="flex items-start justify-between gap-4 border-b border-[var(--v2-border)] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--v2-accent)]">
            {context.business.publicName ?? "Área administrativa"}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--v2-text-display)] sm:text-3xl">
            Hoje
          </h1>
          <p className="mt-1 text-sm text-[var(--v2-text-muted)]">
            {formatLongDate(today)}
          </p>
          {totalCount > 0 && (
            <p className="mt-1.5 text-xs text-[var(--v2-text-tertiary)]">
              {totalCount === 1
                ? "1 atendimento hoje"
                : `${totalCount} atendimentos hoje`}
              {completedCount > 0 && (
                <>
                  {" · "}
                  Valor dos serviços concluídos: {formatMinorUnits(
                    completedValue,
                    currencyCode,
                  )}
                </>
              )}
            </p>
          )}
        </div>

        <Link
          href="/admin/agenda/novo"
          className="v2-pressable inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--v2-border)] bg-[var(--v2-surface)] px-4 text-xs font-semibold text-[var(--v2-text-display)] transition-colors hover:bg-[var(--v2-surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
        >
          + Agendar cliente
        </Link>
      </header>

      {/* Layout principal */}
      {appointments.length === 0 ? (
        // Empty state
        <div className="mt-16 text-center">
          <p className="text-base font-medium text-[var(--v2-text-display)]">
            Nenhum cliente no calendário de hoje.
          </p>
          <p className="mt-1 text-sm text-[var(--v2-text-muted)]">
            Agende pelo painel ou aguarde novos pedidos.
          </p>
          <Link
            href="/admin/agenda/novo"
            className="v2-pressable mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[var(--v2-accent)] px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--v2-accent-hover)] focus-visible:outline-2 focus-visible:outline-[var(--v2-accent)]"
          >
            + Agendar cliente
          </Link>
        </div>
      ) : (
        <div className="mt-8 lg:grid lg:grid-cols-12 lg:gap-12">
          {/* Coluna esquerda: próximo atendimento */}
          <section
            className="mb-8 lg:col-span-5 lg:mb-0"
            aria-label="Próximo atendimento"
          >
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--v2-accent)]">
              Próximo
            </p>
            {next ? (
              <NextAppointmentCard
                appointment={next}
                hasStarted={hasStarted}
                timezone={timezone}
              />
            ) : (
              <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-6 text-center">
                <p className="text-sm text-[var(--v2-text-muted)]">
                  Nenhum atendimento pendente.
                </p>
              </div>
            )}
          </section>

          {/* Coluna direita: cronograma do dia */}
          <section className="lg:col-span-7" aria-label="Cronograma do dia">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--v2-text-tertiary)]">
              Dia
            </p>
            <AdminTimelineList
              appointments={appointments}
              nextId={next?.id ?? null}
              timezone={timezone}
            />
          </section>
        </div>
      )}
    </main>
  );
}

function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}
