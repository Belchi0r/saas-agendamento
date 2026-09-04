import { listRescheduleAvailability } from "@/application/appointments/appointment-management-use-cases";
import { appointmentIdSchema } from "@/delivery/agenda/operational-input";
import { rescheduleAvailabilityQuerySchema } from "@/delivery/appointments/appointment-management-input";
import { authenticatedError, authenticatedJson } from "@/delivery/http/json-response";
import { createOperationalAgendaContext } from "@/infrastructure/composition/operational-agenda-context";
import { ApplicationError } from "@/shared/errors/application-error";

export const runtime = "nodejs"; export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ appointmentId: string }> }) {
  try {
    const id = appointmentIdSchema.safeParse((await params).appointmentId);
    const query = rescheduleAvailabilityQuerySchema.safeParse({ localDate: new URL(request.url).searchParams.get("localDate") });
    if (!id.success || !query.success) throw new ApplicationError("AVAILABILITY_QUERY_INVALID", "Revise a data.", 400);
    const context = await createOperationalAgendaContext();
    const availability = await listRescheduleAvailability(context.management, {
      actor: "ADMIN", appointmentId: id.data, localDate: query.data.localDate,
    });
    return authenticatedJson({ availability: { localDate: availability.localDate, timezone: availability.timezone, slots: availability.slots } });
  } catch (error) { return authenticatedError(error); }
}
