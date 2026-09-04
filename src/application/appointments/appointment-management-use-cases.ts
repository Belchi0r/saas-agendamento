import { calculateBookingAvailability, type BookingAvailabilityView } from "@/application/booking/public-booking-use-cases";
import type { PublicAppointmentView } from "@/domain/booking/public-booking";
import { offsetToMinutes } from "@/infrastructure/time/temporal";
import { findPostgresError } from "@/persistence/database/postgres-error";
import { ApplicationError } from "@/shared/errors/application-error";

import type {
  AppointmentActor,
  AppointmentManagementRepository,
  LockedManagedAppointment,
  ManagementCapability,
} from "./appointment-management-repository";

export type AppointmentManagementCommand = Readonly<{
  appointmentId?: string;
  capability?: ManagementCapability;
  expectedVersion: number;
}>;

export function assertAppointmentMutable(appointment: LockedManagedAppointment, expectedVersion: number) {
  if (appointment.status !== "CONFIRMED") {
    throw new ApplicationError("APPOINTMENT_STATUS_INVALID", "Este agendamento não pode mais ser alterado.", 409);
  }
  if (appointment.version !== expectedVersion) {
    throw new ApplicationError("APPOINTMENT_VERSION_CONFLICT", "O agendamento foi alterado. Atualize os dados e tente novamente.", 409);
  }
}

export function assertBeforeAppointmentStart(appointment: LockedManagedAppointment, now: Date) {
  if (now.getTime() >= new Date(appointment.scheduledStartAt).getTime()) {
    throw new ApplicationError("APPOINTMENT_ALREADY_STARTED", "Este agendamento já começou e não pode mais ser alterado.", 409);
  }
}

export function assertCustomerCancellationPolicy(appointment: LockedManagedAppointment, now: Date) {
  if (!appointment.cancellationEnabled || appointment.cancellationNoticeMinutes === null) {
    throw new ApplicationError("CUSTOMER_CANCELLATION_BLOCKED", "Este agendamento não pode mais ser cancelado online.", 409);
  }
  const cutoff = new Date(appointment.scheduledStartAt).getTime() - appointment.cancellationNoticeMinutes * 60_000;
  if (now.getTime() > cutoff) {
    throw new ApplicationError("CUSTOMER_CANCELLATION_BLOCKED", "Este agendamento não pode mais ser cancelado online.", 409);
  }
}

export function customerManagementEligibility(appointment: LockedManagedAppointment, now = new Date()) {
  const confirmed = appointment.status === "CONFIRMED";
  const beforeStart = now.getTime() < new Date(appointment.scheduledStartAt).getTime();
  const cutoff = appointment.cancellationNoticeMinutes === null ? null
    : new Date(new Date(appointment.scheduledStartAt).getTime() - appointment.cancellationNoticeMinutes * 60_000);
  return {
    canReschedule: confirmed && beforeStart,
    canCancel: confirmed && beforeStart && appointment.cancellationEnabled && cutoff !== null && now.getTime() <= cutoff.getTime(),
    cancellationCutoff: cutoff,
  };
}

export async function cancelAppointment(
  repository: AppointmentManagementRepository,
  command: AppointmentManagementCommand & Readonly<{ actor: AppointmentActor; reason?: string | null | undefined }>,
  now = new Date(),
): Promise<PublicAppointmentView> {
  return repository.transaction(async (transaction) => {
    await transaction.lockBusiness();
    const appointment = command.actor === "ADMIN"
      ? await transaction.findAdminAppointmentForUpdate(requireAppointmentId(command))
      : await transaction.findCustomerAppointmentForUpdate(requireCapability(command));
    if (!appointment) throw accessError(command.actor);
    assertAppointmentMutable(appointment, command.expectedVersion);
    if (command.actor === "CUSTOMER") {
      assertBeforeAppointmentStart(appointment, now);
      assertCustomerCancellationPolicy(appointment, now);
    }
    return transaction.cancel({
      appointment,
      actor: command.actor,
      occurredAt: now,
      reason: normalizeReason(command.reason),
    });
  });
}

