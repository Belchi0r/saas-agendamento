import { randomBytes } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only",()=>({}));

import { cancelAppointment, rescheduleAppointment } from "@/application/appointments/appointment-management-use-cases";
import { confirmAdminBooking, confirmPublicBooking, exchangeManagementToken } from "@/application/booking/public-booking-use-cases";
import { authorizeManagementCapability, managementHandleFromCookie } from "@/application/appointments/management-capability";
import { updateCancellationPolicy } from "@/application/agenda/operational-agenda-use-cases";
import { PostgresOperationalAgendaRepository } from "@/persistence/agenda/postgres-operational-agenda-repository";
import type { PublicBookingCommand } from "@/domain/booking/public-booking";
import { businessScopeFromServer } from "@/domain/business/business-scope";
import type { BookingSecrets } from "@/infrastructure/security/booking-secrets";
import { PostgresAppointmentManagementRepository } from "@/persistence/appointments/postgres-appointment-management-repository";
import { PostgresPublicBookingRepository } from "@/persistence/booking/postgres-public-booking-repository";

const databaseUrl=process.env.TEST_DATABASE_URL;
const databaseSuite=databaseUrl?describe:describe.skip;
const BUSINESS="61000000-0000-4000-8000-000000000001";
const ADMIN="62000000-0000-4000-8000-000000000001";
const SERVICE="63000000-0000-4000-8000-000000000001";
const RUNTIME_LOGIN="barber_runtime_sprint51_login";
const RUNTIME_PASSWORD="sprint51-runtime-password";
const NOW=new Date("2026-08-27T12:00:00Z");
const secrets:BookingSecrets={tokenPepper:randomBytes(32),idempotencyPepper:randomBytes(32),
  envelopeKeys:new Map([["env-v1",randomBytes(32)]]),activeEnvelopeKeyVersion:"env-v1",capabilitySigningKey:randomBytes(32)};

