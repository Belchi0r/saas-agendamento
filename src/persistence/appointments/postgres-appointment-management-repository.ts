import "server-only";

import type { Pool, PoolClient } from "pg";

import type {
  AppointmentManagementEvent,
  AppointmentManagementRepository,
  AppointmentManagementTransaction,
  LockedManagedAppointment,
  ManagementCapability,
} from "@/application/appointments/appointment-management-repository";
import type { BookingFacts } from "@/application/booking/public-booking-repository";
import type { DateAvailabilityException } from "@/domain/availability/date-availability";
import type { PublicAppointmentView } from "@/domain/booking/public-booking";
import type { BusinessScope } from "@/domain/business/business-scope";

export class PostgresAppointmentManagementRepository implements AppointmentManagementRepository {
  constructor(private readonly pool: Pool, readonly scope: BusinessScope) {}

  async transaction<T>(work: (transaction: AppointmentManagementTransaction) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query("begin");
      const result = await work(new ManagementTransaction(client, this.scope.businessId));
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  async findCustomerAppointment(capability: ManagementCapability) {
    const client = await this.pool.connect();
    try { return await findAppointment(client, this.scope.businessId, { capability }, false); }
    finally { client.release(); }
  }

  async findLatestCustomerManagementEvent(capability: ManagementCapability) {
    const result = await this.pool.query<{
      event_type: "RESCHEDULED" | "CANCELLED";
      actor_type: "ADMIN" | "CUSTOMER_TOKEN";
      occurred_at: Date;
      from_start_at: Date | null;
      to_start_at: Date | null;
      reason: string | null;
    }>(
      `select e.event_type,e.actor_type,e.occurred_at,e.from_start_at,e.to_start_at,
              e.details->>'reason' reason
         from app_private.appointment_access_token t
         join app_private.appointment a on a.id=t.appointment_id
         join app_private.appointment_event e on e.appointment_id=a.id
        where a.business_id=$1 and t.id=$2 and t.token_version=$3
          and t.revoked_at is null and (t.expires_at is null or t.expires_at > clock_timestamp())
          and e.event_type in ('RESCHEDULED','CANCELLED')
        order by e.appointment_version desc,e.occurred_at desc,e.id desc limit 1`,
      [this.scope.businessId, capability.tokenRef, capability.tokenVersion],
    );
    return result.rows[0] ? managementEvent(result.rows[0]) : null;
  }

  async findCustomerManagementSnapshot(capability: ManagementCapability) {
    const result = await this.pool.query<AppointmentRow & ManagementEventRow>(
      `select ${SELECT_APPOINTMENT_COLUMNS},
              e.event_type,e.actor_type,e.occurred_at,e.from_start_at,e.to_start_at,e.reason
         from app_private.appointment_access_token t
         join app_private.appointment a on a.id=t.appointment_id
         join app_private.business_scheduling_policy p on p.business_id=a.business_id
         left join lateral (
           select event_type,actor_type,occurred_at,from_start_at,to_start_at,details->>'reason' reason
             from app_private.appointment_event
            where appointment_id=a.id and event_type in ('RESCHEDULED','CANCELLED')
            order by appointment_version desc,occurred_at desc,id desc limit 1
         ) e on true
        where a.business_id=$1 and t.id=$2 and t.token_version=$3
          and t.revoked_at is null and (t.expires_at is null or t.expires_at > clock_timestamp())`,
      [this.scope.businessId, capability.tokenRef, capability.tokenVersion],
    );
    const row = result.rows[0];
    return row ? { appointment: managedView(row), latestEvent: managementEvent(row) } : null;
  }

  async loadAdminRescheduleFacts(appointmentId: string, localDate: string) {
    const client = await this.pool.connect();
    try {
      const appointment = await findAppointment(client, this.scope.businessId, { appointmentId }, false);
      if (!appointment) return null;
      return { appointment, facts: await loadFacts(client, this.scope.businessId, appointment, localDate, false) };
    } finally { client.release(); }
  }

  async loadCustomerRescheduleFacts(capability: ManagementCapability, localDate: string) {
    const client = await this.pool.connect();
    try {
      const appointment = await findAppointment(client, this.scope.businessId, { capability }, false);
      if (!appointment) return null;
      return { appointment, facts: await loadFacts(client, this.scope.businessId, appointment, localDate, false) };
    } finally { client.release(); }
  }
}

class ManagementTransaction implements AppointmentManagementTransaction {
  constructor(private readonly client: PoolClient, private readonly businessId: string) {}

