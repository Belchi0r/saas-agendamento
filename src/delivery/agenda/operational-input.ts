import { z } from "zod";

export const appointmentIdSchema = z.uuid();
export const customerIdSchema = z.uuid();
export const transitionAppointmentInputSchema = z.object({
  action: z.enum(["complete", "no-show"]),
  expectedVersion: z.number().int().positive(),
}).strict();
export const cancellationPolicyInputSchema = z.object({
  enabled: z.boolean(),
  noticeMinutes: z.number().int().min(0).max(43_200).nullable(),
  expectedVersion: z.number().int().positive(),
}).strict();
