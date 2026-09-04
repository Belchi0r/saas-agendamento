import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import type { AppointmentManagementEvent } from "@/application/appointments/appointment-management-repository";
import { customerManagementEligibility } from "@/application/appointments/appointment-management-use-cases";
import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";
import { PublicAppointmentManagementActions } from "@/components/public/appointment-management-actions";
import { formatBrazilianDateTime, formatBrazilianWhatsapp } from "@/components/public/brazilian-whatsapp";
import { loadDeviceAppointment } from "@/delivery/appointments/device-management";
import { managementHandleSchema } from "@/delivery/appointments/appointment-management-input";
import { formatMinorUnits } from "@/shared/money/minor-units";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function ManagedAppointmentPage({ params }: { params: Promise<{ handle: string }> }) {
  const parsed = managementHandleSchema.safeParse((await params).handle);
  if (!parsed.success) notFound();
  const loaded = await loadDeviceAppointment(await cookies(), parsed.data);
  if (!loaded) notFound();
  const { appointment, latestEvent, handle } = loaded;
  const eligibility = customerManagementEligibility(appointment);

  return <main className="mx-auto min-h-screen max-w-xl px-5 py-10 sm:py-16">
    <p className="text-sm font-semibold tracking-[0.08em] text-[var(--accent)] uppercase">Gerenciar agendamento</p>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-semibold">{statusTitle(appointment.status)}</h1>
      <AppointmentStatusIndicator status={appointment.status} />
    </div>
    {latestEvent ? <ManagementNotice event={latestEvent} timezone={appointment.timezone} /> : null}
    <div className="mt-6 border-l-4 border-[var(--accent)] bg-[var(--surface)] p-6">
      <p className="text-2xl font-semibold">{formatDate(appointment.localDate)} às {appointment.localTime}</p>
      <p className="mt-4 font-semibold">{appointment.serviceName}</p>
      <p className="mt-1 text-[var(--muted)]">{appointment.durationMinutes} min · {formatMinorUnits(appointment.priceMinor, appointment.currencyCode)}</p>
      <div className="mt-5 border-t border-[var(--border)] pt-4">
        <p className="text-xs font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Cliente</p>
        <p className="mt-1 font-semibold">{appointment.customerName}</p>
        {appointment.customerWhatsapp ? <p className="mt-1 text-sm text-[var(--muted)]">{formatBrazilianWhatsapp(appointment.customerWhatsapp)}</p> : null}
      </div>
    </div>
    <PublicAppointmentManagementActions handle={handle} version={appointment.version}
      canCancel={eligibility.canCancel} canReschedule={eligibility.canReschedule}
      cancellationMessage={cancellationMessage(appointment.status, eligibility.canCancel, appointment.cancellationEnabled, eligibility.cancellationCutoff, appointment.timezone)} />
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      <Link href="/manage" className="flex min-h-12 items-center justify-center rounded-lg border border-[var(--border)] px-5 font-semibold">Todos neste dispositivo</Link>
      <Link href="/" className="flex min-h-12 items-center justify-center rounded-lg border border-[var(--border)] px-5 font-semibold">Voltar ao início</Link>
    </div>
  </main>;
}

function ManagementNotice({ event, timezone }: Readonly<{ event: AppointmentManagementEvent; timezone: string }>) {
  const actor = event.actorType === "ADMIN" ? "pelo negócio" : "por você";
  return <section aria-live="polite" className="mt-5 border-l-4 border-[var(--accent)] bg-[var(--surface)] p-4">
    <p className="font-semibold">{event.eventType === "CANCELLED" ? `Agendamento cancelado ${actor}` : `Agendamento remarcado ${actor}`}</p>
    {event.eventType === "RESCHEDULED" && event.fromStartAt && event.toStartAt ? <p className="mt-1 text-sm text-[var(--muted)]">
      {formatBrazilianDateTime(event.fromStartAt, timezone)} → {formatBrazilianDateTime(event.toStartAt, timezone)}
    </p> : null}
    {event.reason ? <p className="mt-1 text-sm text-[var(--muted)]">Motivo: {event.reason}</p> : null}
  </section>;
}

function formatDate(value: string) { const [year, month, day] = value.split("-"); return day && month && year ? `${day}/${month}/${year}` : value; }
function statusTitle(status: string) { return ({ CONFIRMED:"Agendamento confirmado", CANCELLED:"Agendamento cancelado", COMPLETED:"Atendimento concluído", NO_SHOW:"Não compareceu" } as Record<string,string>)[status] ?? status; }
function cancellationMessage(status: string, canCancel: boolean, enabled: boolean, cutoff: Date | null, timezone: string) {
  if (status !== "CONFIRMED" || canCancel) return null;
  if (!enabled || !cutoff) return "Este agendamento não pode ser cancelado online.";
  return `O prazo para cancelamento online terminou em ${formatBrazilianDateTime(cutoff, timezone)}.`;
}
