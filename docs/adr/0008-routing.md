# ADR-0008: Routing with React Router

- **Status:** Accepted
- **Date:** 2026-12-29

## Context

The app now has more than one page (#37): the workflow list, and an editor for each workflow. Pages need addresses that can be bookmarked and reloaded, and a back button that works. Every later page will be added through whatever we pick.

## Decision

React Router, in its declarative mode: `<Routes>` in `apps/web/src/App.tsx`, with links and `useParams` in the pages. We don't use its data loaders or its framework mode. Loading data is TanStack Query's job ([ADR-0007](0007-server-state.md)).

## Alternatives considered

**TanStack Router.** Type-checks paths and parameters, which React Router's declarative mode doesn't. It needs more setup than two routes justify. Rejected for now. Revisit if wrong links or parameters become a real source of bugs.

**wouter.** Much smaller, and enough for two routes. It is less widely used, so there is less help to find and more risk of outgrowing it. Rejected.

**No router.** Reading `location` and handling the back button ourselves means writing and testing what a router already does. Rejected.

## Consequences

- Paths in links are plain strings. A typo leads to "Page not found", not to a type error.
- `useParams` returns the id unchecked. The page that loads the workflow has to handle an id that doesn't exist (#38).
- The production server must answer every address with `index.html`, or reloading a workflow's page is a 404. The Vite dev server already does. This matters when we deploy (M6).
