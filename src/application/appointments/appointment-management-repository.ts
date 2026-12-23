import type { BookingFacts } from "@/application/booking/public-booking-repository";
import type { PublicAppointmentView } from "@/domain/booking/public-booking";
import type { BusinessScope } from "@/domain/business/business-scope";

export type AppointmentActor = "ADMIN" | "CUSTOMER";

export type LockedManagedAppointment = PublicAppointmentView & Readonly<{
  serviceId: string;
  occupiedStartAt: string;
  occupiedEndAt: string;
  cancellationEnabled: boolean;
  cancellationNoticeMinutes: number | null;
}>;

export type ManagementCapability = Readonly<{
  tokenRef: string;
  tokenVersion: number;
}>;

export type AppointmentManagementEvent = Readonly<{
  eventType: "RESCHEDULED" | "CANCELLED";
  actorType: "ADMIN" | "CUSTOMER_TOKEN";
  occurredAt: Date;
  fromStartAt: Date | null;
  toStartAt: Date | null;
  reason: string | null;
}>;

export interface AppointmentManagementTransaction {
  lockBusiness(): Promise<void>;
  findAdminAppointmentForUpdate(appointmentId: string): Promise<LockedManagedAppointment | null>;
  findCustomerAppointmentForUpdate(capability: ManagementCapability): Promise<LockedManagedAppointment | null>;
  loadRescheduleFacts(appointment: LockedManagedAppointment, localDate: string): Promise<BookingFacts>;
  cancel(input: Readonly<{
    appointment: LockedManagedAppointment;
    actor: AppointmentActor;
    occurredAt: Date;
    reason: string | null;
  }>): Promise<PublicAppointmentView>;
  reschedule(input: Readonly<{
    appointment: LockedManagedAppointment;
    actor: AppointmentActor;
    occurredAt: Date;
    localDate: string;
    localTime: string;
    scheduledStartAt: string;
    scheduledEndAt: string;
    timezone: string;
    utcOffsetMinutes: number;
  }>): Promise<PublicAppointmentView>;
}

export interface AppointmentManagementRepository {
  readonly scope: BusinessScope;
  transaction<T>(work: (transaction: AppointmentManagementTransaction) => Promise<T>): Promise<T>;
  findCustomerAppointment(capability: ManagementCapability): Promise<LockedManagedAppointment | null>;
  findLatestCustomerManagementEvent(capability: ManagementCapability): Promise<AppointmentManagementEvent | null>;
  findCustomerManagementSnapshot(capability: ManagementCapability): Promise<Readonly<{
    appointment: LockedManagedAppointment;
    latestEvent: AppointmentManagementEvent | null;
  }> | null>;
  loadAdminRescheduleFacts(appointmentId: string, localDate: string): Promise<Readonly<{
    appointment: LockedManagedAppointment;
    facts: BookingFacts;
  }> | null>;
  loadCustomerRescheduleFacts(capability: ManagementCapability, localDate: string): Promise<Readonly<{
    appointment: LockedManagedAppointment;
    facts: BookingFacts;
  }> | null>;
}
