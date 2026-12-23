import type { ManagementCapability } from "./appointment-management-repository";
import { managementHandleForCapability, verifyCapabilityCookie, type BookingSecrets } from "@/infrastructure/security/booking-secrets";
import { ApplicationError } from "@/shared/errors/application-error";

export function authorizeManagementCapability(
  cookieValue: string | undefined,
  secrets: BookingSecrets,
  now = new Date(),
  expectedHandle?: string,
): ManagementCapability {
  if (!cookieValue) throw invalidCapability();
  const payload = verifyCapabilityCookie(cookieValue, secrets.capabilitySigningKey, Math.floor(now.getTime() / 1_000));
  if (!payload) throw invalidCapability();
  if (expectedHandle && managementHandleForCapability(payload, secrets.capabilitySigningKey) !== expectedHandle) {
    throw invalidCapability();
  }
  return { tokenRef: payload.tokenRef, tokenVersion: payload.tokenVersion };
}

export function managementHandleFromCookie(cookieValue: string, secrets: BookingSecrets, now = new Date()): string {
  const payload = verifyCapabilityCookie(cookieValue, secrets.capabilitySigningKey, Math.floor(now.getTime() / 1_000));
  if (!payload) throw invalidCapability();
  return managementHandleForCapability(payload, secrets.capabilitySigningKey);
}

function invalidCapability() {
  return new ApplicationError("MANAGEMENT_LINK_INVALID", "Não foi possível acessar este agendamento.", 404);
}
