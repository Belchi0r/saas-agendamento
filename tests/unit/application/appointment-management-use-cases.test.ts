import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  cancelAppointment,
  customerManagementEligibility,
  rescheduleAppointment,
} from "@/application/appointments/appointment-management-use-cases";
import type {
  AppointmentManagementRepository,
  AppointmentManagementTransaction,
  LockedManagedAppointment,
} from "@/application/appointments/appointment-management-repository";
import type { BookingFacts } from "@/application/booking/public-booking-repository";
import { businessScopeFromServer } from "@/domain/business/business-scope";

const NOW = new Date("2026-08-30T12:00:00Z");
const appointment: LockedManagedAppointment = {
  appointmentId:"a",serviceId:"s",status:"CONFIRMED",version:3,
  serviceName:"Corte",durationMinutes:45,priceMinor:5000,currencyCode:"BRL",
  customerName:"Cliente",customerWhatsapp:"+5561999999999",
  scheduledStartAt:"2026-08-31T12:00:00.000Z",scheduledEndAt:"2026-08-31T12:45:00.000Z",
  occupiedStartAt:"2026-08-31T12:00:00.000Z",occupiedEndAt:"2026-08-31T12:45:00.000Z",
  timezone:"America/Sao_Paulo",localDate:"2026-08-31",localTime:"09:00",utcOffsetMinutes:-180,
  cancellationEnabled:true,cancellationNoticeMinutes:60,
};

describe("appointment management use cases", () => {
  it("enforces status/version and the configured customer cancellation cutoff", async () => {
    const cancel = vi.fn();
    const repository = fakeRepository({ ...appointment, cancellationEnabled:false }, { cancel });
    await expect(cancelAppointment(repository,{actor:"CUSTOMER",capability:{tokenRef:"t",tokenVersion:1},expectedVersion:3},NOW))
      .rejects.toMatchObject({code:"CUSTOMER_CANCELLATION_BLOCKED",status:409});
    expect(cancel).not.toHaveBeenCalled();

    const stale = fakeRepository(appointment,{cancel});
    await expect(cancelAppointment(stale,{actor:"ADMIN",appointmentId:"a",expectedVersion:2},NOW))
      .rejects.toMatchObject({code:"APPOINTMENT_VERSION_CONFLICT",status:409});
  });

  it("rejects every cancellation after start while customer actions close", async () => {
    const started={...appointment,scheduledStartAt:"2026-08-30T11:00:00.000Z"};
    const cancel=vi.fn();
    await expect(cancelAppointment(fakeRepository(started,{cancel}),{actor:"ADMIN",appointmentId:"a",expectedVersion:3},NOW))
      .rejects.toMatchObject({code:"APPOINTMENT_ALREADY_STARTED",status:409});
    expect(cancel).not.toHaveBeenCalled();
    expect(customerManagementEligibility(started,NOW)).toMatchObject({canCancel:false,canReschedule:false});
  });

  it("recalculates the selected slot with the appointment snapshot and keeps status CONFIRMED", async () => {
    const reschedule=vi.fn().mockImplementation(async (input)=>({...appointment,status:"CONFIRMED",version:4,
      localDate:input.localDate,localTime:input.localTime,scheduledStartAt:input.scheduledStartAt,scheduledEndAt:input.scheduledEndAt}));
    const result=await rescheduleAppointment(fakeRepository(appointment,{reschedule}),{
      actor:"CUSTOMER",capability:{tokenRef:"t",tokenVersion:1},expectedVersion:3,localDate:"2026-08-31",localTime:"10:00",
    },NOW);
    expect(result).toMatchObject({status:"CONFIRMED",version:4,localTime:"10:00",serviceName:"Corte",priceMinor:5000,durationMinutes:45});
    expect(reschedule).toHaveBeenCalledWith(expect.objectContaining({actor:"CUSTOMER",scheduledStartAt:"2026-08-31T13:00:00Z",timezone:"America/Sao_Paulo"}));
  });

  it("rejects a slot absent from fresh availability before changing persistence", async () => {
    const reschedule=vi.fn();
    const repository=fakeRepository(appointment,{reschedule,loadRescheduleFacts:vi.fn().mockResolvedValue({...facts(),scheduleOccupancies:[{startAtUtc:"2026-08-31T13:00:00Z",endAtUtc:"2026-08-31T13:45:00Z"}]})});
    await expect(rescheduleAppointment(repository,{actor:"ADMIN",appointmentId:"a",expectedVersion:3,localDate:"2026-08-31",localTime:"10:00"},NOW))
      .rejects.toMatchObject({code:"RESCHEDULE_SLOT_UNAVAILABLE",status:409});
    expect(reschedule).not.toHaveBeenCalled();
  });
});

function fakeRepository(current:LockedManagedAppointment, overrides:Partial<AppointmentManagementTransaction>={}):AppointmentManagementRepository{
  const transaction:AppointmentManagementTransaction={
    lockBusiness:vi.fn(),
    findAdminAppointmentForUpdate:vi.fn().mockResolvedValue(current),
    findCustomerAppointmentForUpdate:vi.fn().mockResolvedValue(current),
    loadRescheduleFacts:vi.fn().mockResolvedValue(facts()),
    cancel:vi.fn(),reschedule:vi.fn(),...overrides,
  };
  return {scope:businessScopeFromServer("b","admin-auth-user"),transaction:async(work)=>work(transaction),
    findCustomerAppointment:vi.fn().mockResolvedValue(current),
    findLatestCustomerManagementEvent:vi.fn().mockResolvedValue(null),
    findCustomerManagementSnapshot:vi.fn().mockResolvedValue({appointment:current,latestEvent:null}),
    loadAdminRescheduleFacts:vi.fn().mockResolvedValue({appointment:current,facts:facts()}),
    loadCustomerRescheduleFacts:vi.fn().mockResolvedValue({appointment:current,facts:facts()})};
}

function facts():BookingFacts{return{
  business:{timezone:"America/Sao_Paulo",publicBookingEnabled:true,availabilityVersion:1},
  policy:{minimumLeadMinutes:0,bookingHorizonDays:30,slotStepMinutes:15,bufferMinutes:null,configurationConfirmedAt:NOW,version:1},
  service:{id:"s",name:"Corte",description:null,durationMinutes:45,priceMinor:5000,currencyCode:"BRL",active:true,version:1},
  weeklyWorkingWindows:[{id:"w",businessId:"b",weekday:1,startLocalTime:"09:00",endLocalTime:"18:00",createdAt:NOW,updatedAt:NOW}],
  weeklyBreaks:[],dateException:null,scheduleOccupancies:[],
};}
