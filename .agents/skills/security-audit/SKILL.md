---
name: security-audit
description: >-
  Audits authentication, authorization, tenant isolation, request validation,
  secrets, tokens and sensitive data flows in the SaaS. Use before security-
  sensitive changes and when investigating potential vulnerabilities.
---

# Security Audit

## Objective

Identify concrete security weaknesses and preserve the project's trust boundaries.

## Audit procedure

1. Read AGENTS.md and relevant architecture decisions.
2. Identify the attacker-controlled inputs and trust boundaries.
3. Trace authentication separately from authorization.
4. Follow sensitive data from request to application and persistence.
5. Inspect error handling, logs, responses and side effects.
6. Verify findings against code and tests.

## Critical boundaries

- Never treat client-supplied business_id as authorization.
- Resolve business scope on the server.
- Authentication alone does not establish authorization.
- Revalidate the user server-side for protected operations.
- Follow the documented Business.admin_auth_user_id ownership check.
- Do not use getSession() as the authorization authority.
- Keep privileged Supabase clients request-scoped.
- Browser Supabase access is limited to the project's approved Auth usage.
- Protect sensitive mutations with the required method, Origin and Host validation.
- Authenticated responses must follow private, no-store requirements.
- Never log secrets, raw tokens or personal data.
- Store cancellation-token verifiers using the project's HMAC and pepper rules.
- Validate and constrain untrusted input at system boundaries.

## Reporting findings

For every finding include:

- Severity and confidence.
- Exact file and location.
- Attacker-controlled input or violated boundary.
- Exploitation conditions.
- Concrete impact.
- Smallest effective remediation.
- Relevant regression test.

Distinguish confirmed vulnerabilities from hypotheses.
Do not claim a system is secure merely because typecheck and lint pass.

## References

- AGENTS.md
- docs/BARBER_ARCHITECTURE_v1.md
- docs/BARBER_ARCHITECTURE_DECISIONS_v1.md
- docs/BARBER_DATA_MODEL_v1.md
- tests/

Project security requirements take precedence over generic recommendations.
