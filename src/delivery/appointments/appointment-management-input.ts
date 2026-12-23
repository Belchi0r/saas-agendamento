import { z } from "zod";

export const managementHandleSchema = z.string().regex(/^[A-Za-z0-9_-]{24}$/);

export const cancellationInputSchema = z.object({
  handle: managementHandleSchema.optional(),
  expectedVersion: z.number().int().positive(),
  reason: z.string().max(240).nullable().optional(),
}).strict();

export const rescheduleInputSchema = z.object({
  handle: managementHandleSchema.optional(),
  expectedVersion: z.number().int().positive(),
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  localTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
}).strict();

export const rescheduleAvailabilityQuerySchema = z.object({
  handle: managementHandleSchema.optional(),
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
}).strict();