  async lockBusiness() {
    await this.client.query("select id from app_private.business where id=$1 for share", [this.businessId]);
  }

  findAdminAppointmentForUpdate(appointmentId: string) {
    return findAppointment(this.client, this.businessId, { appointmentId }, true);
  }

  findCustomerAppointmentForUpdate(capability: ManagementCapability) {
    return findAppointment(this.client, this.businessId, { capability }, true);
  }

  loadRescheduleFacts(appointment: LockedManagedAppointment, localDate: string) {
    return loadFacts(this.client, this.businessId, appointment, localDate, true);
  }

  async cancel(input: Parameters<AppointmentManagementTransaction["cancel"]>[0]): Promise<PublicAppointmentView> {
    const version = input.appointment.version + 1;
    const updated = await this.client.query<AppointmentRow>(
      `update app_private.appointment a
          set status='CANCELLED',version=$3,cancelled_at=$4,cancellation_actor=$5,updated_at=$4
        where a.business_id=$1 and a.id=$2
      returning ${RETURNING_APPOINTMENT_COLUMNS}`,
      [this.businessId, input.appointment.appointmentId, version, input.occurredAt, input.actor],
    );
    await this.client.query(
      `update app_private.schedule_occupancy
          set released_at=$3
        where business_id=$1 and appointment_id=$2 and released_at is null`,
      [this.businessId, input.appointment.appointmentId, input.occurredAt],
    );
    await this.client.query(
      `insert into app_private.appointment_event
        (appointment_id,appointment_version,event_type,actor_type,occurred_at,
         from_status,to_status,from_start_at,to_start_at,from_end_at,to_end_at,details)
       values ($1,$2,'CANCELLED',$3,$4,'CONFIRMED','CANCELLED',$5,$5,$6,$6,$7::jsonb)`,
      [input.appointment.appointmentId, version, eventActor(input.actor), input.occurredAt,
        input.appointment.scheduledStartAt, input.appointment.scheduledEndAt,
        JSON.stringify({ schemaVersion: 1, reason: input.reason })],
    );
    return managedView(updated.rows[0]!);
  }

