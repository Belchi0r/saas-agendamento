import type { AppointmentStatus } from "@/application/agenda/operational-agenda-repository";
import { STATUS_LABELS } from "@/application/agenda/operational-agenda-use-cases";

const STYLES: Record<AppointmentStatus, string> = {
  CONFIRMED: "border-[#6f968b] bg-[#e8f1ee] text-[#183f35]",
  COMPLETED: "border-[#77716a] bg-[#ece9e3] text-[#35312d]",
  CANCELLED: "border-[#b96b6b] bg-[#f8e8e6] text-[#752020]",
  NO_SHOW: "border-[#aa7b27] bg-[#fff1cc] text-[#66470d]",
};

const SYMBOLS: Record<AppointmentStatus, string> = {
  CONFIRMED: "✓", COMPLETED: "■", CANCELLED: "×", NO_SHOW: "!",
};

export function AppointmentStatusIndicator({ status }: Readonly<{ status: AppointmentStatus }>) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${STYLES[status]}`}>
    <span aria-hidden="true">{SYMBOLS[status]}</span>{STATUS_LABELS[status]}
  </span>;
}

export function appointmentStateClass(status: AppointmentStatus): string {
  return status === "CONFIRMED" ? "" : "bg-[var(--surface)] opacity-80";
}
