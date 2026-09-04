import type {
  AppointmentStatus,
  OperationalAgendaRepository,
  OperationalAppointment,
} from "./operational-agenda-repository";
import { assertIanaTimeZone, Temporal } from "@/infrastructure/time/temporal";
import { ApplicationError } from "@/shared/errors/application-error";

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  CONFIRMED: "Confirmado",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
  NO_SHOW: "Não compareceu",
};

export function operationalDayRange(localDate: string, timezone: string) {
  let date: Temporal.PlainDate;
  try {
    date = Temporal.PlainDate.from(localDate);
    assertIanaTimeZone(timezone);
  } catch {
    throw new ApplicationError("AGENDA_DATE_INVALID", "Escolha uma data válida.", 400);
  }
  const start = date.toPlainDateTime("12:00").toZonedDateTime(timezone).startOfDay();
  return {
    startAt: new Date(start.toInstant().toString()),
    endAt: new Date(start.add({ days: 1 }).toInstant().toString()),
  };
}

export function todayInBusinessTimezone(timezone: string, now = new Date()) {
  return Temporal.Instant.from(now.toISOString()).toZonedDateTimeISO(assertIanaTimeZone(timezone)).toPlainDate().toString();
}

export async function listOperationalDay(
  repository: OperationalAgendaRepository,
  localDate: string,
  timezone: string,
) {
  const range = operationalDayRange(localDate, timezone);
  return repository.listAppointments(range.startAt, range.endAt);
}

export function findNextOperationalAppointment(
  appointments: readonly OperationalAppointment[],
  now = new Date(),
) {
  return appointments.find(
    (appointment) => appointment.status === "CONFIRMED" && appointment.scheduledEndAt >= now,
  ) ?? null;
}

export function hasAppointmentStarted(scheduledStartAt: Date, now = new Date()): boolean {
  return now.getTime() >= scheduledStartAt.getTime();
}

export function assertOperationalTransitionTime(
  toStatus: "COMPLETED" | "NO_SHOW",
  scheduledStartAt: Date,
  now: Date,
): void {
  if (!hasAppointmentStarted(scheduledStartAt, now)) {
    throw new ApplicationError(
      "APPOINTMENT_STATUS_TOO_EARLY",
      "Aguarde o início do horário para atualizar este atendimento.",
      409,
    );
  }
}

export async function getOperationalAppointment(repository: OperationalAgendaRepository, id: string) {
  const appointment = await repository.findAppointment(id);
  if (!appointment) throw new ApplicationError("APPOINTMENT_NOT_FOUND", "Agendamento não encontrado.", 404);
  return appointment;
}

export function transitionOperationalAppointment(
  repository: OperationalAgendaRepository,
  input: Readonly<{
    appointmentId: string;
    expectedVersion: number;
    action: "complete" | "no-show";
  }>,
  now = new Date(),
): Promise<OperationalAppointment> {
  const toStatus = ({ complete: "COMPLETED", "no-show": "NO_SHOW" } as const)[input.action];
  return repository.transitionAppointment({
    appointmentId: input.appointmentId,
    expectedVersion: input.expectedVersion,
    toStatus,
    occurredAt: now,
  });
}

export function updateCancellationPolicy(
  repository: OperationalAgendaRepository,
  input: Readonly<{ enabled: boolean; noticeMinutes: number | null; expectedVersion: number }>,
  now = new Date(),
) {
  if (input.enabled && (!Number.isInteger(input.noticeMinutes) || (input.noticeMinutes ?? -1) < 0)) {
    throw new ApplicationError("CANCELLATION_POLICY_INVALID", "Informe a antecedência mínima para cancelamento.", 400);
  }
  return repository.updateCancellationPolicy({
    ...input,
    noticeMinutes: input.enabled ? input.noticeMinutes : null,
    occurredAt: now,
  });
}