export async function listRescheduleAvailability(
  repository: AppointmentManagementRepository,
  command: Pick<AppointmentManagementCommand, "appointmentId" | "capability"> & Readonly<{ actor: AppointmentActor; localDate: string }>,
  now = new Date(),
): Promise<BookingAvailabilityView> {
  const loaded = command.actor === "ADMIN"
    ? await repository.loadAdminRescheduleFacts(requireAppointmentId(command), command.localDate)
    : await repository.loadCustomerRescheduleFacts(requireCapability(command), command.localDate);
  if (!loaded) throw accessError(command.actor);
  if (loaded.appointment.status !== "CONFIRMED") throw new ApplicationError("APPOINTMENT_STATUS_INVALID", "Este agendamento não pode mais ser alterado.", 409);
  assertBeforeAppointmentStart(loaded.appointment, now);
  return calculateBookingAvailability(loaded.facts, command.localDate, now, command.actor === "CUSTOMER");
}

export async function rescheduleAppointment(
  repository: AppointmentManagementRepository,
  command: AppointmentManagementCommand & Readonly<{ actor: AppointmentActor; localDate: string; localTime: string }>,
  now = new Date(),
): Promise<PublicAppointmentView> {
  try {
    return await repository.transaction(async (transaction) => {
      await transaction.lockBusiness();
      const appointment = command.actor === "ADMIN"
        ? await transaction.findAdminAppointmentForUpdate(requireAppointmentId(command))
        : await transaction.findCustomerAppointmentForUpdate(requireCapability(command));
      if (!appointment) throw accessError(command.actor);
      assertAppointmentMutable(appointment, command.expectedVersion);
      assertBeforeAppointmentStart(appointment, now);
      const facts = await transaction.loadRescheduleFacts(appointment, command.localDate);
      const availability = calculateBookingAvailability(facts, command.localDate, now, command.actor === "CUSTOMER");
      const slot = availability.slots.find((candidate) => candidate.startLocalTime === command.localTime);
      if (!slot) throw slotUnavailable();
      return transaction.reschedule({
        appointment,
        actor: command.actor,
        occurredAt: now,
        localDate: command.localDate,
        localTime: command.localTime,
        scheduledStartAt: slot.startAtUtc,
        scheduledEndAt: slot.endAtUtc,
        timezone: availability.timezone,
        utcOffsetMinutes: offsetToMinutes(slot.offset),
      });
    });
  } catch (error) {
    if (findPostgresError(error)?.code === "23P01") throw slotUnavailable();
    throw error;
  }
}

function requireAppointmentId(command: Pick<AppointmentManagementCommand, "appointmentId">): string {
  if (!command.appointmentId) throw new ApplicationError("APPOINTMENT_INPUT_INVALID", "Revise o agendamento.", 400);
  return command.appointmentId;
}

function requireCapability(command: Pick<AppointmentManagementCommand, "capability">): ManagementCapability {
  if (!command.capability) throw new ApplicationError("MANAGEMENT_LINK_INVALID", "Não foi possível acessar este agendamento.", 404);
  return command.capability;
}

function normalizeReason(value: string | null | undefined): string | null {
  const reason = value?.normalize("NFC").trim().replace(/\s+/g, " ") ?? "";
  if (reason.length > 240) throw new ApplicationError("CANCELLATION_REASON_INVALID", "O motivo deve ter até 240 caracteres.", 400);
  return reason || null;
}

function accessError(actor: AppointmentActor) {
  return actor === "ADMIN"
    ? new ApplicationError("APPOINTMENT_NOT_FOUND", "Agendamento não encontrado.", 404)
    : new ApplicationError("MANAGEMENT_LINK_INVALID", "Não foi possível acessar este agendamento.", 404);
}

function slotUnavailable() {
  return new ApplicationError("RESCHEDULE_SLOT_UNAVAILABLE", "Esse horário não está mais disponível. Escolha outro.", 409);
}
