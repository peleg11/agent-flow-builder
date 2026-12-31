# ADR-0007: Server state in TanStack Query

- **Status:** Accepted
- **Date:** 2026-12-29

## Context

The workflow list (#37) is the first screen that shows data the API owns. That data needs loading and error states, and a refresh after every change. The editor's state is different: the browser owns it until the user saves, and it lives in Jotai atoms.

## Decision

- Data from the API lives in TanStack Query's cache. Editor state stays in Jotai. Neither copies the other, except when a workflow is loaded into the editor or saved from it (#38).
- Each feature wraps its API calls in hooks next to it, such as `apps/web/src/workflows/useWorkflows.ts`. Components never call `api` themselves.
- After a change, the hook invalidates the query, and the list is fetched again.

## Alternatives considered

**Jotai for everything.** No new dependency, but loading, errors, retries and refetching would be ours to write for every endpoint. Rejected.

**`fetch` in `useEffect`.** The same work again, plus the races that come with it. Rejected.

**openapi-react-query.** Builds typed hooks from our openapi-fetch client, but is one more dependency to save a few lines per hook. Rejected for now. Revisit if the hooks become repetitive.

**Optimistic updates.** The list would change before the API answers, but needs code to roll back a failure. Rejected until the wait is noticeable.

## Consequences

- A failed query is retried three times, so an error takes about 7 seconds to show.
- Every change to the list costs one extra request.
- openapi-fetch returns a failed response instead of throwing, so each hook has to check it.
