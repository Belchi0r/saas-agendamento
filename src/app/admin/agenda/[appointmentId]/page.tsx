import { notFound } from "next/navigation";
import type { AppointmentEventView, OperationalAppointment } from "@/application/agenda/operational-agenda-repository";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AppointmentActions } from "@/components/admin/appointment-actions";
import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";
import { hasAppointmentStarted } from "@/application/agenda/operational-agenda-use-cases";
import { formatBrazilianDateTime, formatBrazilianWhatsapp, formatLocalDateTime } from "@/components/public/brazilian-whatsapp";
import { appointmentIdSchema } from "@/delivery/agenda/operational-input";
import { loadOperationalPageContext } from "@/delivery/admin/operational-page";
import { formatMinorUnits } from "@/shared/money/minor-units";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AppointmentPage({ params }: { params: Promise<{ appointmentId: string }> }) {
  const parsed = appointmentIdSchema.safeParse((await params).appointmentId);
  if (!parsed.success) notFound();
  const context = await loadOperationalPageContext();
  const appointment = await context.agenda.findAppointment(parsed.data);
  if (!appointment) notFound();
  const timezone = context.business.timezone ?? "UTC";
  const latestManagementEvent = appointment.events.findLast((event) => event.eventType === "CANCELLED" || event.eventType === "RESCHEDULED");
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-7 sm:px-8 sm:py-10">
      <AdminPageHeader businessName={context.business.publicName} title="Detalhes" active="agenda" />
      <section className="mt-6">
        <AppointmentStatusIndicator status={appointment.status} />
        <h2 className="mt-2 text-2xl font-semibold">{appointment.customerName}</h2>
        <a href={`https://wa.me/${appointment.customerWhatsapp.slice(1)}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center text-[var(--accent)] underline underline-offset-4">Chamar no WhatsApp</a>
        {latestManagementEvent ? <AdminManagementNotice appointment={appointment} event={latestManagementEvent} businessName={context.business.publicName ?? "o negócio"} timezone={timezone} /> : null}
        <dl className="mt-5 grid gap-4 border-y border-[var(--border)] py-5 sm:grid-cols-2">
          <Item label="WhatsApp" value={formatBrazilianWhatsapp(appointment.customerWhatsapp)} />
          <Item label="Serviço" value={appointment.serviceName} />
          <Item label="Data e hora" value={formatLocalDateTime(appointment.localDateSnapshot, appointment.localTimeSnapshot)} />
          <Item label="Duração" value={`${appointment.durationMinutes} min`} />
          <Item label="Preço" value={formatMinorUnits(appointment.priceMinor, appointment.currencyCode)} />
          <Item label="Origem" value={appointment.origin === "ADMIN" ? "Agenda administrativa" : "Agendamento público"} />
        </dl>
        <h2 className="mt-6 text-lg font-semibold">Histórico</h2>
        <ol className="mt-3 space-y-3 text-sm text-[var(--muted)]">{appointment.events.map((event, index) => <li key={`${event.occurredAt.toISOString()}-${index}`} className="border-l-2 border-[var(--border)] pl-3">
          <strong className="text-[var(--foreground)]">{eventLabel(event.eventType)}</strong> · {actorLabel(event.actorType)} · {formatBrazilianDateTime(event.occurredAt, timezone)}
          {event.eventType === "RESCHEDULED" && event.fromStartAt && event.toStartAt ? <span className="mt-1 block">{formatBrazilianDateTime(event.fromStartAt, timezone)} → {formatBrazilianDateTime(event.toStartAt, timezone)}</span> : null}
          {event.reason ? <span className="mt-1 block">Motivo: {event.reason}</span> : null}
        </li>)}</ol>
        {appointment.status === "CONFIRMED" ? <AppointmentActions appointmentId={appointment.id} version={appointment.version} hasStarted={hasAppointmentStarted(appointment.scheduledStartAt)} /> : null}
      </section>
    </main>
  );
}

function Item({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs font-semibold tracking-[0.06em] text-[var(--muted)] uppercase">{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>; }
function eventLabel(value: string) { return ({ CREATED: "Agendamento criado", COMPLETED: "Atendimento concluído", NO_SHOW: "Não compareceu", CANCELLED: "Agendamento cancelado", RESCHEDULED: "Agendamento remarcado" } as Record<string,string>)[value] ?? value; }
function actorLabel(value: string) { return value === "ADMIN" ? "por você" : value === "CUSTOMER_TOKEN" ? "pelo cliente" : "pelo sistema"; }

function AdminManagementNotice({ appointment, event, businessName, timezone }: Readonly<{
  appointment: OperationalAppointment; event: AppointmentEventView; businessName: string; timezone: string;
}>) {
  const action = event.eventType === "CANCELLED" ? "cancelado" : "remarcado";
  const actor = event.actorType === "ADMIN" ? "por você" : "pelo cliente";
  const message = event.eventType === "CANCELLED"
    ? `Olá, ${appointment.customerName}. Seu agendamento de ${appointment.serviceName} em ${formatBrazilianDateTime(appointment.scheduledStartAt, timezone)} foi cancelado por ${businessName}.`
    : `Olá, ${appointment.customerName}. Seu agendamento de ${appointment.serviceName} foi remarcado de ${event.fromStartAt ? formatBrazilianDateTime(event.fromStartAt, timezone) : "outro horário"} para ${event.toStartAt ? formatBrazilianDateTime(event.toStartAt, timezone) : formatBrazilianDateTime(appointment.scheduledStartAt, timezone)}.`;
  return <section aria-live="polite" className="mt-5 border-l-4 border-[var(--accent)] bg-[var(--surface)] p-4">
    <p className="font-semibold">Agendamento {action} {actor}</p>
    {event.eventType === "RESCHEDULED" && event.fromStartAt && event.toStartAt ? <p className="mt-1 text-sm text-[var(--muted)]">{formatBrazilianDateTime(event.fromStartAt, timezone)} → {formatBrazilianDateTime(event.toStartAt, timezone)}</p> : null}
    {event.reason ? <p className="mt-1 text-sm text-[var(--muted)]">Motivo: {event.reason}</p> : null}
    <a href={`https://wa.me/${appointment.customerWhatsapp.slice(1)}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold text-[var(--accent)] underline underline-offset-4">Avisar cliente no WhatsApp</a>
  </section>;
}
