import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const databaseUrl = process.env.TEST_DATABASE_URL;
const databaseSuite = databaseUrl ? describe : describe.skip;

databaseSuite("Sprint 5.1 runtime grant repair on real PostgreSQL", () => {
  const pool = new Pool({
    connectionString: databaseUrl ?? "postgresql://invalid.invalid/postgres",
    max: 2,
  });

  beforeAll(async () => {
    await pool.query("select 1");
  });

  afterAll(async () => {
    await pool.end();
  });

  async function queryAsRuntime(sql: string): Promise<void> {
    const client = await pool.connect();

    try {
      await client.query("begin");
      await client.query("set local role barber_runtime");
      await client.query(sql);
    } finally {
      await client.query("rollback").catch(() => undefined);
      client.release();
    }
  }

  it("keeps the runtime role limited to the repaired scheduling columns", async () => {
    const result = await pool.query<{
      appointmentColumns: boolean[];
      appointmentCustomerSnapshotUpdate: boolean;
      occupancyPeriodUpdate: boolean;
      occupancyDelete: boolean;
      policyColumns: boolean[];
      policyConfigurationUpdate: boolean;
      businessTableUpdate: boolean;
      serviceTableUpdate: boolean;
      serviceDelete: boolean;
    }>(`
      select
        array[
          has_column_privilege('barber_runtime', 'app_private.appointment', 'scheduled_start_at', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.appointment', 'scheduled_end_at', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.appointment', 'occupied_start_at', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.appointment', 'occupied_end_at', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.appointment', 'timezone_snapshot', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.appointment', 'local_date_snapshot', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.appointment', 'local_time_snapshot', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.appointment', 'utc_offset_minutes_snapshot', 'UPDATE')
        ] as "appointmentColumns",
        has_column_privilege('barber_runtime', 'app_private.appointment', 'customer_name_snapshot', 'UPDATE') as "appointmentCustomerSnapshotUpdate",
        has_column_privilege('barber_runtime', 'app_private.schedule_occupancy', 'occupied_period', 'UPDATE') as "occupancyPeriodUpdate",
        has_table_privilege('barber_runtime', 'app_private.schedule_occupancy', 'DELETE') as "occupancyDelete",
        array[
          has_column_privilege('barber_runtime', 'app_private.business_scheduling_policy', 'cancellation_enabled', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.business_scheduling_policy', 'cancellation_notice_minutes', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.business_scheduling_policy', 'version', 'UPDATE'),
          has_column_privilege('barber_runtime', 'app_private.business_scheduling_policy', 'updated_at', 'UPDATE')
        ] as "policyColumns",
        has_column_privilege('barber_runtime', 'app_private.business_scheduling_policy', 'configuration_confirmed_at', 'UPDATE') as "policyConfigurationUpdate",
        has_table_privilege('barber_runtime', 'app_private.business', 'UPDATE') as "businessTableUpdate",
        has_table_privilege('barber_runtime', 'app_private.service', 'UPDATE') as "serviceTableUpdate",
        has_table_privilege('barber_runtime', 'app_private.service', 'DELETE') as "serviceDelete"
    `);

    expect(result.rows[0]).toEqual({
      appointmentColumns: Array(8).fill(true),
      appointmentCustomerSnapshotUpdate: false,
      occupancyPeriodUpdate: true,
      occupancyDelete: false,
      policyColumns: Array(4).fill(true),
      policyConfigurationUpdate: false,
      businessTableUpdate: false,
      serviceTableUpdate: false,
      serviceDelete: true,
    });
  });

  it("keeps browser and service roles outside app_private when they exist locally", async () => {
    const result = await pool.query<{
      roleName: string;
      roleExists: boolean;
      schemaUsage: boolean;
      selectAllowed: boolean;
      insertAllowed: boolean;
      updateAllowed: boolean;
      deleteAllowed: boolean;
    }>(`
      with roles("roleName") as (
        values ('anon'), ('authenticated'), ('service_role')
      )
      select
        roles."roleName",
        pg_roles.oid is not null as "roleExists",
        coalesce(has_schema_privilege(pg_roles.oid, 'app_private', 'USAGE'), false) as "schemaUsage",
        coalesce(has_table_privilege(pg_roles.oid, 'app_private.appointment', 'SELECT'), false) as "selectAllowed",
        coalesce(has_table_privilege(pg_roles.oid, 'app_private.appointment', 'INSERT'), false) as "insertAllowed",
        coalesce(has_table_privilege(pg_roles.oid, 'app_private.appointment', 'UPDATE'), false) as "updateAllowed",
        coalesce(has_table_privilege(pg_roles.oid, 'app_private.appointment', 'DELETE'), false) as "deleteAllowed"
      from roles
      left join pg_roles on pg_roles.rolname = roles."roleName"
      order by "roleName"
    `);

    expect(result.rows.map(({ roleName }) => roleName)).toEqual([
      "anon",
      "authenticated",
      "service_role",
    ]);
    expect(result.rows).toEqual([
      {
        roleName: "anon",
        roleExists: expect.any(Boolean),
        schemaUsage: false,
        selectAllowed: false,
        insertAllowed: false,
        updateAllowed: false,
        deleteAllowed: false,
      },
      {
        roleName: "authenticated",
        roleExists: expect.any(Boolean),
        schemaUsage: false,
        selectAllowed: false,
        insertAllowed: false,
        updateAllowed: false,
        deleteAllowed: false,
      },
      {
        roleName: "service_role",
        roleExists: expect.any(Boolean),
        schemaUsage: false,
        selectAllowed: false,
        insertAllowed: false,
        updateAllowed: false,
        deleteAllowed: false,
      },
    ]);
  });

  it("permits only the intended update statements to the runtime role", async () => {
    await expect(
      queryAsRuntime(`
        update app_private.appointment
           set scheduled_start_at = scheduled_start_at,
               scheduled_end_at = scheduled_end_at,
               occupied_start_at = occupied_start_at,
               occupied_end_at = occupied_end_at,
               timezone_snapshot = timezone_snapshot,
               local_date_snapshot = local_date_snapshot,
               local_time_snapshot = local_time_snapshot,
               utc_offset_minutes_snapshot = utc_offset_minutes_snapshot
         where false
      `),
    ).resolves.toBeUndefined();
    await expect(
      queryAsRuntime(
        "update app_private.schedule_occupancy set occupied_period = occupied_period where false",
      ),
    ).resolves.toBeUndefined();
    await expect(
      queryAsRuntime(`
        update app_private.business_scheduling_policy
           set cancellation_enabled = cancellation_enabled,
               cancellation_notice_minutes = cancellation_notice_minutes,
               version = version,
               updated_at = updated_at
         where false
      `),
    ).resolves.toBeUndefined();
    await expect(
      queryAsRuntime(
        "update app_private.appointment set customer_name_snapshot = customer_name_snapshot where false",
      ),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(
      queryAsRuntime(
        "delete from app_private.schedule_occupancy where false",
      ),
    ).rejects.toMatchObject({ code: "42501" });
  });
});
