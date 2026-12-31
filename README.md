# agent-flow-builder

A collaborative visual workflow builder for AI pipelines. You wire nodes (LLM call, MCP tool, branch, transform) together on a canvas, a Python engine runs the resulting graph, and the browser shows each node's status live as it runs.

## Why

Multi-step AI pipelines are usually glue code: prompts, tool calls and branching logic spread across scripts that are hard to see, share or change. This project makes the pipeline itself the thing you edit. The graph on screen is the program, and you watch it execute step by step.

It is also a learning project, built in small, reviewed pull requests with every decision written down.

## Status

Milestone 2 (single-user editor) is in progress. You can create, open and delete workflows, and build a graph on the canvas. The graph isn't saved yet (#38), and running it comes in milestone 3. The plan is in [docs/plans/m2-single-user-editor.md](docs/plans/m2-single-user-editor.md), and work is tracked in the [M2: Single-user editor milestone](https://github.com/peleg11/agent-flow-builder/milestone/2).

## Layout

| Path | What it is |
| --- | --- |
| `apps/api` | FastAPI service: HTTP, server-sent events, persistence |
| `apps/web` | React + TypeScript + Vite frontend |
| `packages/engine` | Pure Python engine that runs the graph |
| `docs/adr` | Architecture decision records |
| `docs/plans` | Per-milestone plans |

Why the repo is laid out this way is recorded in [ADR-0001](docs/adr/0001-monorepo-layout.md).

## Running it

`just dev` starts the whole app. Details are in [apps/api/README.md](apps/api/README.md) and [apps/web/README.md](apps/web/README.md). You need:

- Python 3.12 or newer, with [uv](https://docs.astral.sh/uv/)
- Node.js 22.22+, 24.15+ or 26+, with [pnpm](https://pnpm.io/)
- [just](https://just.systems/)
- [Docker](https://docs.docker.com/get-docker/), running: the API's tests start Postgres in a container, and the end-to-end tests use the one in `docker-compose.yml`, so `just check`, `just api` and `just e2e` fail without it

Run `pnpm install` once in `apps/web`. Then, from the repo root:

| Command | What it does |
| --- | --- |
| `just check` | Lint, type check and test all three packages, then run the end-to-end tests |
| `just engine` | The same, for `packages/engine` only |
| `just api` | The same, for `apps/api` only |
| `just web` | The same, for `apps/web` only |
| `just dev` | Starts Postgres, the API and the web app for local development, at http://localhost:5173 |
| `just e2e` | The end-to-end tests, against the whole stack: see [apps/web/README.md](apps/web/README.md#end-to-end-tests) |

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs these same recipes on every pull request and every push to `main`, one job per package plus one for the end-to-end tests.

## Review process

`main` is protected: every change goes through a pull request, and a pull request merges only when CI passes. Each one goes through:

1. **CI** runs the same recipes as `just check`. It must be green.
2. **CodeRabbit** posts an automated review on the pull request.
3. **`/code-review`**: run it in Claude Code locally before asking for a merge.
4. **Merge** with a squash merge. The branch is deleted afterwards.

Dependabot opens weekly pull requests for Python, npm and GitHub Actions updates ([`.github/dependabot.yml`](.github/dependabot.yml)). They go through the same steps.

## License

[MIT](LICENSE)
