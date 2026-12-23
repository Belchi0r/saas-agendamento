---
name: scheduling-domain
description: >-
  Implements and reviews appointment scheduling, availability, slot generation,
  timezones, booking conflicts, rescheduling, cancellation and idempotency.
  Use whenever a change affects scheduling or appointment lifecycle behavior.
---

# Scheduling Domain

## Objective

Preserve correct scheduling behavior under real-world time, concurrency
and retry conditions.

## Before changing scheduling behavior

1. Read AGENTS.md.
2. Inspect the relevant domain and application use cases.
3. Consult the product, data model and architecture decisions.
4. Trace the flow from request to persistence.
5. Identify existing invariants and tests before implementation.

## Critical invariants

- Use explicit IANA timezone identifiers.
- Use Temporal on the server according to project conventions.
- Treat daylight-saving gaps and folds explicitly.
- A nonexistent local time must not generate a valid slot.
- For ambiguous local times, follow the documented first-occurrence rule.
- Persist confirmed instants in UTC with the required snapshots.
- Model appointment intervals as half-open ranges [).
- Let PostgreSQL enforce scheduling exclusion constraints.
- Consider concurrent bookings, not only sequential application logic.
- Respect the established global lock order.
- Make retries safe through canonical, versioned idempotency fingerprints.
- Persist the operation effect and its receipt in the same transaction.
- Appointment IDs are not authorization capabilities.
- Client cancellation tokens must follow the project's cryptographic storage rules.

## Implementation discipline

- Keep scheduling rules in the domain/application layers.
- Do not reproduce database concurrency guarantees only in frontend validation.
- Do not trust browser-provided time, timezone or business scope as authority.
- Preserve existing appointment lifecycle semantics.
- Add tests for boundaries, DST, conflicts, retries and concurrent operations
  whenever the change affects those guarantees.

## References

- AGENTS.md
- docs/BARBER_PRD_v1.md
- docs/BARBER_DATA_MODEL_v1.md
- docs/BARBER_ARCHITECTURE_v1.md
- docs/BARBER_ARCHITECTURE_DECISIONS_v1.md
- docs/PRODUCT_DECISION_GENERIC_SCHEDULING_v1.md

Do not weaken an established scheduling invariant for implementation convenience.
