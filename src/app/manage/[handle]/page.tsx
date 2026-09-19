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

  const isCancelled = appointment.status === "CANCELLED";
  const isCompleted = appointment.status === "COMPLETED" || appointment.status === "NO_SHOW";
  const isActive = appointment.status === "CONFIRMED";

  // Format monumental date: QUINTA-FEIRA · 03 SETEMBRO
  const monumentalDate = formatMonumentalDate(appointment.localDate);

  return (
    <main
      style={{ minHeight: "100vh", backgroundColor: "var(--v2-canvas)" }}
    >
      <div className="mx-auto max-w-lg px-5 pt-10 pb-24 sm:pt-16 sm:pb-32">

        {/* Kicker & Status Badge */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <span
            className="font-bold uppercase"
            style={{ fontSize: "11px", letterSpacing: "0.24em", color: "var(--v2-text-tertiary)" }}
          >
            Gerenciar agendamento
          </span>
          <AppointmentStatusIndicator status={appointment.status} />
        </div>

        {/* Status Title as Main Heading */}
        <h1
          className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight"
          style={{ color: "var(--v2-text-display)" }}
        >
          {statusTitle(appointment.status)}
        </h1>

        <p className="mt-1 text-sm font-normal" style={{ color: "var(--v2-text-muted)" }}>
          {isCancelled
            ? "O horário foi liberado no estabelecimento."
            : isCompleted
              ? "Atendimento registrado no histórico."
              : "Apresente-se no endereço no horário marcado com pontualidade."}
        </p>

        {/* ── STATUS NOTICE (barber-change / customer event) ───────────────── */}
        {latestEvent ? (
          <ManagementNotice event={latestEvent} timezone={appointment.timezone} />
        ) : null}

        {/* ── MONUMENTAL DATE EDITORIAL (P0) ─────────────────────────────── */}
        <section aria-label="Data e horário do agendamento" className="mt-8 text-center sm:text-left">
          {/* Weekday · Day Month */}
          <p
            className="font-bold uppercase tracking-widest"
            style={{ fontSize: "clamp(0.75rem, 3vw, 0.875rem)", letterSpacing: "0.22em", color: "var(--v2-accent)" }}
          >
            {monumentalDate.weekday} · {monumentalDate.day} {monumentalDate.month}
          </p>

          {/* Monumental time */}
          <p
            className="font-extrabold font-tabular tracking-tighter leading-none mt-2"
            style={{
              fontSize: "clamp(4.5rem, 20vw, 7.5rem)",
              color: isActive ? "var(--v2-text-display)" : "var(--v2-text-tertiary)",
              opacity: isActive ? 1 : 0.45,
            }}
          >
            {appointment.localTime}
          </p>

          <p className="text-xs font-tabular mt-2" style={{ color: "var(--v2-text-muted)" }}>
            {formatDate(appointment.localDate)} às {appointment.localTime}
          </p>

          {/* Service name below time */}
          <p
            className="font-semibold tracking-tight mt-4 text-base sm:text-lg"
            style={{ color: "var(--v2-text-display)" }}
          >
            {appointment.serviceName}
          </p>
          <p className="text-sm mt-0.5 font-tabular" style={{ color: "var(--v2-text-muted)" }}>
            {appointment.durationMinutes} min · {formatMinorUnits(appointment.priceMinor, appointment.currencyCode)}
          </p>
        </section>

        {/* ── DIVIDER ─────────────────────────────────────────────────────── */}
        <div className="mt-8 border-t" style={{ borderColor: "var(--v2-border)" }} />

        {/* ── CUSTOMER INFO ───────────────────────────────────────────────── */}
        <section className="mt-6">
          <span
            className="block font-bold uppercase mb-1"
            style={{ fontSize: "10px", letterSpacing: "0.22em", color: "var(--v2-text-tertiary)" }}
          >
            Cliente
          </span>
          <p className="text-sm font-semibold" style={{ color: "var(--v2-text-display)" }}>
            {appointment.customerName}
          </p>
          {appointment.customerWhatsapp ? (
            <p className="text-xs mt-0.5 font-tabular" style={{ color: "var(--v2-text-muted)" }}>
              {formatBrazilianWhatsapp(appointment.customerWhatsapp)}
            </p>
          ) : null}
        </section>

        {/* ── ACTIONS (Remarcar / Cancelar) ───────────────────────────────── */}
        <div className="mt-6">
          <PublicAppointmentManagementActions
            handle={handle}
            version={appointment.version}
            canCancel={eligibility.canCancel}
            canReschedule={eligibility.canReschedule}
            currentLocalDate={appointment.localDate}
            currentLocalTime={appointment.localTime}
            serviceName={appointment.serviceName}
            cancellationMessage={cancellationMessage(
              appointment.status,
              eligibility.canCancel,
              appointment.cancellationEnabled,
              eligibility.cancellationCutoff,
              appointment.timezone,
            )}
          />
        </div>

        {/* ── NAVIGATION ──────────────────────────────────────────────────── */}
        <div className="mt-8 border-t pt-6 flex flex-col gap-3 sm:flex-row" style={{ borderColor: "var(--v2-border)" }}>
          <Link
            href="/manage"
            className="flex h-11 w-full items-center justify-center rounded-xl border text-sm font-semibold sm:w-auto sm:min-w-40"
            style={{ borderColor: "var(--v2-border)", color: "var(--v2-text-display)", backgroundColor: "var(--v2-surface)" }}
          >
            Todos neste dispositivo
          </Link>
          <Link
            href="/"
            className="flex h-11 w-full items-center justify-center rounded-xl border text-sm font-semibold sm:w-auto sm:min-w-40"
            style={{ borderColor: "var(--v2-border)", color: "var(--v2-text-muted)", backgroundColor: "transparent" }}
          >
            Novo agendamento
          </Link>
        </div>

        {/* Status ribbon for terminated states */}
        {(isCancelled || isCompleted) && (
          <aside
            className="mt-6 rounded-xl border px-4 py-3 text-xs"
            style={{
              borderColor: "var(--v2-border)",
              backgroundColor: "var(--v2-surface)",
              color: "var(--v2-text-muted)",
            }}
          >
            {isCancelled
              ? "Este agendamento foi cancelado e não pode ser reagendado. Crie um novo agendamento se desejar."
              : appointment.status === "NO_SHOW"
                ? "O comparecimento não foi registrado para este horário."
                : "Este atendimento foi concluído."}
          </aside>
        )}
      </div>
    </main>
  );
}

