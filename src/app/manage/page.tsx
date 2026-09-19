import Link from "next/link";
import { cookies } from "next/headers";

import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";
import { ManagementBootstrap } from "@/components/public/management-bootstrap";
import { loadDeviceAppointments } from "@/delivery/appointments/device-management";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function DeviceAppointmentsPage() {
  const managed = await loadDeviceAppointments(await cookies());

  return (
    <main
      className="mx-auto min-h-screen max-w-xl px-5 py-10 sm:py-16"
      style={{ backgroundColor: "var(--v2-canvas)" }}
    >
      <span
        className="block text-[11px] font-bold uppercase tracking-[0.24em]"
        style={{ color: "var(--v2-text-tertiary)" }}
      >
        Seus acessos salvos
      </span>

      <h1
        className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight"
        style={{ color: "var(--v2-text-display)" }}
      >
        Seus agendamentos neste dispositivo
      </h1>

      <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--v2-text-muted)" }}>
        Cada acesso fica separado neste navegador. Não usamos nome ou telefone como senha.
      </p>

      <ManagementBootstrap />

      {managed.length > 0 ? (
        <ol className="mt-8 space-y-3">
          {managed.map(({ appointment, handle }) => (
            <li
              key={appointment.appointmentId}
              className="rounded-2xl border p-4 sm:p-5 transition-all"
              style={{
                borderColor: "var(--v2-border)",
                backgroundColor:
                  appointment.status === "CONFIRMED"
                    ? "var(--v2-surface)"
                    : "var(--v2-surface-subtle)",
              }}
            >
              <Link href={`/manage/${handle}`} className="block">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className="block text-sm font-bold"
                      style={{ color: "var(--v2-text-display)" }}
                    >
                      {appointment.serviceName}
                    </span>
                    <span
                      className="block text-xs font-tabular mt-1"
                      style={{ color: "var(--v2-text-muted)" }}
                    >
                      {formatDate(appointment.localDate)} · {appointment.localTime}
                    </span>
                  </div>
                  <AppointmentStatusIndicator status={appointment.status} />
                </div>
                <div
                  className="mt-4 flex items-center justify-between border-t pt-3"
                  style={{ borderColor: "var(--v2-border)" }}
                >
                  <span
                    className="text-xs font-semibold"
                    style={{ color: "var(--v2-accent)" }}
                  >
                    Ver agendamento →
                  </span>
                  <span
                    className="text-[11px] font-tabular"
                    style={{ color: "var(--v2-text-tertiary)" }}
                  >
                    {appointment.durationMinutes} min
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <div
          className="mt-8 rounded-2xl border p-6 text-center text-sm"
          style={{
            borderColor: "var(--v2-border)",
            backgroundColor: "var(--v2-surface)",
            color: "var(--v2-text-muted)",
          }}
        >
          Nenhum acesso foi salvo neste dispositivo. Abra o link seguro recebido ao confirmar um agendamento.
        </div>
      )}

      <div className="mt-8">
        <Link
          href="/"
          className="v2-pressable flex h-12 w-full items-center justify-center rounded-xl border text-sm font-semibold"
          style={{
            borderColor: "var(--v2-border)",
            color: "var(--v2-text-display)",
            backgroundColor: "var(--v2-surface)",
          }}
        >
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return day && month && year ? `${day}/${month}/${year}` : value;
}
