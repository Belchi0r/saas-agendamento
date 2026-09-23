import Link from "next/link";
import { notFound } from "next/navigation";
import type { AppointmentEventView, OperationalAppointment } from "@/application/agenda/operational-agenda-repository";
import { AppointmentActions } from "@/components/admin/appointment-actions";
import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";
import { hasAppointmentStarted } from "@/application/agenda/operational-agenda-use-cases";
import {
  formatBrazilianDateTime,
  formatBrazilianWhatsapp,
  formatLocalDateTime,
} from "@/components/public/brazilian-whatsapp";
import { appointmentIdSchema } from "@/delivery/agenda/operational-input";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";
import { formatMinorUnits } from "@/shared/money/minor-units";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AppointmentDetailPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const parsed = appointmentIdSchema.safeParse((await params).appointmentId);
  if (!parsed.success) notFound();

  const context = await loadOperationalPageContext();
  const appointment = await context.agenda.findAppointment(parsed.data);
  if (!appointment) notFound();

  const timezone = context.business.timezone ?? "UTC";
  const awaitingClosure = appointment.status === "CONFIRMED" && hasAppointmentStarted(appointment.scheduledStartAt);
  const latestManagementEvent = appointment.events.findLast(
    (event) => event.eventType === "CANCELLED" || event.eventType === "RESCHEDULED",
  );

  const cleanWhatsapp = appointment.customerWhatsapp.replace(/\D/g, "");
  const waUrl = cleanWhatsapp ? `https://wa.me/${cleanWhatsapp}` : null;

  return (
    <main className="mx-auto max-w-4xl px-4 pt-6 pb-24 sm:px-8 sm:pt-10">
      {/* Breadcrumb Navigation */}
      <div className="mb-4 flex items-center gap-2 text-xs text-[var(--v2-text-muted)]">
        <Link
          href={`/admin/agenda?date=${appointment.localDateSnapshot}`}
          className="hover:text-[var(--v2-text-display)] transition-colors inline-flex items-center gap-1"
        >
          <span aria-hidden="true">←</span>
          <span>Voltar para a Agenda</span>
        </Link>
      </div>

      {/* Main Appointment Operational Card */}
      <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-6 sm:p-8 shadow-[0_4px_24px_-4px_rgba(18,18,16,0.05)]">
        {/* Top Header: Customer info & Status badge */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-[0.22em] text-[var(--v2-text-tertiary)] uppercase block">
              {appointment.origin === "ADMIN" ? "Agenda administrativa" : "Agendamento público"}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--v2-text-display)]">
              {appointment.customerName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--v2-text-muted)] font-tabular">
              <span>{formatBrazilianWhatsapp(appointment.customerWhatsapp)}</span>
              {waUrl ? (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--v2-accent)] hover:underline inline-flex items-center gap-0.5 font-medium"
                  >
                    <span>WhatsApp</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </>
              ) : null}
            </div>
          </div>

          <div className="shrink-0 pt-0.5">
            <AppointmentStatusIndicator status={appointment.status} />
            {awaitingClosure ? (
              <p className="mt-2 text-right text-[11px] font-semibold text-[var(--v2-warning)]">
                Aguardando fechamento
              </p>
            ) : null}
          </div>
        </div>

        {/* Time, Service & Price Details */}
        <div className="mt-6 pt-6 border-t border-[var(--v2-border)] grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
              Data e Horário
            </span>
            <p className="text-base sm:text-lg font-extrabold text-[var(--v2-text-display)] font-tabular mt-0.5">
              {formatLongDate(appointment.localDateSnapshot, appointment.localTimeSnapshot)}
            </p>
            <p className="text-xs text-[var(--v2-text-muted)] mt-0.5">
              {appointment.serviceName} · {appointment.durationMinutes} min
            </p>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--v2-text-tertiary)] block">
              Valor do Serviço
            </span>
            <p className="text-base sm:text-lg font-extrabold text-[var(--v2-text-display)] font-tabular mt-0.5">
              {formatMinorUnits(appointment.priceMinor, appointment.currencyCode)}
            </p>
          </div>
        </div>

        {/* Notice for Cancelled/Rescheduled Management Event */}
        {latestManagementEvent ? (
          <AdminManagementNotice
            appointment={appointment}
            event={latestManagementEvent}
            businessName={context.business.publicName ?? "o estabelecimento"}
            timezone={timezone}
          />
        ) : null}

        {/* Operational Actions */}
        {appointment.status === "CONFIRMED" ? (
          <div className="mt-6">
            <AppointmentActions
              appointmentId={appointment.id}
              version={appointment.version}
              hasStarted={hasAppointmentStarted(appointment.scheduledStartAt)}
              customerWhatsapp={appointment.customerWhatsapp}
            />
          </div>
        ) : (
          <div className="mt-6 pt-6 border-t border-[var(--v2-border)] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--v2-text-muted)]">
              {appointment.status === "COMPLETED" && "Atendimento concluído. Nenhuma ação pendente."}
              {appointment.status === "CANCELLED" && "Agendamento cancelado. O horário foi liberado."}
              {appointment.status === "NO_SHOW" && "Cliente marcado como não compareceu."}
            </p>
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
            ) : null}
          </div>
        )}
      </div>

      {/* History and Audit Trail */}
      <section className="mt-8" aria-label="Histórico do agendamento">
        <h2 className="text-xs font-bold tracking-wider uppercase text-[var(--v2-text-tertiary)] mb-3">
          Histórico do agendamento
        </h2>

        <div className="rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface)] p-5 sm:p-6 space-y-3.5">
          {appointment.events.length === 0 ? (
            <p className="text-xs text-[var(--v2-text-muted)]">Nenhum evento registrado.</p>
          ) : (
            appointment.events.map((event, index) => (
              <div
                key={`${event.occurredAt.toISOString()}-${index}`}
                className="flex items-start gap-3 text-xs"
              >
                <span
                  className="h-2 w-2 rounded-full bg-[var(--v2-accent)] mt-1.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <p className="font-semibold text-[var(--v2-text-display)]">
                      {eventLabel(event.eventType)}
                    </p>
                    <span className="text-[11px] text-[var(--v2-text-tertiary)] font-tabular">
                      {formatBrazilianDateTime(event.occurredAt, timezone)}
                    </span>
                  </div>
                  {event.eventType === "RESCHEDULED" && event.fromStartAt && event.toStartAt ? (
                    <p className="mt-0.5 text-[var(--v2-text-muted)] font-tabular">
                      {formatBrazilianDateTime(event.fromStartAt, timezone)} →{" "}
                      {formatBrazilianDateTime(event.toStartAt, timezone)}
                    </p>
                  ) : null}
                  {event.reason ? (
                    <p className="mt-0.5 text-[var(--v2-text-muted)]">
                      Motivo: {event.reason}
                    </p>
                  ) : null}
                  <span className="inline-block mt-1 text-[10px] font-semibold text-[var(--v2-text-tertiary)] bg-[var(--v2-surface-subtle)] px-2 py-0.5 rounded">
                    {actorLabel(event.actorType)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

function formatLongDate(localDate: string, localTime: string): string {
  try {
    const [year, month, day] = localDate.split("-").map(Number);
    if (year && month && day) {
      const d = new Date(year, month - 1, day);
      const dayName = new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(d);
      const capitalized = dayName.charAt(0).toUpperCase() + dayName.slice(1);
      const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(d);
      return `${capitalized}, ${String(day).padStart(2, "0")} de ${monthName} às ${localTime.slice(0, 5)}`;
    }
  } catch {}
  return formatLocalDateTime(localDate, localTime);
}

function eventLabel(value: string) {
  return (
    ({
      CREATED: "Agendamento criado",
      COMPLETED: "Atendimento concluído",
      NO_SHOW: "Não compareceu",
      CANCELLED: "Agendamento cancelado",
      RESCHEDULED: "Agendamento remarcado",
    } as Record<string, string>)[value] ?? value
  );
}

function actorLabel(value: string) {
  return value === "ADMIN"
    ? "por você"
    : value === "CUSTOMER_TOKEN" || value === "CUSTOMER"
      ? "pelo cliente"
      : "pelo sistema";
}

function AdminManagementNotice({
  appointment,
  event,
  businessName,
  timezone,
}: Readonly<{
  appointment: OperationalAppointment;
  event: AppointmentEventView;
  businessName: string;
  timezone: string;
}>) {
  const action = event.eventType === "CANCELLED" ? "cancelado" : "remarcado";
  const actor = event.actorType === "ADMIN" ? "por você" : "pelo cliente";
  const message =
    event.eventType === "CANCELLED"
      ? `Olá, ${appointment.customerName}. Seu agendamento de ${appointment.serviceName} em ${formatBrazilianDateTime(
          appointment.scheduledStartAt,
          timezone,
        )} foi cancelado por ${businessName}.`
      : `Olá, ${appointment.customerName}. Seu agendamento de ${appointment.serviceName} foi remarcado de ${
          event.fromStartAt
            ? formatBrazilianDateTime(event.fromStartAt, timezone)
            : "outro horário"
        } para ${
          event.toStartAt
            ? formatBrazilianDateTime(event.toStartAt, timezone)
            : formatBrazilianDateTime(appointment.scheduledStartAt, timezone)
        }.`;

  const cleanWhatsapp = appointment.customerWhatsapp.replace(/\D/g, "");
  const waUrl = cleanWhatsapp
    ? `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(message)}`
    : null;

  return (
    <section
      aria-live="polite"
      className="mt-6 rounded-2xl border border-[var(--v2-border)] bg-[var(--v2-surface-subtle)] p-4 sm:p-5 space-y-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[var(--v2-text-display)]">
          Agendamento {action} {actor}
        </p>
        <span className="text-[11px] text-[var(--v2-text-tertiary)] font-tabular">
          {formatBrazilianDateTime(event.occurredAt, timezone)}
        </span>
      </div>

      {event.eventType === "RESCHEDULED" && event.fromStartAt && event.toStartAt ? (
        <p className="text-xs text-[var(--v2-text-muted)] font-tabular">
          {formatBrazilianDateTime(event.fromStartAt, timezone)} →{" "}
          {formatBrazilianDateTime(event.toStartAt, timezone)}
        </p>
      ) : null}

      {event.reason ? (
        <p className="text-xs text-[var(--v2-text-muted)]">Motivo: {event.reason}</p>
      ) : null}

      {waUrl ? (
        <div className="pt-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="v2-pressable inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--v2-border)] bg-white px-4 text-xs font-semibold text-[var(--v2-accent)] hover:bg-[var(--v2-surface)] transition-colors"
          >
            <span>Avisar cliente no WhatsApp</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      ) : null}
    </section>
  );
}
