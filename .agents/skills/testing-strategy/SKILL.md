---
name: testing-strategy
description: >-
  Plans and implements appropriate unit, integration and end-to-end tests
  for this SaaS. Use when changing behavior, fixing bugs, validating security,
  persistence, scheduling or architectural boundaries.
---

# Testing Strategy

## Objective

Provide evidence that behavior and critical system guarantees work,
not merely that implementation code executes.

## Before writing tests

1. Read AGENTS.md.
2. Inspect the relevant existing tests and test configuration.
3. Identify the behavior and invariant being verified.
4. Choose the lowest test level that can prove the requirement.
5. Use higher-level tests when integration or infrastructure guarantees matter.

## Test levels

### Unit tests
Use for isolated domain rules, calculations, validation and deterministic behavior.

### Integration tests
Use for repository behavior, PostgreSQL constraints, transactions,
authorization boundaries and persistence interactions.

### End-to-end tests
Use for important user journeys and behavior across the running application.

## Quality rules

- Test observable behavior rather than implementation details.
- Include boundary cases and meaningful failure paths.
- Avoid mocks that hide the guarantee being tested.
- Do not treat mocked concurrency tests as proof of database concurrency.
- Test idempotency, retries and duplicate operations when relevant.
- Test timezone and DST boundaries when scheduling behavior changes.
- Keep tests deterministic and independent.
- Avoid weakening assertions to make failing tests pass.
- Add regression tests for confirmed bugs.

## Validation commands

Use the scripts defined in package.json:

- npm run typecheck
- npm run lint
- npm test
- npm run test:integration
- npm run test:e2e

Choose commands according to change scope and available infrastructure.
Do not claim integration or E2E validation if those suites were not executed.

## Reporting

Summarize:
- Behavior covered.
- Test level and relevant test files.
- Commands actually executed.
- Results and limitations.
- Important untested risks.

## References

- AGENTS.md
- package.json
- vitest.config.ts
- tests/
- docs/BARBER_ARCHITECTURE_v1.md

Project-specific test conventions take precedence over generic advice.
