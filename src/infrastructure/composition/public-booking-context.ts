import "server-only";

import { resolveOperationalBusinessScope, resolvePublicBusinessScope } from "@/application/business/resolve-business-scope";
import { getDatabase, getDatabasePool } from "@/persistence/database/client";
import { PostgresBusinessRepository } from "@/persistence/business/business-repository";
import { PostgresPublicBookingRepository } from "@/persistence/booking/postgres-public-booking-repository";
import { PostgresAppointmentManagementRepository } from "@/persistence/appointments/postgres-appointment-management-repository";

export async function createPublicBookingContext() {
  const business = new PostgresBusinessRepository(getDatabase());
  const scope = await resolvePublicBusinessScope(business);
  return new PostgresPublicBookingRepository(getDatabasePool(), scope);
}

export async function createManagementBookingContext() {
  const business = new PostgresBusinessRepository(getDatabase());
  const scope = await resolveOperationalBusinessScope(business);
  return new PostgresPublicBookingRepository(getDatabasePool(), scope);
}

export async function createCustomerManagementContext() {
  const business = new PostgresBusinessRepository(getDatabase());
  const scope = await resolveOperationalBusinessScope(business);
  const pool = getDatabasePool();
  return {
    booking: new PostgresPublicBookingRepository(pool, scope),
    management: new PostgresAppointmentManagementRepository(pool, scope),
  };
}
