-- C6B: hard deletion is allowed only through the server-side Service repository.
-- The repository scopes the DELETE by business_id and the appointment FK remains RESTRICT,
-- so a Service with any Appointment history cannot be removed.
grant delete on app_private.service to barber_runtime;
