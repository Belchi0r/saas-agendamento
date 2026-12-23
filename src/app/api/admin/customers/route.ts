import { authenticatedError, authenticatedJson } from "@/delivery/http/json-response";
import { createOperationalAgendaContext } from "@/infrastructure/composition/operational-agenda-context";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 120) ?? "";
    const context = await createOperationalAgendaContext();
    return authenticatedJson({ customers: await context.agenda.listCustomers(query) });
  } catch (error) {
    return authenticatedError(error);
  }
}
