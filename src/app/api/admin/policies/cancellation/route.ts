import { updateCancellationPolicy } from "@/application/agenda/operational-agenda-use-cases";
import { cancellationPolicyInputSchema } from "@/delivery/agenda/operational-input";
import { authenticatedError, authenticatedJson } from "@/delivery/http/json-response";
import { assertTrustedMutationRequest } from "@/delivery/http/request-security";
import { createOperationalAgendaContext } from "@/infrastructure/composition/operational-agenda-context";
import { getSecurityEnv } from "@/infrastructure/config/server-env";
import { ApplicationError } from "@/shared/errors/application-error";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertTrustedMutationRequest(request, getSecurityEnv().APP_ORIGIN);
    const parsed = cancellationPolicyInputSchema.safeParse(await request.json());
    if (!parsed.success || (parsed.data.enabled && parsed.data.noticeMinutes === null)) throw invalidInput();
    const context = await createOperationalAgendaContext();
    const policy = await updateCancellationPolicy(context.agenda, parsed.data);
    return authenticatedJson({ policy });
  } catch (error) {
    if (error instanceof SyntaxError) return authenticatedError(invalidInput());
    return authenticatedError(error);
  }
}

function invalidInput() { return new ApplicationError("CANCELLATION_POLICY_INVALID", "Revise a política de cancelamento.", 400); }
