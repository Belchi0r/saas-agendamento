import type { BusinessScope } from "@/domain/business/business-scope";

export type AppointmentStatus = "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
export type AppointmentOrigin = "PUBLIC" | "ADMIN";

export type OperationalAppointment = Readonly<{
  id: string;
  status: AppointmentStatus;
  origin: AppointmentOrigin;
  version: number;
  serviceName: string;
  serviceDescription: string | null;
  durationMinutes: number;
  priceMinor: number;
  currencyCode: string;
  customerName: string;
  customerWhatsapp: string;
  scheduledStartAt: Date;
  scheduledEndAt: Date;
  timezoneSnapshot: string;
  localDateSnapshot: string;
  localTimeSnapshot: string;
  cancelledAt: Date | null;
  cancellationActor: "CUSTOMER" | "ADMIN" | null;
}>;

export type AppointmentEventView = Readonly<{
  eventType: string;
  actorType: string;
  occurredAt: Date;
  fromStatus: AppointmentStatus | null;
  toStatus: AppointmentStatus | null;
  fromStartAt: Date | null;
  toStartAt: Date | null;
  reason: string | null;
}>;

export type CustomerSummary = Readonly<{
  id: string;
  name: string;
  whatsapp: string;
  nextAppointment: Pick<OperationalAppointment, "id" | "serviceName" | "scheduledStartAt" | "status"> | null;
}>;

export type CustomerDetail = Readonly<{
  id: string;
  name: string;
  whatsapp: string;
  appointments: readonly OperationalAppointment[];
}>;

export type CancellationPolicy = Readonly<{
  enabled: boolean;
  noticeMinutes: number | null;
  version: number;
}>;

export interface OperationalAgendaRepository {
  readonly scope: BusinessScope;
  listAppointments(startAt: Date, endAt: Date): Promise<OperationalAppointment[]>;
  findAppointment(id: string): Promise<(OperationalAppointment & { events: readonly AppointmentEventView[] }) | null>;
  transitionAppointment(input: Readonly<{
    appointmentId: string;
    expectedVersion: number;
    toStatus: "COMPLETED" | "NO_SHOW";
    occurredAt: Date;
  }>): Promise<OperationalAppointment>;
  listCustomers(query: string, now?: Date): Promise<CustomerSummary[]>;
  findCustomer(id: string): Promise<CustomerDetail | null>;
  getCancellationPolicy(): Promise<CancellationPolicy>;
  updateCancellationPolicy(input: Readonly<{
    enabled: boolean;
    noticeMinutes: number | null;
    expectedVersion: number;
    occurredAt: Date;
  }>): Promise<CancellationPolicy>;
}