databaseSuite("Sprint 5.1 cancel and reschedule on real PostgreSQL",()=>{
  const pool=new Pool({connectionString:databaseUrl??"postgresql://invalid.invalid/postgres",max:16});
  const runtimeUrl=new URL(databaseUrl??"postgresql://invalid.invalid/postgres");
  runtimeUrl.username=RUNTIME_LOGIN;runtimeUrl.password=RUNTIME_PASSWORD;
  const runtimePool=new Pool({connectionString:runtimeUrl.toString(),max:12});
  const scope=businessScopeFromServer(BUSINESS,"admin-auth-user");
  const booking=new PostgresPublicBookingRepository(runtimePool,scope);
  const management=new PostgresAppointmentManagementRepository(runtimePool,scope);
  const agenda=new PostgresOperationalAgendaRepository(runtimePool,scope);

  beforeAll(async()=>{
    await pool.query(`do $$ begin if not exists(select 1 from pg_roles where rolname='${RUNTIME_LOGIN}') then create role ${RUNTIME_LOGIN} login inherit password '${RUNTIME_PASSWORD}'; end if; end $$; alter role ${RUNTIME_LOGIN} login inherit password '${RUNTIME_PASSWORD}'; grant barber_runtime to ${RUNTIME_LOGIN};`);
    await runtimePool.query("select 1");
  });

  beforeEach(async()=>{
    await pool.query(`begin;
      update app_private.appointment set status='CANCELLED',cancelled_at=clock_timestamp(),cancellation_actor='ADMIN' where status='CONFIRMED';
      update app_private.blocked_period set active=false where active;
      update app_private.schedule_occupancy set released_at=coalesce(released_at,clock_timestamp());commit;`);
    for(const table of ["idempotency_request","appointment_access_token","appointment_event","schedule_occupancy","appointment","customer","blocked_period","exception_working_window","date_availability_exception","weekly_break","weekly_working_window","business_scheduling_policy","service","business"]){
      await pool.query(`delete from app_private.${table}`);
    }
    await pool.query(`insert into app_private.business(id,public_name,timezone,currency_code,admin_auth_user_id,public_booking_enabled)
      values($1,'Sprint 5.1','America/Sao_Paulo','BRL',$2,true)`,[BUSINESS,ADMIN]);
    await pool.query(`insert into app_private.business_scheduling_policy
      (business_id,minimum_lead_minutes,booking_horizon_days,slot_step_minutes,buffer_minutes,cancellation_enabled,cancellation_notice_minutes,configuration_confirmed_at)
      values($1,0,30,15,null,true,60,$2)`,[BUSINESS,NOW]);
    await pool.query(`insert into app_private.service(id,business_id,name,description,price_minor,currency_code,duration_minutes,active)
      values($1,$2,'Corte snapshot','Original',5000,'BRL',45,true)`,[SERVICE,BUSINESS]);
    await pool.query(`insert into app_private.weekly_working_window(business_id,weekday,start_local_time,end_local_time)
      values($1,1,'09:00','18:00')`,[BUSINESS]);
  });

  afterAll(async()=>{await runtimePool.end();await pool.end();});

  it("cancels for ADMIN and CUSTOMER, records actor/reason, and keeps the capability usable",async()=>{
    const adminCreated=await admin("09:00","Admin cancel","s51-admin-cancel-01");
    await cancelAppointment(management,{actor:"ADMIN",appointmentId:adminCreated.appointment.appointmentId,expectedVersion:1,reason:"Pedido registrado"},NOW);
    const adminState=await state(adminCreated.appointment.appointmentId);
    expect(adminState).toMatchObject({status:"CANCELLED",version:2,released_at:NOW,event_type:"CANCELLED",actor_type:"ADMIN",reason:"Pedido registrado"});

    const customerCreated=await publicBooking("10:00","Cliente cancel","s51-customer-cancel");
    const capability=await capabilityFor(customerCreated.appointment.appointmentId);
    await cancelAppointment(management,{actor:"CUSTOMER",capability,expectedVersion:1},NOW);
    expect(await booking.findManagedAppointment(capability.tokenRef,capability.tokenVersion)).toMatchObject({status:"CANCELLED",version:2});
    expect(await state(customerCreated.appointment.appointmentId)).toMatchObject({status:"CANCELLED",version:2,actor_type:"CUSTOMER_TOKEN"});
  });

  it("blocks customer cancellation by current policy without changing Appointment or occupancy",async()=>{
    await pool.query("update app_private.business_scheduling_policy set cancellation_enabled=false,cancellation_notice_minutes=null where business_id=$1",[BUSINESS]);
    const created=await publicBooking("09:00","Política","s51-policy-block-01");
    const capability=await capabilityFor(created.appointment.appointmentId);
    await expect(cancelAppointment(management,{actor:"CUSTOMER",capability,expectedVersion:1},NOW))
      .rejects.toMatchObject({code:"CUSTOMER_CANCELLATION_BLOCKED",status:409});
    expect(await state(created.appointment.appointmentId)).toMatchObject({status:"CONFIRMED",version:1,released_at:null});
  });

  it("reschedules ADMIN and CUSTOMER atomically while preserving all non-schedule snapshots",async()=>{
    const adminCreated=await admin("09:00","Admin move","s51-admin-move-001");
    const moved=await rescheduleAppointment(management,{actor:"ADMIN",appointmentId:adminCreated.appointment.appointmentId,expectedVersion:1,localDate:"2026-08-31",localTime:"10:00"},NOW);
    expect(moved).toMatchObject({status:"CONFIRMED",version:2,localTime:"10:00",serviceName:"Corte snapshot",customerName:"Admin move",priceMinor:5000,durationMinutes:45});
    expect(await state(adminCreated.appointment.appointmentId)).toMatchObject({status:"CONFIRMED",version:2,released_at:null,event_type:"RESCHEDULED",actor_type:"ADMIN"});

    const customerCreated=await publicBooking("11:00","Customer move","s51-customer-move1");
    const capability=await capabilityFor(customerCreated.appointment.appointmentId);
    await rescheduleAppointment(management,{actor:"CUSTOMER",capability,expectedVersion:1,localDate:"2026-08-31",localTime:"12:00"},NOW);
    expect(capability.tokenVersion).toBe(1);
    expect(await booking.findManagedAppointment(capability.tokenRef,capability.tokenVersion)).toMatchObject({status:"CONFIRMED",version:2,localTime:"12:00"});
    expect(await management.findCustomerManagementSnapshot(capability)).toMatchObject({
      appointment:{status:"CONFIRMED",version:2,localTime:"12:00"},
      latestEvent:{eventType:"RESCHEDULED",actorType:"CUSTOMER_TOKEN"},
    });
    const durable=await pool.query(`select a.local_time_snapshot::text appointment_local_time,a.scheduled_start_at,a.scheduled_end_at,
      lower(o.occupied_period) occupied_start_at,upper(o.occupied_period) occupied_end_at,o.released_at,e.from_start_at,e.to_start_at,e.event_type,e.actor_type
      from app_private.appointment a join app_private.schedule_occupancy o on o.appointment_id=a.id
      join app_private.appointment_event e on e.appointment_id=a.id and e.appointment_version=a.version
      where a.id=$1`,[customerCreated.appointment.appointmentId]);
    expect(durable.rows[0]).toMatchObject({appointment_local_time:"12:00:00",released_at:null,event_type:"RESCHEDULED",actor_type:"CUSTOMER_TOKEN"});
    expect(durable.rows[0].scheduled_start_at.toISOString()).toBe("2026-08-31T15:00:00.000Z");
    expect(durable.rows[0].scheduled_end_at.toISOString()).toBe("2026-08-31T15:45:00.000Z");
    expect(durable.rows[0].occupied_start_at.toISOString()).toBe("2026-08-31T15:00:00.000Z");
    expect(durable.rows[0].occupied_end_at.toISOString()).toBe("2026-08-31T15:45:00.000Z");
    expect(durable.rows[0].from_start_at.toISOString()).toBe("2026-08-31T14:00:00.000Z");
    expect(durable.rows[0].to_start_at.toISOString()).toBe("2026-08-31T15:00:00.000Z");
  });

  it("preserves A when B conflicts with another Appointment or BlockedPeriod",async()=>{
    const first=await admin("09:00","Mantém A","s51-preserve-a-001");
    await admin("10:00","Ocupa B","s51-occupy-b-0001");
    await expect(rescheduleAppointment(management,{actor:"ADMIN",appointmentId:first.appointment.appointmentId,expectedVersion:1,localDate:"2026-08-31",localTime:"10:00"},NOW))
      .rejects.toMatchObject({code:"RESCHEDULE_SLOT_UNAVAILABLE",status:409});
    expect(await state(first.appointment.appointmentId)).toMatchObject({status:"CONFIRMED",version:1,local_time_snapshot:"09:00:00",released_at:null});

    const blockId="64000000-0000-4000-8000-000000000001";
    const blockClient=await pool.connect();
    try{
      await blockClient.query("begin");
      await blockClient.query(`insert into app_private.blocked_period(id,business_id,start_at,end_at,timezone_snapshot)
        values($1,$2,'2026-08-31T14:00:00Z','2026-08-31T15:00:00Z','America/Sao_Paulo')`,[blockId,BUSINESS]);
      await blockClient.query(`insert into app_private.schedule_occupancy(business_id,blocked_period_id,occupied_period)
        values($2,$1,tstzrange('2026-08-31T14:00:00Z','2026-08-31T15:00:00Z','[)'))`,[blockId,BUSINESS]);
      await blockClient.query("commit");
    }finally{await blockClient.query("rollback").catch(()=>undefined);blockClient.release();}
    await expect(rescheduleAppointment(management,{actor:"ADMIN",appointmentId:first.appointment.appointmentId,expectedVersion:1,localDate:"2026-08-31",localTime:"11:00"},NOW))
      .rejects.toMatchObject({code:"RESCHEDULE_SLOT_UNAVAILABLE",status:409});
    expect(await state(first.appointment.appointmentId)).toMatchObject({version:1,local_time_snapshot:"09:00:00",released_at:null});
  });

  it("serializes reschedule × booking so exactly one owns B",async()=>{
    const current=await admin("09:00","Current","s51-race-current01");
    const settled=await behindBusinessBarrier(2,[
      ()=>rescheduleAppointment(management,{actor:"ADMIN",appointmentId:current.appointment.appointmentId,expectedVersion:1,localDate:"2026-08-31",localTime:"13:00"},NOW),
      ()=>admin("13:00","New booking","s51-race-booking01"),
    ]);
    expect(settled.filter(item=>item.status==="fulfilled")).toHaveLength(1);
    expect((await pool.query(`select count(*)::int count from app_private.schedule_occupancy where business_id=$1 and released_at is null and occupied_period && tstzrange('2026-08-31T16:00:00Z','2026-08-31T16:45:00Z','[)')`,[BUSINESS])).rows[0].count).toBe(1);
  });

  it("serializes reschedule × reschedule with one event and no partial state",async()=>{
    const current=await admin("09:00","Double move","s51-double-move-01");
    const settled=await behindBusinessBarrier(2,[
      ()=>rescheduleAppointment(management,{actor:"ADMIN",appointmentId:current.appointment.appointmentId,expectedVersion:1,localDate:"2026-08-31",localTime:"14:00"},NOW),
      ()=>rescheduleAppointment(management,{actor:"ADMIN",appointmentId:current.appointment.appointmentId,expectedVersion:1,localDate:"2026-08-31",localTime:"15:00"},NOW),
    ]);
    expect(settled.filter(item=>item.status==="fulfilled")).toHaveLength(1);
    const final=await state(current.appointment.appointmentId);
    expect(final.version).toBe(2);expect(["14:00:00","15:00:00"]).toContain(final.local_time_snapshot);
    expect((await pool.query("select count(*)::int count from app_private.appointment_event where appointment_id=$1 and event_type='RESCHEDULED'",[current.appointment.appointmentId])).rows[0].count).toBe(1);
  });

  it("serializes cancel × cancel and cancel × reschedule without cancelled active occupancy",async()=>{
    const twice=await admin("09:00","Double cancel","s51-double-cancel1");
    const cancels=await behindBusinessBarrier(2,[
      ()=>cancelAppointment(management,{actor:"ADMIN",appointmentId:twice.appointment.appointmentId,expectedVersion:1},NOW),
      ()=>cancelAppointment(management,{actor:"ADMIN",appointmentId:twice.appointment.appointmentId,expectedVersion:1},NOW),
    ]);
    expect(cancels.filter(item=>item.status==="fulfilled")).toHaveLength(1);
    expect(await state(twice.appointment.appointmentId)).toMatchObject({status:"CANCELLED",version:2});

    const mixed=await admin("10:00","Mixed","s51-cancel-move-01");
    const mixedResults=await behindBusinessBarrier(2,[
      ()=>cancelAppointment(management,{actor:"ADMIN",appointmentId:mixed.appointment.appointmentId,expectedVersion:1},NOW),
      ()=>rescheduleAppointment(management,{actor:"ADMIN",appointmentId:mixed.appointment.appointmentId,expectedVersion:1,localDate:"2026-08-31",localTime:"16:00"},NOW),
    ]);
    expect(mixedResults.filter(item=>item.status==="fulfilled")).toHaveLength(1);
    const final=await state(mixed.appointment.appointmentId);
    if(final.status==="CANCELLED") expect(final.released_at).not.toBeNull();
    else expect(final).toMatchObject({status:"CONFIRMED",local_time_snapshot:"16:00:00",released_at:null});
    expect((await pool.query(`select count(*)::int count from app_private.appointment a join app_private.schedule_occupancy o on o.appointment_id=a.id where a.id=$1 and a.status='CANCELLED' and o.released_at is null`,[mixed.appointment.appointmentId])).rows[0].count).toBe(0);
  });

  it("keeps A, B, and C independently addressable after exchange and customer mutations",async()=>{
    const a=await publicBooking("09:00","Cliente A","p0-device-a-0001");
    const b=await publicBooking("10:00","Cliente B","p0-device-b-0001");
    const aCookie=await exchangeManagementToken(booking,tokenFrom(a.managementLink),secrets,NOW);
    const bCookie=await exchangeManagementToken(booking,tokenFrom(b.managementLink),secrets,NOW);
    const aHandle=managementHandleFromCookie(aCookie,secrets,NOW);
    const bHandle=managementHandleFromCookie(bCookie,secrets,NOW);
    expect(aHandle).not.toBe(bHandle);
    const aCapability=authorizeManagementCapability(aCookie,secrets,NOW,aHandle);
    const bCapability=authorizeManagementCapability(bCookie,secrets,NOW,bHandle);
    await rescheduleAppointment(management,{actor:"CUSTOMER",capability:aCapability,expectedVersion:1,localDate:"2026-08-31",localTime:"11:00"},NOW);
    expect(await management.findCustomerAppointment(aCapability)).toMatchObject({customerName:"Cliente A",localTime:"11:00",version:2});
    expect(await management.findCustomerAppointment(bCapability)).toMatchObject({customerName:"Cliente B",localTime:"10:00",version:1});
    await cancelAppointment(management,{actor:"CUSTOMER",capability:bCapability,expectedVersion:1},NOW);
    const c=await publicBooking("12:00","Cliente C","p0-device-c-0001");
    const cCookie=await exchangeManagementToken(booking,tokenFrom(c.managementLink),secrets,NOW);
    const cHandle=managementHandleFromCookie(cCookie,secrets,NOW);
    expect(new Set([aHandle,bHandle,cHandle]).size).toBe(3);
    expect(await management.findCustomerAppointment(aCapability)).toMatchObject({status:"CONFIRMED",localTime:"11:00"});
    expect(await management.findCustomerAppointment(bCapability)).toMatchObject({status:"CANCELLED",localTime:"10:00"});
    expect(await management.findCustomerAppointment(authorizeManagementCapability(cCookie,secrets,NOW,cHandle))).toMatchObject({status:"CONFIRMED",customerName:"Cliente C"});
  });

  it("updates cancellation policy through the least-privilege runtime role",async()=>{
    const current=await agenda.getCancellationPolicy();
    const disabled=await updateCancellationPolicy(agenda,{enabled:false,noticeMinutes:60,expectedVersion:current.version},NOW);
    expect(disabled).toMatchObject({enabled:false,noticeMinutes:null,version:current.version+1});
    const enabled=await updateCancellationPolicy(agenda,{enabled:true,noticeMinutes:60,expectedVersion:disabled.version},NOW);
    expect(enabled).toMatchObject({enabled:true,noticeMinutes:60,version:disabled.version+1});
    await expect(agenda.getCancellationPolicy()).resolves.toMatchObject({enabled:true,noticeMinutes:60,version:enabled.version});
  });

  function admin(localTime:string,name:string,key:string){return confirmAdminBooking(booking,command(localTime,name),key,secrets.idempotencyPepper,NOW);}
  function publicBooking(localTime:string,name:string,key:string){return confirmPublicBooking(booking,command(localTime,name),key,secrets,"http://localhost:3000",NOW);}
  async function capabilityFor(appointmentId:string){const row=(await pool.query<{id:string;token_version:number}>("select id,token_version from app_private.appointment_access_token where appointment_id=$1 and revoked_at is null",[appointmentId])).rows[0]!;return{tokenRef:row.id,tokenVersion:row.token_version};}
  async function state(appointmentId:string){return (await pool.query(`select a.status,a.version,a.local_time_snapshot::text,o.released_at,e.event_type,e.actor_type,e.details->>'reason' reason from app_private.appointment a join app_private.schedule_occupancy o on o.appointment_id=a.id left join app_private.appointment_event e on e.appointment_id=a.id and e.appointment_version=a.version where a.id=$1`,[appointmentId])).rows[0];}

  async function behindBusinessBarrier(count:number,works:Array<()=>Promise<unknown>>){
    const holder=await pool.connect();
    try{
      await holder.query("begin");await holder.query("select id from app_private.business where id=$1 for update",[BUSINESS]);
      const running=works.map(work=>work());
      await waitForLockWaiters(count);
      await holder.query("commit");
      return await Promise.allSettled(running);
    }finally{await holder.query("rollback").catch(()=>undefined);holder.release();}
  }
  async function waitForLockWaiters(expected:number){
    const deadline=Date.now()+5000;
    while(Date.now()<deadline){
      const result=await pool.query(`select count(*)::int count from pg_stat_activity where datname=current_database() and wait_event_type='Lock' and query ilike '%app_private.business%' and query ilike '%for share%'`);
      if(result.rows[0].count>=expected)return;
      await new Promise<void>(resolve=>setImmediate(resolve));
    }
    throw new Error(`Expected ${expected} business lock waiters`);
  }
});

function command(localTime:string,customerName:string):PublicBookingCommand{return{serviceId:SERVICE,localDate:"2026-08-31",localTime,customerName,whatsappE164:"+5561994402561",reviewedService:{version:1,name:"Corte snapshot",durationMinutes:45,priceMinor:5000,currencyCode:"BRL"}};}
function tokenFrom(managementLink:string){const token=new URL(managementLink).hash.slice("#token=".length);if(!token)throw new Error("MISSING_MANAGEMENT_TOKEN");return token;}
