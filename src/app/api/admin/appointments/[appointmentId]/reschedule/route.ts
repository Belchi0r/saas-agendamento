import { rescheduleAppointment } from "@/application/appointments/appointment-management-use-cases";
import { appointmentIdSchema } from "@/delivery/agenda/operational-input";
import { rescheduleInputSchema } from "@/delivery/appointments/appointment-management-input";
import { authenticatedError, authenticatedJson } from "@/delivery/http/json-response";
import { assertTrustedMutationRequest } from "@/delivery/http/request-security";
import { createOperationalAgendaContext } from "@/infrastructure/composition/operational-agenda-context";
import { getSecurityEnv } from "@/infrastructure/config/server-env";
import { ApplicationError } from "@/shared/errors/application-error";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ appointmentId: string }> }) {
  try {
    assertTrustedMutationRequest(request, getSecurityEnv().APP_ORIGIN);
    const id = appointmentIdSchema.safeParse((await params).appointmentId);
    const body = rescheduleInputSchema.safeParse(await request.json());
    if (!id.success || !body.success) throw invalidInput();
    const context = await createOperationalAgendaContext();
    const appointment = await rescheduleAppointment(context.management, {
      actor: "ADMIN", appointmentId: id.data, ...body.data,
    });
    return authenticatedJson({ appointment });
  } catch (error) {
    if (error instanceof SyntaxError) return authenticatedError(invalidInput());
    return authenticatedError(error);
  }
}

function invalidInput() { return new ApplicationError("APPOINTMENT_INPUT_INVALID", "Revise a remarcação.", 400); }
