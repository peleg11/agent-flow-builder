# CLAUDE.md

Guidelines for any Claude Code session working in this repo. Read this first, then read the GitHub issue you were given.

## Project

A collaborative visual workflow builder for AI pipelines. Users wire nodes (LLM call, MCP tool, branch, transform) on a canvas. A Python engine runs the resulting DAG and streams live status back to the browser.

## Layout

- `apps/api`: FastAPI service (HTTP, SSE, persistence)
- `apps/web`: React + TypeScript + Vite frontend
- `packages/engine`: pure Python DAG engine. No HTTP or DB imports, ever.
- `docs/adr`: architecture decision records
- `docs/plans`: per-milestone plans

<!-- EDIT: update this list as the layout changes -->

## Commands

- `just check`: lint, type check and tests for everything (the same thing CI runs)
- Per package commands live in each package's README

<!-- EDIT: fill in once the justfile exists -->

## Workflow

- Work from a GitHub issue. If the task isn't covered by one, stop and say so.
- Before changing a folder, read its README, and `docs/adr/README.md` before adding a dependency. Why: READMEs hold rules this file doesn't repeat, such as when a dependency needs an ADR.
- Never commit to `main`. One branch and one PR per issue.
- Never commit, push or open a PR without my explicit approval. Show me the diff, then wait for a yes. One approval covers only the action I approved. Why: I review every change before it becomes part of the project's history.
- One concept per PR, about 300 changed lines or fewer, not counting generated files and lockfiles. If it's growing, split it and open follow-up issues. Why: nobody reviews generated files and lockfiles line by line, so counting them would split PRs for no reason.
- Stay in scope. Anything extra you notice becomes a new issue, not part of this PR.
- Commit messages follow Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`).
- Fill in every field of the PR template. For "What I learned", ask me questions about the PR once the work is done, then write the questions with their correct answers there. Why: the goal is that I understand every line, and answering questions tests that. "Closes #N" goes in the description.
- Add a dependency only with a one-line justification in the PR. Significant ones need an ADR.

## Explain the work

I need to be able to explain every line in this repo. For each PR:

- End with a short walkthrough: what each changed file does, why this approach, and what the alternatives were.
- Show the data flow the PR changes as a Mermaid diagram in the PR's "Data flow" section, or write "No data flow change". Why: a diagram helps me understand the change at a glance, before I read the code.
- Name trade-offs and uncertainties plainly instead of guessing or hiding them.
- Prefer the simple, boring approach and say why when you pick it.

## Architecture rules

- Pydantic models are the API contract. The frontend's types are generated from the OpenAPI schema and never hand-edited.
- Dependencies point inward: `apps/api` imports `packages/engine`, never the reverse.
- The engine takes its dependencies (clock, node executors, event sink) as parameters so it can be tested in isolation.
- Business logic does not live in route handlers or React components.

## Python

- Full type hints. `mypy --strict` must pass.
- `ruff` for lint and format. No ignoring a rule without a comment explaining why.
- Async all the way down in the API. No blocking calls on the event loop.
- No bare `except`, no mutable default arguments, no global mutable state.
- Small functions with one job. Names say what a thing is or does.

## TypeScript

- `strict` mode. No `any`. No `!` non-null assertions without a comment explaining why.
- Small components. Logic goes in hooks, state goes in Jotai atoms next to the feature that uses them.
- Parse and validate user input and data from outside services. Responses from our own API are trusted through the generated types. Why: FastAPI already validates every response against its Pydantic model, and CI fails if the generated types are stale.

## Testing

- Test behavior, not implementation details.
- Every bug fix starts with a failing test that reproduces it.
- Unit tests for the engine and pure logic. Integration tests for the API against a real Postgres (testcontainers). Playwright for key user journeys.
- Don't mock our own domain code. Mock only at the edges (network, clock, LLM providers).
- A PR that changes behavior without a test needs a stated reason.
- A PR that adds or changes UI includes a Playwright test for it. Why: if there's a UI, it can be tested, and the test is cheapest to write alongside the feature.

## Clean code

- Comments explain why, not what. Delete dead code instead of commenting it out.
- No `TODO` without an issue number.
- No secrets in the repo. Config comes from environment variables, with a documented `.env.example`.
- Prefer deleting code over adding it.

## Definition of done

- `just check` passes locally.
- Tests added or updated.
- Docs or ADR updated if a decision changed.
- PR template complete, including the walkthrough and the "What I learned" Q&A.

<!-- EDIT: add your own rules below. Your personal style, naming conventions, folder habits, review pet peeves. -->

## Keeping these rules current

- When I correct you or state a coding preference, propose adding it as a rule in its own `docs:` PR. Never slip rule changes into feature work. Why: a correction made in one session is lost in the next unless it is written down, and a separate PR keeps rule changes easy to review and revert.
- Write each rule with its reason, so it can be judged and revisited later.
- Keep this file under about 200 lines. If it grows past that, tighten wording or move detail into a package README or an ADR. Why: every session reads this whole file, and rules get missed when it is long.
- Never weaken or remove a rule without asking me first. If a rule gets in the way, say so instead of working around it. Why: each rule records a decision I made, and dropping one quietly changes the project without me.
