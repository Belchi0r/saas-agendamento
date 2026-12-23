---
name: postgres-engineering
description: >-
  Designs and reviews PostgreSQL persistence, SQL, Drizzle repositories,
  transactions, constraints and migrations in this project. Use when changing
  database schemas, queries, persistence adapters or data integrity guarantees.
---

# PostgreSQL Engineering

## Objective

Preserve PostgreSQL as the authoritative source of persistent state,
transactional consistency and concurrency guarantees.

## Before changing persistence

1. Read AGENTS.md.
2. Inspect the relevant repository, schema and migration.
3. Read the canonical data model and architecture documents.
4. Identify transaction boundaries, constraints and affected callers.
5. Verify the installed Drizzle and PostgreSQL tooling versions.

## Engineering rules

- Use parameterized SQL.
- Keep persistence implementation behind the established repository boundaries.
- Do not leak database-specific details into domain or application logic.
- Translate infrastructure failures into meaningful application-level outcomes
  at the appropriate boundary.
- Use transactions for operations that must succeed or fail atomically.
- Treat database constraints as important integrity guarantees.
- Consider concurrency, locking, retries and idempotency explicitly.
- Do not use drizzle push.
- Official migrations belong in supabase/migrations and must follow the
  project's Supabase CLI process.
- Treat Drizzle Kit output as a candidate, not an automatically approved migration.
- Never modify Supabase internal schemas through application migrations.

## Verification

- Inspect generated SQL and migration effects.
- Test constraints and transaction behavior where relevant.
- Prefer real PostgreSQL integration tests for critical guarantees.
- Run typecheck, lint and relevant test suites.

## References

- AGENTS.md
- docs/BARBER_DATA_MODEL_v1.md
- docs/BARBER_ARCHITECTURE_v1.md
- docs/BARBER_ARCHITECTURE_DECISIONS_v1.md
- supabase/migrations/

Project-specific database rules take precedence over generic advice.
