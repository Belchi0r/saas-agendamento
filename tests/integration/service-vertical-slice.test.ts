import { drizzle } from "drizzle-orm/node-postgres";
import { randomUUID } from "node:crypto";

import { Pool, type PoolClient } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { resolveAdminAccess } from "@/application/admin/resolve-admin-access";
import { resolvePublicBusinessScope } from "@/application/business/resolve-business-scope";
import {
  createService,
  deleteUnusedService,
  listAdminServices,
  listPublicServices,
  setServiceActive,
  updateService,
} from "@/application/services/service-use-cases";
import { businessScopeFromServer } from "@/domain/business/business-scope";
import { PostgresBusinessRepository } from "@/persistence/business/business-repository";
import * as schema from "@/persistence/database/schema";
import { PostgresServiceRepository } from "@/persistence/services/postgres-service-repository";

const databaseUrl = process.env.TEST_DATABASE_URL;
const databaseSuite = databaseUrl ? describe : describe.skip;

const BUSINESS_A = "10000000-0000-4000-8000-000000000001";
const BUSINESS_B = "10000000-0000-4000-8000-000000000002";
const ADMIN_A = "20000000-0000-4000-8000-000000000001";
const ADMIN_B = "20000000-0000-4000-8000-000000000002";

databaseSuite("Sprint 1 Service vertical slice on real PostgreSQL", () => {
  const pool = new Pool({
    connectionString: databaseUrl ?? "postgresql://invalid.invalid/postgres",
    max: 3,
  });

  beforeAll(async () => {
    await pool.query("select 1");
  });

  beforeEach(async () => {
    await pool.query(`
      begin;
      update app_private.appointment
         set status = 'CANCELLED',
             cancelled_at = coalesce(cancelled_at, clock_timestamp()),
             cancellation_actor = coalesce(cancellation_actor, 'ADMIN')
       where status = 'CONFIRMED';
      update app_private.blocked_period set active = false where active;
      update app_private.schedule_occupancy
         set released_at = coalesce(released_at, clock_timestamp());
      commit;
    `);
    await pool.query("delete from app_private.idempotency_request");
    await pool.query("delete from app_private.appointment_access_token");
    await pool.query("delete from app_private.appointment_event");
    await pool.query("delete from app_private.schedule_occupancy");
    await pool.query("delete from app_private.appointment");
    await pool.query("delete from app_private.customer");
    await pool.query("delete from app_private.blocked_period");
    await pool.query("delete from app_private.exception_working_window");
    await pool.query("delete from app_private.date_availability_exception");
    await pool.query("delete from app_private.weekly_break");
    await pool.query("delete from app_private.weekly_working_window");
    await pool.query("delete from app_private.business_scheduling_policy");
    await pool.query("delete from app_private.service");
    await pool.query("delete from app_private.business");
    await pool.query(
      `
        insert into app_private.business (
          id, public_name, timezone, currency_code, admin_auth_user_id
        ) values
          ($1, 'Negócio A', 'America/Sao_Paulo', 'BRL', $2),
          ($3, 'Negócio B', 'America/Sao_Paulo', 'BRL', $4)
      `,
      [BUSINESS_A, ADMIN_A, BUSINESS_B, ADMIN_B],
    );
  });

  afterAll(async () => {
    await pool.end();
  });

  async function withRuntimeRepository<T>(
    businessId: string,
    callback: (repository: PostgresServiceRepository) => Promise<T>,
  ): Promise<T> {
    const client = await pool.connect();

    try {
      await client.query("set role barber_runtime");
      const database = drizzle(client, { schema });
      const repository = new PostgresServiceRepository(
        database,
        businessScopeFromServer(businessId, "admin-auth-user"),
      );
      return await callback(repository);
    } finally {
      await client.query("reset role");
      client.release();
    }
  }

  async function insertService(
    businessId: string,
    active: boolean,
  ): Promise<string> {
    const id = randomUUID();
    await pool.query(
      `insert into app_private.service
        (id, business_id, name, price_minor, currency_code, duration_minutes, active)
       values ($1, $2, $3, 5000, 'BRL', 45, $4)`,
      [id, businessId, `Serviço ${id.slice(0, 8)}`, active],
    );
    return id;
  }

  async function insertAppointmentWithOccupancy(
    client: PoolClient,
    serviceId: string,
  ): Promise<string> {
    const customerId = randomUUID();
    const appointmentId = randomUUID();
    const startAt = "2026-12-01T12:00:00.000Z";
    const endAt = "2026-12-01T12:45:00.000Z";

    await client.query(
      `insert into app_private.customer (id, business_id, display_name, whatsapp_e164)
       values ($1, $2, 'Cliente de teste', '+5561994402561')`,
      [customerId, BUSINESS_A],
    );
    await client.query(
      `insert into app_private.appointment (
        id, business_id, service_id, customer_id, status, origin, version,
        service_name_snapshot, service_description_snapshot,
        service_duration_minutes_snapshot, service_price_minor_snapshot,
        currency_code_snapshot, customer_name_snapshot, customer_whatsapp_snapshot,
        scheduled_start_at, scheduled_end_at, occupied_start_at, occupied_end_at,
        timezone_snapshot, local_date_snapshot, local_time_snapshot,
        utc_offset_minutes_snapshot
      ) values (
        $1, $2, $3, $4, 'CONFIRMED', 'ADMIN', 1,
        'Serviço de teste', null, 45, 5000,
        'BRL', 'Cliente de teste', '+5561994402561',
        $5, $6, $5, $6,
        'America/Sao_Paulo', '2026-12-01', '09:00', -180
      )`,
      [appointmentId, BUSINESS_A, serviceId, customerId, startAt, endAt],
    );
    await client.query(
      `insert into app_private.schedule_occupancy
        (business_id, appointment_id, occupied_period)
       values ($1, $2, tstzrange($3::timestamptz, $4::timestamptz, '[)'))`,
      [BUSINESS_A, appointmentId, startAt, endAt],
    );

    return appointmentId;
  }

  it("creates, edits, deactivates, and persists through the minimum runtime role", async () => {
    const result = await withRuntimeRepository(BUSINESS_A, async (repository) => {
      const created = await createService(repository, {
        name: "  Atendimento inicial  ",
        description: "  Descrição operacional  ",
        priceMinor: 15_500,
        durationMinutes: 75,
        active: true,
      });
      const updated = await updateService(repository, created.id, {
        name: "Atendimento atualizado",
        description: null,
        priceMinor: 17_000,
        durationMinutes: 90,
        expectedVersion: created.version,
      });
      const inactive = await setServiceActive(repository, created.id, {
        active: false,
        expectedVersion: updated.version,
      });

      return { created, updated, inactive };
    });

    expect(result.created).toMatchObject({
      businessId: BUSINESS_A,
      name: "Atendimento inicial",
      currencyCode: "BRL",
      version: 1,
    });
    expect(result.updated).toMatchObject({
      name: "Atendimento atualizado",
      priceMinor: 17_000,
      durationMinutes: 90,
      version: 2,
    });
    expect(result.inactive).toMatchObject({ active: false, version: 3 });

    await expect(
      pool.query(
        "select name, price_minor, duration_minutes, active, version from app_private.service where id = $1",
        [result.created.id],
      ),
    ).resolves.toMatchObject({
      rows: [
        {
          name: "Atendimento atualizado",
          price_minor: 17_000,
          duration_minutes: 90,
          active: false,
          version: 3,
        },
      ],
    });
  });

  it("returns only active Services from the requested Business", async () => {
    await pool.query(
      `
        insert into app_private.service (
          id, business_id, name, price_minor, currency_code, duration_minutes, active
        ) values
          ('30000000-0000-4000-8000-000000000001', $1, 'Ativo A', 1000, 'BRL', 30, true),
          ('30000000-0000-4000-8000-000000000002', $1, 'Inativo A', 2000, 'BRL', 45, false),
          ('30000000-0000-4000-8000-000000000003', $2, 'Ativo B', 3000, 'BRL', 60, true)
      `,
      [BUSINESS_A, BUSINESS_B],
    );

    await withRuntimeRepository(BUSINESS_A, async (repository) => {
      await expect(listPublicServices(repository)).resolves.toMatchObject([
        { name: "Ativo A", active: true, businessId: BUSINESS_A },
      ]);
      await expect(listAdminServices(repository)).resolves.toHaveLength(2);
    });
  });

  it("cannot update a Service across BusinessScope", async () => {
    const targetId = "30000000-0000-4000-8000-000000000003";
    await pool.query(
      `
        insert into app_private.service (
          id, business_id, name, price_minor, currency_code, duration_minutes, active
        ) values ($1, $2, 'Somente B', 3000, 'BRL', 60, true)
      `,
      [targetId, BUSINESS_B],
    );

    await withRuntimeRepository(BUSINESS_A, async (repository) => {
      await expect(
        updateService(repository, targetId, {
          name: "Tentativa cruzada",
          description: null,
          priceMinor: 1,
          durationMinutes: 1,
          expectedVersion: 1,
        }),
      ).rejects.toMatchObject({ code: "SERVICE_VERSION_CONFLICT", status: 409 });
    });

    await expect(
      pool.query("select name from app_private.service where id = $1", [targetId]),
    ).resolves.toMatchObject({ rows: [{ name: "Somente B" }] });
  });

  it("maps the correct Auth user to Business and denies a different user", async () => {
    const database = drizzle(pool, { schema });
    const reader = new PostgresBusinessRepository(database);

    await expect(
      resolveAdminAccess({ getAuthenticatedUserId: async () => ADMIN_A }, reader),
    ).resolves.toMatchObject({ businessId: BUSINESS_A });
    await expect(
      resolveAdminAccess(
        {
          getAuthenticatedUserId: async () =>
            "20000000-0000-4000-8000-000000000099",
        },
        reader,
      ),
    ).rejects.toMatchObject({ code: "ADMIN_NOT_AUTHORIZED", status: 403 });
  });

  it("resolves only the server-side published singleton for the public catalog", async () => {
    const database = drizzle(pool, { schema });
    const reader = new PostgresBusinessRepository(database);
    await pool.query(
      "update app_private.business set public_booking_enabled = true where id = $1",
      [BUSINESS_A],
    );

    await expect(resolvePublicBusinessScope(reader)).resolves.toMatchObject({
      businessId: BUSINESS_A,
      resolvedBy: "public-singleton",
    });

    await pool.query(
      "update app_private.business set public_booking_enabled = true where id = $1",
      [BUSINESS_B],
    );
    await expect(resolvePublicBusinessScope(reader)).rejects.toMatchObject({
      code: "BUSINESS_SCOPE_AMBIGUOUS",
      status: 503,
    });
  });

  it("enforces Business currency and grants DELETE only on Service to runtime", async () => {
    await expect(
      pool.query(
        `
          insert into app_private.service (
            business_id, name, price_minor, currency_code, duration_minutes, active
          ) values ($1, 'Moeda inválida', 1000, 'USD', 30, true)
        `,
        [BUSINESS_A],
      ),
    ).rejects.toMatchObject({ code: "23503" });

    await pool.query(
      `
        insert into app_private.service (
          id, business_id, name, price_minor, currency_code, duration_minutes, active
        ) values ('30000000-0000-4000-8000-000000000004', $1, 'Preservado', 1000, 'BRL', 30, true)
      `,
      [BUSINESS_A],
    );

    await expect(
      pool.query(
        `select
           has_table_privilege('barber_runtime', 'app_private.service', 'DELETE') as service_delete,
           has_table_privilege('barber_runtime', 'app_private.business', 'DELETE') as business_delete,
           has_table_privilege('barber_runtime', 'app_private.appointment', 'DELETE') as appointment_delete,
           has_table_privilege('barber_runtime', 'app_private.schedule_occupancy', 'DELETE') as occupancy_delete`,
      ),
    ).resolves.toMatchObject({
      rows: [{ service_delete: true, business_delete: false, appointment_delete: false, occupancy_delete: false }],
    });

    const client = await pool.connect();
    try {
      await client.query("begin");
      await client.query("set local role barber_runtime");
      await expect(
        client.query(
          "delete from app_private.service where id = '30000000-0000-4000-8000-000000000004'",
        ),
      ).resolves.toMatchObject({ rowCount: 1 });
      await client.query("rollback");

      await client.query("begin");
      await client.query("set local role barber_runtime");
      await expect(
        client.query("delete from app_private.appointment where false"),
      ).rejects.toMatchObject({ code: "42501" });
      await client.query("rollback");
    } finally {
      client.release();
    }
  });

  it("permanently deletes active and inactive Services that have never been used", async () => {
    const activeId = await insertService(BUSINESS_A, true);
    const inactiveId = await insertService(BUSINESS_A, false);

    await withRuntimeRepository(BUSINESS_A, async (repository) => {
      await expect(deleteUnusedService(repository, activeId)).resolves.toBeUndefined();
      await expect(deleteUnusedService(repository, inactiveId)).resolves.toBeUndefined();
    });

    await expect(
      pool.query(
        "select count(*)::int as count from app_private.service where id = any($1::uuid[])",
        [[activeId, inactiveId]],
      ),
    ).resolves.toMatchObject({ rows: [{ count: 0 }] });
  });

  it("keeps Appointment history intact and translates the FK restriction for a used Service", async () => {
    const serviceId = await insertService(BUSINESS_A, true);
    const client = await pool.connect();
    let appointmentId = "";
    try {
      await client.query("begin");
      appointmentId = await insertAppointmentWithOccupancy(client, serviceId);
      await client.query("commit");
    } finally {
      client.release();
    }

    await withRuntimeRepository(BUSINESS_A, async (repository) => {
      await expect(deleteUnusedService(repository, serviceId)).rejects.toMatchObject({
        code: "SERVICE_HAS_APPOINTMENTS",
        status: 409,
        message: "Este serviço já possui agendamentos e não pode ser excluído. Desative-o para impedir novos agendamentos.",
      });
    });

    await expect(
      pool.query(
        `select
           (select count(*)::int from app_private.service where id = $1) as services,
           (select count(*)::int from app_private.appointment where id = $2) as appointments,
           (select count(*)::int from app_private.schedule_occupancy where appointment_id = $2) as occupancies`,
        [serviceId, appointmentId],
      ),
    ).resolves.toMatchObject({ rows: [{ services: 1, appointments: 1, occupancies: 1 }] });
  });

  it("does not delete a Service outside the server-resolved BusinessScope", async () => {
    const serviceId = await insertService(BUSINESS_B, true);

    await withRuntimeRepository(BUSINESS_A, async (repository) => {
      await expect(deleteUnusedService(repository, serviceId)).rejects.toMatchObject({
        code: "SERVICE_NOT_FOUND",
        status: 404,
      });
    });

    await expect(
      pool.query("select count(*)::int as count from app_private.service where id = $1", [serviceId]),
    ).resolves.toMatchObject({ rows: [{ count: 1 }] });
  });

  it("makes concurrent delete requests deterministic", async () => {
    const serviceId = await insertService(BUSINESS_A, true);
    const results = await Promise.allSettled([
      withRuntimeRepository(BUSINESS_A, (repository) => deleteUnusedService(repository, serviceId)),
      withRuntimeRepository(BUSINESS_A, (repository) => deleteUnusedService(repository, serviceId)),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find((result) => result.status === "rejected");
    expect(rejected).toMatchObject({
      status: "rejected",
      reason: { code: "SERVICE_NOT_FOUND", status: 404 },
    });
  });

  it("serializes booking use of a Service before deletion and preserves occupancy", async () => {
    const serviceId = await insertService(BUSINESS_A, true);
    const bookingClient = await pool.connect();
    let appointmentId = "";

    try {
      await bookingClient.query("begin");
      await bookingClient.query(
        "select id from app_private.service where business_id = $1 and id = $2 for share",
        [BUSINESS_A, serviceId],
      );
      const deletion = withRuntimeRepository(BUSINESS_A, (repository) =>
        deleteUnusedService(repository, serviceId),
      );
      appointmentId = await insertAppointmentWithOccupancy(bookingClient, serviceId);
      await bookingClient.query("commit");

      await expect(deletion).rejects.toMatchObject({
        code: "SERVICE_HAS_APPOINTMENTS",
        status: 409,
      });
    } catch (error) {
      await bookingClient.query("rollback").catch(() => undefined);
      throw error;
    } finally {
      bookingClient.release();
    }

    await expect(
      pool.query(
        `select
           (select count(*)::int from app_private.appointment where id = $1) as appointments,
           (select count(*)::int from app_private.schedule_occupancy where appointment_id = $1) as occupancies`,
        [appointmentId],
      ),
    ).resolves.toMatchObject({ rows: [{ appointments: 1, occupancies: 1 }] });
  });
});
