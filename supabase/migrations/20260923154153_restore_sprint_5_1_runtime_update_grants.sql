-- Repair the least-privilege UPDATE grants intended by Sprint 5.1.
-- The original migration is already recorded remotely, so this is forward-only.
grant update (
  scheduled_start_at,
  scheduled_end_at,
  occupied_start_at,
  occupied_end_at,
  timezone_snapshot,
  local_date_snapshot,
  local_time_snapshot,
  utc_offset_minutes_snapshot
) on app_private.appointment to barber_runtime;

grant update (occupied_period) on app_private.schedule_occupancy to barber_runtime;

grant update (
  cancellation_enabled,
  cancellation_notice_minutes,
  version,
  updated_at
) on app_private.business_scheduling_policy to barber_runtime;
