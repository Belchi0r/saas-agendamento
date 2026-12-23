import { cookies } from "next/headers";
import { authorizeManagementCapability } from "@/application/appointments/management-capability";
import { rescheduleAppointment } from "@/application/appointments/appointment-management-use-cases";
import { rescheduleInputSchema } from "@/delivery/appointments/appointment-management-input";
import { privateDynamicError, privateDynamicJson } from "@/delivery/http/json-response";
import { assertTrustedMutationRequest } from "@/delivery/http/request-security";
import { createCustomerManagementContext } from "@/infrastructure/composition/public-booking-context";
import { getBookingSecrets, getSecurityEnv } from "@/infrastructure/config/server-env";
import { CAPABILITY_COOKIE_NAME, capabilityCookieName } from "@/infrastructure/security/booking-secrets";
import { ApplicationError } from "@/shared/errors/application-error";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    assertTrustedMutationRequest(request, getSecurityEnv().APP_ORIGIN);
    const body = rescheduleInputSchema.safeParse(await request.json());
    if (!body.success || !body.data.handle) throw invalidInput();
    const cookieStore = await cookies();
    const cookie = cookieStore.get(capabilityCookieName(body.data.handle))?.value
      ?? cookieStore.get(CAPABILITY_COOKIE_NAME)?.value;
    const capability = authorizeManagementCapability(cookie, getBookingSecrets(), new Date(), body.data.handle);
    const context = await createCustomerManagementContext();
    const appointment = await rescheduleAppointment(context.management, {
      actor:"CUSTOMER",capability,expectedVersion:body.data.expectedVersion,
      localDate:body.data.localDate,localTime:body.data.localTime,
    });
    return privateDynamicJson({ appointment });
  } catch (error) {
    if (error instanceof SyntaxError) return privateDynamicError(invalidInput());
    return privateDynamicError(error);
  }
}
function invalidInput(){return new ApplicationError("APPOINTMENT_INPUT_INVALID","Revise a remarcação.",400);}
