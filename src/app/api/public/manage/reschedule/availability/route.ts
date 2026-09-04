import { cookies } from "next/headers";
import { authorizeManagementCapability } from "@/application/appointments/management-capability";
import { listRescheduleAvailability } from "@/application/appointments/appointment-management-use-cases";
import { rescheduleAvailabilityQuerySchema } from "@/delivery/appointments/appointment-management-input";
import { privateDynamicError, privateDynamicJson } from "@/delivery/http/json-response";
import { createCustomerManagementContext } from "@/infrastructure/composition/public-booking-context";
import { getBookingSecrets } from "@/infrastructure/config/server-env";
import { CAPABILITY_COOKIE_NAME, capabilityCookieName } from "@/infrastructure/security/booking-secrets";
import { ApplicationError } from "@/shared/errors/application-error";

export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const searchParams = new URL(request.url).searchParams;
    const query = rescheduleAvailabilityQuerySchema.safeParse({
      handle:searchParams.get("handle"),
      localDate:searchParams.get("localDate"),
    });
    if (!query.success || !query.data.handle) throw new ApplicationError("AVAILABILITY_QUERY_INVALID","Revise a data.",400);
    const cookieStore = await cookies();
    const cookie = cookieStore.get(capabilityCookieName(query.data.handle))?.value
      ?? cookieStore.get(CAPABILITY_COOKIE_NAME)?.value;
    const capability = authorizeManagementCapability(cookie,getBookingSecrets(),new Date(),query.data.handle);
    const context = await createCustomerManagementContext();
    const availability = await listRescheduleAvailability(context.management,{actor:"CUSTOMER",capability,localDate:query.data.localDate});
    return privateDynamicJson({availability:{localDate:availability.localDate,timezone:availability.timezone,slots:availability.slots}});
  } catch(error){return privateDynamicError(error);}
}
