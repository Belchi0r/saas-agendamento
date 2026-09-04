import Link from "next/link";
import { cookies } from "next/headers";

import { AppointmentStatusIndicator } from "@/components/appointments/appointment-status";
import { ManagementBootstrap } from "@/components/public/management-bootstrap";
import { loadDeviceAppointments } from "@/delivery/appointments/device-management";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function DeviceAppointmentsPage() {
  const managed = await loadDeviceAppointments(await cookies());
  return <main className="mx-auto min-h-screen max-w-xl px-5 py-10 sm:py-16">
    <p className="text-sm font-semibold tracking-[0.08em] text-[var(--accent)] uppercase">Seus acessos salvos</p>
    <h1 className="mt-3 text-3xl font-semibold">Seus agendamentos neste dispositivo</h1>
    <p className="mt-3 leading-7 text-[var(--muted)]">Cada acesso fica separado neste navegador. Não usamos nome ou telefone como senha.</p>
    <ManagementBootstrap />
    {managed.length > 0 ? <ol className="mt-7 divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {managed.map(({ appointment, handle }) => <li key={appointment.appointmentId} className={appointment.status === "CONFIRMED" ? "" : "bg-[var(--surface)]"}>
        <Link href={`/manage/${handle}`} className="block py-5">
          <div className="flex items-start justify-between gap-4"><div>
            <p className="font-semibold">{appointment.serviceName}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{formatDate(appointment.localDate)} · {appointment.localTime}</p>
          </div><AppointmentStatusIndicator status={appointment.status} /></div>
          <span className="mt-3 inline-flex font-semibold text-[var(--accent)] underline underline-offset-4">Ver agendamento</span>
        </Link>
      </li>)}
    </ol> : <p className="mt-7 bg-[var(--surface)] p-5 text-[var(--muted)]">Nenhum acesso foi salvo neste dispositivo. Abra o link seguro recebido ao confirmar um agendamento.</p>}
    <Link href="/" className="mt-6 flex min-h-12 items-center justify-center rounded-lg border border-[var(--border)] px-5 font-semibold">Voltar ao início</Link>
  </main>;
}

function formatDate(value: string) { const [year, month, day] = value.split("-"); return day && month && year ? `${day}/${month}/${year}` : value; }
