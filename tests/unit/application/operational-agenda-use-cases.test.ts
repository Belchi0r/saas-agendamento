import { describe, expect, it, vi } from "vitest";
import {
  assertOperationalTransitionTime,
  getOperationalAppointment,
  hasAppointmentStarted,
  operationalDayRange,
  todayInBusinessTimezone,
  transitionOperationalAppointment,
  updateCancellationPolicy,
} from "@/application/agenda/operational-agenda-use-cases";
import type { OperationalAgendaRepository } from "@/application/agenda/operational-agenda-repository";

describe("operational agenda use cases", () => {
  it("resolves today in the Business timezone", () => {
    expect(todayInBusinessTimezone("America/Sao_Paulo", new Date("2026-08-30T02:30:00Z"))).toBe("2026-08-29");
  });

  it("creates timezone-aware half-open day ranges", () => {
    const range = operationalDayRange("2026-10-18", "America/Sao_Paulo");
    expect(range.startAt.toISOString()).toBe("2026-10-18T03:00:00.000Z");
    expect(range.endAt.getTime()).toBeGreaterThan(range.startAt.getTime());
  });

  it("uses the scheduled UTC instant at the exact temporal boundary", () => {
    const start = new Date("2026-08-30T17:00:00Z");
    expect(hasAppointmentStarted(start, new Date("2026-08-30T16:59:59.999Z"))).toBe(false);
    expect(hasAppointmentStarted(start, new Date("2026-08-30T17:00:00.000Z"))).toBe(true);
    expect(hasAppointmentStarted(start, new Date("2026-08-30T17:00:00.001Z"))).toBe(true);
  });

  it.each(["COMPLETED", "NO_SHOW"] as const)("rejects an early %s transition with a deterministic error", (status) => {
    expect(() => assertOperationalTransitionTime(
      status,
      new Date("2026-08-30T17:00:00Z"),
      new Date("2026-08-30T16:59:59.999Z"),
    )).toThrow(expect.objectContaining({
      code: "APPOINTMENT_STATUS_TOO_EARLY",
      message: "Aguarde o início do horário para atualizar este atendimento.",
      status: 409,
    }));
  });

  it.each([
    ["complete", "COMPLETED"],
    ["no-show", "NO_SHOW"],
  ] as const)("maps %s to %s", async (action, toStatus) => {
    const transitionAppointment = vi.fn().mockResolvedValue({ status: toStatus });
    const repository = { transitionAppointment } as unknown as OperationalAgendaRepository;
    await transitionOperationalAppointment(repository, { appointmentId: "a", expectedVersion: 2, action }, new Date("2026-08-30T12:00:00Z"));
    expect(transitionAppointment).toHaveBeenCalledWith(expect.objectContaining({ toStatus, expectedVersion: 2 }));
  });

  it("does not expose a missing or cross-scope appointment", async () => {
    const repository = { findAppointment: vi.fn().mockResolvedValue(null) } as unknown as OperationalAgendaRepository;
    await expect(getOperationalAppointment(repository, "missing")).rejects.toMatchObject({ code: "APPOINTMENT_NOT_FOUND", status: 404 });
  });

  it("normalizes disabled cancellation and validates enabled notice", async () => {
    const update = vi.fn().mockResolvedValue({ enabled:false,noticeMinutes:null,version:2 });
    const repository = { updateCancellationPolicy:update } as unknown as OperationalAgendaRepository;
    await updateCancellationPolicy(repository,{enabled:false,noticeMinutes:60,expectedVersion:1},new Date("2026-09-03T12:00:00Z"));
    expect(update).toHaveBeenCalledWith(expect.objectContaining({enabled:false,noticeMinutes:null,expectedVersion:1}));
    expect(() => updateCancellationPolicy(repository,{enabled:true,noticeMinutes:null,expectedVersion:1}))
      .toThrow(expect.objectContaining({code:"CANCELLATION_POLICY_INVALID"}));
  });
});
