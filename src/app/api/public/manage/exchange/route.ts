import { exchangeManagementToken } from "@/application/booking/public-booking-use-cases";
import { managementTokenInputSchema } from "@/delivery/booking/public-booking-input";
import { privateDynamicError, privateDynamicJson } from "@/delivery/http/json-response";
import { assertTrustedMutationRequest } from "@/delivery/http/request-security";
import { createManagementBookingContext } from "@/infrastructure/composition/public-booking-context";
import { getBookingSecrets, getSecurityEnv } from "@/infrastructure/config/server-env";
import { serializeCapabilityCookie } from "@/infrastructure/security/booking-secrets";
import { managementHandleFromCookie } from "@/application/appointments/management-capability";
import { ApplicationError } from "@/shared/errors/application-error";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  try {
    assertTrustedMutationRequest(request, getSecurityEnv().APP_ORIGIN);
    const parsed = managementTokenInputSchema.safeParse(await request.json());
    if (!parsed.success) throw new ApplicationError("MANAGEMENT_LINK_INVALID", "Este acesso não é válido.", 404);
    const secrets = getBookingSecrets();
    const cookie = await exchangeManagementToken(
      await createManagementBookingContext(), parsed.data.token, secrets,
    );
    const handle = managementHandleFromCookie(cookie, secrets);
    return privateDynamicJson(
      { exchanged: true, managementPath: `/manage/${handle}` },
      { headers: { "Set-Cookie": serializeCapabilityCookie(cookie, handle) } },
    );
  } catch (error) {
    if (error instanceof SyntaxError) return privateDynamicError(new ApplicationError("MANAGEMENT_LINK_INVALID", "Este acesso não é válido.", 404));
    return privateDynamicError(error);
  }
}