// ─── Notices ─────────────────────────────────────────────────────────────────

function ManagementNotice({
  event,
  timezone,
}: Readonly<{ event: AppointmentManagementEvent; timezone: string }>) {
  const actor = event.actorType === "ADMIN" ? "pelo negócio" : "por você";
  const isRescheduled = event.eventType === "RESCHEDULED";
  const isCancelled = event.eventType === "CANCELLED";
  const isAdminRescheduled = event.actorType === "ADMIN" && isRescheduled;

  return (
    <aside
      aria-live="polite"
      className="mt-6 rounded-2xl border p-5 shadow-sm text-center"
      style={{
        borderColor: isAdminRescheduled ? "var(--v2-border)" : isCancelled ? "#b96b6b" : "var(--v2-accent)",
        backgroundColor: isAdminRescheduled ? "var(--v2-surface)" : isCancelled ? "#f8e8e6" : "var(--v2-accent-tint)",
      }}
    >
      <span
        className="text-xs font-bold uppercase tracking-wider block"
        style={{
          color: isAdminRescheduled ? "var(--v2-accent)" : isCancelled ? "#752020" : "var(--v2-accent)",
        }}
      >
        {isCancelled
          ? `Agendamento cancelado ${actor}`
          : isAdminRescheduled
            ? "Seu horário foi alterado pelo negócio"
            : `Agendamento remarcado ${actor}`}
      </span>

      {isRescheduled && event.fromStartAt && event.toStartAt ? (
        isAdminRescheduled ? (
          <div className="mt-3 flex items-center justify-center gap-6 text-sm font-tabular">
            <div>
              <span className="block text-[10px] uppercase tracking-wider font-semibold" style={{ color: "var(--v2-text-tertiary)" }}>
                Antes
              </span>
              <span className="line-through font-medium" style={{ color: "var(--v2-text-muted)" }}>
                {formatBrazilianDateTime(event.fromStartAt, timezone)}
              </span>
            </div>
            <span className="text-lg font-light" style={{ color: "var(--v2-accent)" }}>→</span>
            <div>
              <span className="block text-[10px] uppercase tracking-wider font-semibold" style={{ color: "var(--v2-accent)" }}>
                Agora
              </span>
              <span className="font-bold text-base" style={{ color: "var(--v2-text-display)" }}>
                {formatBrazilianDateTime(event.toStartAt, timezone)}
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-xs font-tabular font-medium" style={{ color: "var(--v2-accent)" }}>
            {formatBrazilianDateTime(event.fromStartAt, timezone)} →{" "}
            {formatBrazilianDateTime(event.toStartAt, timezone)}
          </p>
        )
      ) : null}

      {event.reason ? (
        <p className="mt-2 text-xs" style={{ color: "var(--v2-text-muted)" }}>
          Motivo: {event.reason}
        </p>
      ) : null}
    </aside>
  );
}

// ─── Utilities ───────────────────────────────────────────────────────────────

function formatMonumentalDate(value: string): {
  weekday: string;
  day: string;
  month: string;
} {
  const date = new Date(`${value}T12:00:00Z`);
  const weekday = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    timeZone: "UTC",
  }).format(date).toUpperCase();

  const day = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    timeZone: "UTC",
  }).format(date);

  const month = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    timeZone: "UTC",
  }).format(date).toUpperCase();

  return { weekday, day, month };
}

function formatDate(value: string): string {
  const [year, month, day] = value.split("-");
  return day && month && year ? `${day}/${month}/${year}` : value;
}

function statusTitle(status: string) {
  return (
    ({
      CONFIRMED: "Agendamento confirmado",
      CANCELLED: "Agendamento cancelado",
      COMPLETED: "Atendimento concluído",
      NO_SHOW: "Não compareceu",
    } as Record<string, string>)[status] ?? status
  );
}

function cancellationMessage(
  status: string,
  canCancel: boolean,
  enabled: boolean,
  cutoff: Date | null,
  timezone: string,
): string | null {
  if (status !== "CONFIRMED" || canCancel) return null;
  if (!enabled || !cutoff)
    return "Este agendamento não pode ser cancelado online.";
  return `O prazo para cancelamento online terminou em ${formatBrazilianDateTime(cutoff, timezone)}.`;
}