  async reschedule(input: Parameters<AppointmentManagementTransaction["reschedule"]>[0]): Promise<PublicAppointmentView> {
    const version = input.appointment.version + 1;
    await this.client.query(
      `update app_private.schedule_occupancy
          set occupied_period=tstzrange($3::timestamptz,$4::timestamptz,'[)')
        where business_id=$1 and appointment_id=$2 and released_at is null`,
      [this.businessId, input.appointment.appointmentId, input.scheduledStartAt, input.scheduledEndAt],
    );
    const updated = await this.client.query<AppointmentRow>(
      `update app_private.appointment a
          set version=$3,scheduled_start_at=$4,scheduled_end_at=$5,
              occupied_start_at=$4,occupied_end_at=$5,timezone_snapshot=$6,
              local_date_snapshot=$7::date,local_time_snapshot=$8::time,
              utc_offset_minutes_snapshot=$9,updated_at=$10
        where a.business_id=$1 and a.id=$2
      returning ${RETURNING_APPOINTMENT_COLUMNS}`,
      [this.businessId, input.appointment.appointmentId, version,
        input.scheduledStartAt, input.scheduledEndAt, input.timezone,
        input.localDate, input.localTime, input.utcOffsetMinutes, input.occurredAt],
    );
    await this.client.query(
      `insert into app_private.appointment_event
        (appointment_id,appointment_version,event_type,actor_type,occurred_at,
         from_status,to_status,from_start_at,to_start_at,from_end_at,to_end_at,details)
       values ($1,$2,'RESCHEDULED',$3,$4,'CONFIRMED','CONFIRMED',$5,$6,$7,$8,$9::jsonb)`,
      [input.appointment.appointmentId, version, eventActor(input.actor), input.occurredAt,
        input.appointment.scheduledStartAt, input.scheduledStartAt,
        input.appointment.scheduledEndAt, input.scheduledEndAt,
        JSON.stringify({ schemaVersion: 1 })],
    );
    return managedView(updated.rows[0]!);
  }
}

const SELECT_APPOINTMENT_COLUMNS = `a.id appointment_id,a.service_id,a.status,a.version,
  a.service_name_snapshot,a.service_duration_minutes_snapshot,a.service_price_minor_snapshot,
  a.currency_code_snapshot,a.customer_name_snapshot,a.customer_whatsapp_snapshot,
  a.scheduled_start_at,a.scheduled_end_at,a.occupied_start_at,a.occupied_end_at,
  a.timezone_snapshot,a.local_date_snapshot::text,a.local_time_snapshot::text,
  a.utc_offset_minutes_snapshot,p.cancellation_enabled,p.cancellation_notice_minutes`;

const RETURNING_APPOINTMENT_COLUMNS = `a.id appointment_id,a.service_id,a.status,a.version,
  a.service_name_snapshot,a.service_duration_minutes_snapshot,a.service_price_minor_snapshot,
  a.currency_code_snapshot,a.customer_name_snapshot,a.customer_whatsapp_snapshot,
  a.scheduled_start_at,a.scheduled_end_at,a.occupied_start_at,a.occupied_end_at,
  a.timezone_snapshot,a.local_date_snapshot::text,a.local_time_snapshot::text,
  a.utc_offset_minutes_snapshot,false cancellation_enabled,null::integer cancellation_notice_minutes`;

async function findAppointment(
  client: PoolClient,
  businessId: string,
  selector: Readonly<{ appointmentId?: string; capability?: ManagementCapability }>,
  locked: boolean,
): Promise<LockedManagedAppointment | null> {
  const capability = selector.capability;
  const result = capability
    ? await client.query<AppointmentRow>(
      `select ${SELECT_APPOINTMENT_COLUMNS}
         from app_private.appointment_access_token t
         join app_private.appointment a on a.id=t.appointment_id
         join app_private.business_scheduling_policy p on p.business_id=a.business_id
        where a.business_id=$1 and t.id=$2 and t.token_version=$3
          and t.revoked_at is null and (t.expires_at is null or t.expires_at > clock_timestamp())
        ${locked ? "for update of a,t" : ""}`,
      [businessId, capability.tokenRef, capability.tokenVersion],
    )
    : await client.query<AppointmentRow>(
      `select ${SELECT_APPOINTMENT_COLUMNS}
         from app_private.appointment a
         join app_private.business_scheduling_policy p on p.business_id=a.business_id
        where a.business_id=$1 and a.id=$2 ${locked ? "for update of a" : ""}`,
      [businessId, selector.appointmentId],
    );
  return result.rows[0] ? managedView(result.rows[0]) : null;
}

async function loadFacts(
  client: PoolClient,
  businessId: string,
  appointment: LockedManagedAppointment,
  localDate: string,
  locked: boolean,
): Promise<BookingFacts> {
  const profile = await client.query<ProfileRow>(
    `select b.timezone,b.public_booking_enabled,b.availability_version,
            p.minimum_lead_minutes,p.booking_horizon_days,p.slot_step_minutes,
            p.buffer_minutes,p.configuration_confirmed_at,p.version policy_version
       from app_private.business b
       join app_private.business_scheduling_policy p on p.business_id=b.id
      where b.id=$1 ${locked ? "for share of b" : ""}`,
    [businessId],
  );
  const row = profile.rows[0];
  if (!row) return emptyFacts();
  const calendar = await client.query<CalendarRow>(
    `select
      coalesce((select jsonb_agg(jsonb_build_object('id',w.id,'business_id',w.business_id,
        'weekday',w.weekday,'start_local_time',w.start_local_time::text,'end_local_time',w.end_local_time::text,
        'created_at',w.created_at,'updated_at',w.updated_at) order by w.start_local_time,w.id)
        from app_private.weekly_working_window w where w.business_id=$1 and w.weekday=extract(isodow from $2::date)), '[]'::jsonb) windows,
      coalesce((select jsonb_agg(jsonb_build_object('id',b.id,'business_id',b.business_id,
        'weekday',b.weekday,'start_local_time',b.start_local_time::text,'end_local_time',b.end_local_time::text)
        order by b.start_local_time,b.id) from app_private.weekly_break b
        where b.business_id=$1 and b.weekday=extract(isodow from $2::date)), '[]'::jsonb) breaks,
      (select jsonb_build_object('id',e.id,'business_id',e.business_id,'local_date',e.local_date::text,
        'mode',e.mode,'private_note',e.private_note,'version',e.version,'created_at',e.created_at,'updated_at',e.updated_at,
        'working_windows',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'date_exception_id',x.date_exception_id,
          'start_local_time',x.start_local_time::text,'end_local_time',x.end_local_time::text) order by x.start_local_time,x.id)
          from app_private.exception_working_window x where x.date_exception_id=e.id),'[]'::jsonb))
        from app_private.date_availability_exception e where e.business_id=$1 and e.local_date=$2::date) exception,
      coalesce((select jsonb_agg(jsonb_build_object('start_at',lower(o.occupied_period)::text,
        'end_at',upper(o.occupied_period)::text) order by lower(o.occupied_period),o.id)
        from app_private.schedule_occupancy o where o.business_id=$1 and o.released_at is null
          and o.appointment_id is distinct from $3::uuid), '[]'::jsonb) occupancies`,
    [businessId, localDate, appointment.appointmentId],
  );
  const data = calendar.rows[0]!;
  return {
    business: { timezone: row.timezone, publicBookingEnabled: row.public_booking_enabled, availabilityVersion: row.availability_version },
    policy: { minimumLeadMinutes: row.minimum_lead_minutes, bookingHorizonDays: row.booking_horizon_days,
      slotStepMinutes: row.slot_step_minutes, bufferMinutes: row.buffer_minutes,
      configurationConfirmedAt: row.configuration_confirmed_at, version: row.policy_version },
    service: { id: appointment.serviceId, name: appointment.serviceName, description: null,
      durationMinutes: appointment.durationMinutes, priceMinor: appointment.priceMinor,
      currencyCode: appointment.currencyCode, active: true, version: 1 },
    weeklyWorkingWindows: data.windows.map((w) => ({ id:w.id,businessId:w.business_id,weekday:w.weekday,
      startLocalTime:w.start_local_time.slice(0,5),endLocalTime:w.end_local_time.slice(0,5),
      createdAt:new Date(w.created_at),updatedAt:new Date(w.updated_at) })),
    weeklyBreaks: data.breaks.map((b) => ({ id:b.id,businessId:b.business_id,weekday:b.weekday,
      startLocalTime:b.start_local_time.slice(0,5),endLocalTime:b.end_local_time.slice(0,5) })),
    dateException: data.exception ? mapException(data.exception) : null,
    scheduleOccupancies: data.occupancies.map((o) => ({ startAtUtc:new Date(o.start_at).toISOString(),endAtUtc:new Date(o.end_at).toISOString() })),
  };
}

function emptyFacts(): BookingFacts {
  return { business:null,policy:null,service:null,weeklyWorkingWindows:[],weeklyBreaks:[],dateException:null,scheduleOccupancies:[] };
}

function mapException(row: ExceptionJson): DateAvailabilityException {
  return { id:row.id,businessId:row.business_id,localDate:row.local_date,mode:row.mode,
    privateNote:row.private_note,version:row.version,createdAt:new Date(row.created_at),updatedAt:new Date(row.updated_at),
    workingWindows:row.working_windows.map((w) => ({ id:w.id,dateExceptionId:w.date_exception_id,
      startLocalTime:w.start_local_time.slice(0,5),endLocalTime:w.end_local_time.slice(0,5) })) };
}

function managedView(row: AppointmentRow): LockedManagedAppointment {
  return { appointmentId:row.appointment_id,status:row.status,version:row.version,serviceId:row.service_id,
    serviceName:row.service_name_snapshot,durationMinutes:row.service_duration_minutes_snapshot,
    priceMinor:row.service_price_minor_snapshot,currencyCode:row.currency_code_snapshot,
    customerName:row.customer_name_snapshot,customerWhatsapp:row.customer_whatsapp_snapshot,
    scheduledStartAt:row.scheduled_start_at.toISOString(),scheduledEndAt:row.scheduled_end_at.toISOString(),
    occupiedStartAt:row.occupied_start_at.toISOString(),occupiedEndAt:row.occupied_end_at.toISOString(),
    timezone:row.timezone_snapshot,localDate:row.local_date_snapshot,localTime:row.local_time_snapshot.slice(0,5),
    utcOffsetMinutes:row.utc_offset_minutes_snapshot,cancellationEnabled:row.cancellation_enabled,
    cancellationNoticeMinutes:row.cancellation_notice_minutes };
}

type AppointmentRow={appointment_id:string;service_id:string;status:PublicAppointmentView["status"];version:number;
  service_name_snapshot:string;service_duration_minutes_snapshot:number;service_price_minor_snapshot:number;
  currency_code_snapshot:string;customer_name_snapshot:string;customer_whatsapp_snapshot:string;
  scheduled_start_at:Date;scheduled_end_at:Date;occupied_start_at:Date;occupied_end_at:Date;
  timezone_snapshot:string;local_date_snapshot:string;local_time_snapshot:string;utc_offset_minutes_snapshot:number;
  cancellation_enabled:boolean;cancellation_notice_minutes:number|null};
type ManagementEventRow={event_type:"RESCHEDULED"|"CANCELLED"|null;actor_type:"ADMIN"|"CUSTOMER_TOKEN"|null;
  occurred_at:Date|null;from_start_at:Date|null;to_start_at:Date|null;reason:string|null};
type ProfileRow={timezone:string|null;public_booking_enabled:boolean;availability_version:number;
  minimum_lead_minutes:number;booking_horizon_days:number;slot_step_minutes:number;buffer_minutes:number|null;
  configuration_confirmed_at:Date;policy_version:number};
type WindowJson={id:string;business_id:string;weekday:1|2|3|4|5|6|7;start_local_time:string;end_local_time:string;created_at:string;updated_at:string};
type BreakJson=Omit<WindowJson,"created_at"|"updated_at">;
type ExceptionWindowJson={id:string;date_exception_id:string;start_local_time:string;end_local_time:string};
type ExceptionJson={id:string;business_id:string;local_date:string;mode:"CLOSED"|"REPLACE";private_note:string|null;
  version:number;created_at:string;updated_at:string;working_windows:ExceptionWindowJson[]};
type CalendarRow={windows:WindowJson[];breaks:BreakJson[];exception:ExceptionJson|null;occupancies:Array<{start_at:string;end_at:string}>};

function eventActor(actor:"ADMIN"|"CUSTOMER"){return actor==="CUSTOMER"?"CUSTOMER_TOKEN":"ADMIN";}

function managementEvent(row: ManagementEventRow): AppointmentManagementEvent | null {
  return row.event_type && row.actor_type && row.occurred_at ? {
    eventType: row.event_type, actorType: row.actor_type, occurredAt: row.occurred_at,
    fromStartAt: row.from_start_at, toStartAt: row.to_start_at, reason: row.reason,
  } : null;
}
