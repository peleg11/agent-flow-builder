# ADR-0004: Generated API types with openapi-fetch

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

The API's Pydantic models are the contract, and the frontend's types must come from them, never be written by hand (CLAUDE.md). The frontend also trusts our own API's responses without parsing them, which is only safe if its types can't drift from the models (#26).

Every frontend call to the API will be written against whatever client we pick, so the choice shapes a lot of future code.

## Decision

- `just generate-api-types` exports the OpenAPI schema by importing the FastAPI app (no server, no database) and turns it into TypeScript types with openapi-typescript. Both files are committed in `apps/web/src/api/generated/` and never edited by hand.
- `just check-api-types`, part of `just web` and so of CI, regenerates into a temp folder and fails if the result differs from what is committed.
- The frontend calls the API only through `api` in `apps/web/src/api/client.ts`, an openapi-fetch client typed by the generated `paths`. Calls name the path as written in the schema, for example `api.GET("/workflows/{workflow_id}", { params: { path: { workflow_id } } })`.

## Alternatives considered

**A generator that writes a function per endpoint (orval, @hey-api/openapi-ts).** Call sites read nicer (`getWorkflow(id)`), and some generate TanStack Query hooks. But they add generated runtime code to review and ship, more dependencies (often axios) and generator settings to learn. For a handful of endpoints that cost buys little. Rejected for now. Revisit if we want generated query hooks.

**Hand-written `fetch` wrappers typed with the generated types.** No runtime dependency, but every endpoint needs a wrapper whose path, method and types someone has to keep in step by hand: the drift this decision exists to prevent. Rejected.

**Fetch the schema from a running server.** Needs the API process, and its database lifespan, in CI. Importing the app gives the same schema without either. Rejected.

## Consequences

- A contract change that breaks a caller fails `tsc` at the call site, once the types are regenerated. Forgetting to regenerate fails `just web` and CI.
- The only runtime cost is openapi-fetch, a small wrapper over `fetch` with no dependencies. The generated types are erased at build time.
- The `web` CI job and `just web` now need uv and the API's dependencies as well as pnpm.
- openapi-typescript 7.x declares a peer dependency on TypeScript 5; we use 6. It works, but pnpm warns until openapi-typescript widens the range.
- Call sites use path strings rather than named functions. If that becomes unwieldy, small hooks per feature can wrap them, which CLAUDE.md asks for anyway.
