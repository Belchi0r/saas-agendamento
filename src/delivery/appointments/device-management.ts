import "server-only";

import { authorizeManagementCapability, managementHandleFromCookie } from "@/application/appointments/management-capability";
import { createCustomerManagementContext } from "@/infrastructure/composition/public-booking-context";
import { getBookingSecrets } from "@/infrastructure/config/server-env";
import { CAPABILITY_COOKIE_NAME, CAPABILITY_COOKIE_PREFIX, capabilityCookieName, MANAGEMENT_HANDLE_PATTERN } from "@/infrastructure/security/booking-secrets";

type CookieReader = Readonly<{
  get(name: string): { value: string } | undefined;
  getAll(): Array<{ name: string; value: string }>;
}>;

export async function loadDeviceAppointment(cookies: CookieReader, handle: string) {
  if (!MANAGEMENT_HANDLE_PATTERN.test(handle)) return null;
  const value = cookies.get(capabilityCookieName(handle))?.value ?? cookies.get(CAPABILITY_COOKIE_NAME)?.value;
  if (!value) return null;
  try {
    const secrets = getBookingSecrets();
    const capability = authorizeManagementCapability(value, secrets, new Date(), handle);
    const context = await createCustomerManagementContext();
    const appointment = await context.management.findCustomerAppointment(capability);
    if (!appointment) return null;
    const latestEvent = await context.management.findLatestCustomerManagementEvent(capability);
    return { appointment, latestEvent, handle };
  } catch {
    return null;
  }
}

export async function loadDeviceAppointments(cookies: CookieReader) {
  const candidates = cookies.getAll().filter((cookie) =>
    cookie.name === CAPABILITY_COOKIE_NAME || cookie.name.startsWith(CAPABILITY_COOKIE_PREFIX),
  ).slice(0, 12);
  if (candidates.length === 0) return [];
  const secrets = getBookingSecrets();
  const context = await createCustomerManagementContext();
  const seen = new Set<string>();
  const appointments = [];
  for (const cookie of candidates) {
    try {
      const handle = managementHandleFromCookie(cookie.value, secrets);
      if (cookie.name !== CAPABILITY_COOKIE_NAME && cookie.name !== capabilityCookieName(handle)) continue;
      const capability = authorizeManagementCapability(cookie.value, secrets, new Date(), handle);
      const appointment = await context.management.findCustomerAppointment(capability);
      if (!appointment || seen.has(appointment.appointmentId)) continue;
      seen.add(appointment.appointmentId);
      appointments.push({ appointment, handle });
    } catch {
      // Invalid, expired, rotated, and revoked capabilities are intentionally omitted.
    }
  }
  return appointments
    .toSorted((left, right) => right.appointment.scheduledStartAt.localeCompare(left.appointment.scheduledStartAt))
    .slice(0, 6);
}
