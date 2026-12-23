---
name: nextjs-engineering
description: >-
  Implements and reviews application features using the project's Next.js,
  React and TypeScript stack. Use for routing, Server Components, client
  boundaries, server actions, API routes, rendering and frontend integration.
---

# Next.js Engineering

## Objective

Implement reliable Next.js features while respecting the project's architecture,
security boundaries and existing UI direction.

## Before changing code

1. Read the root AGENTS.md.
2. Inspect the relevant application modules and existing patterns.
3. Check the installed Next.js version.
4. Consult the relevant local documentation under
   node_modules/next/dist/docs/ when version-specific behavior matters.
5. Identify server/client boundaries before implementation.

## Engineering rules

- Prefer Server Components unless client-side interactivity is necessary.
- Keep client components focused and avoid unnecessarily expanding client boundaries.
- Never expose secrets or privileged server dependencies to the browser.
- Keep business rules in the appropriate application/domain modules.
- Keep route handlers and UI components focused on delivery responsibilities.
- Validate untrusted input at application boundaries.
- Follow existing loading, error and empty-state conventions.
- Avoid unnecessary effects, duplicated state and excessive component fragmentation.
- Preserve accessibility, responsive behavior and the approved visual direction.

## Verification

- Run relevant tests.
- Run npm run typecheck and npm run lint.
- Run build when the scope or risk requires it.
- Report the actual checks executed.

## References

- AGENTS.md
- docs/BARBER_ARCHITECTURE_v1.md
- docs/BARBER_UX_SPEC_v1.md
- Local Next.js documentation in node_modules/next/dist/docs/

Project-specific instructions take precedence over generic framework advice.
