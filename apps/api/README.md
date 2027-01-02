# agent-flow-api

The FastAPI service for agent-flow-builder. It will handle HTTP, server-sent events and persistence, and call into [`packages/engine`](../../packages/engine) to run workflow graphs. For now it serves `GET /health`, and creates, lists, reads, replaces and deletes workflows under `/workflows`.

The dependency points one way only: this package imports the engine, never the reverse. See [ADR-0001](../../docs/adr/0001-monorepo-layout.md).

## Layout

| File | What it does |
| --- | --- |
| `src/agent_flow_api/main.py` | `create_app(settings)` builds the app. `invalid_request_response` writes the 422 for a request Pydantic rejects. The module-level `app` is what `fastapi dev` serves. |
| `src/agent_flow_api/health.py` | `GET /health`, which returns `{"status": "ok"}` while the process is up. |
| `src/agent_flow_api/settings.py` | Configuration from environment variables, using pydantic-settings. |
| `src/agent_flow_api/database.py` | Creates the database engine when the app starts and disposes of it on shutdown. `get_session` is the dependency that gives a route a session. |
| `src/agent_flow_api/workflows.py` | The workflow API contract: Pydantic models for a workflow, its graph, the `WorkflowCreate` request body, `WorkflowSummary` (one entry of the list), `GraphProblem` and the `InvalidGraph` 422 body, and `validate_workflow_graph`, which checks a graph with the engine. |
| `src/agent_flow_api/workflow_service.py` | Creates, lists, reads, replaces and deletes workflows: validates the graph before every save, and converts between the contract models and the table rows. |
| `src/agent_flow_api/workflow_routes.py` | `POST /workflows` (201), `GET /workflows` (summaries, most recently updated first), and `GET`, `PUT` (full replace) and `DELETE` (204) on `/workflows/{id}`. A missing id is a 404; a graph that isn't a valid DAG is a 422 with its problems. Thin: maps the service to HTTP. |
| `src/agent_flow_api/tables.py` | SQLAlchemy models for the database tables (storage only). `Base.metadata` is what Alembic autogenerate compares against. |
| `alembic.ini`, `migrations/` | Alembic config and schema migrations. See [Database](#database). |
| `tests/conftest.py` | The `database_url` fixture: a throwaway Postgres from testcontainers, with every migration applied. |

## Configuration

Settings are read from environment variables prefixed with `AGENT_FLOW_API_`, and from a `.env` file in the folder you start the server in. [`.env.example`](.env.example) lists every variable with its default. To change one locally, copy it to `.env`, which git ignores.

## Database

The API stores data in Postgres, through async SQLAlchemy and the psycopg 3 driver. Alembic owns the schema. Why: [ADR-0002](../../docs/adr/0002-persistence.md). You need [Docker](https://docs.docker.com/get-docker/) running, both for the local database and for the tests.

To run the API against a local database, start Postgres in the background and apply every migration, from the repo root. `--wait` returns only once Postgres accepts connections, so the migration doesn't race its first start:

```sh
docker compose up -d --wait
(cd apps/api && uv run alembic upgrade head)
```

The default `AGENT_FLOW_API_DATABASE_URL` already points at that database. `docker compose down` stops it, and its data stays in a Docker volume until you add `-v`.

To change the schema, add a migration with `uv run alembic revision -m "what it changes"` from `apps/api`, edit the new file in `migrations/versions/`, and apply it with `uv run alembic upgrade head`. The app never creates tables itself.

The tests don't use the compose database. `uv run pytest` starts its own Postgres with testcontainers, runs the migrations against it and removes it afterwards, so Docker must be running. If it isn't, the database tests fail with `Could not start the test Postgres container. Is Docker running?`, followed by docker's own error.

## Commands

Run these from `apps/api`. You need [uv](https://docs.astral.sh/uv/). This package and the engine are members of one uv workspace, so they share the lockfile (`uv.lock`) and the virtual environment (`.venv`) at the repo root.

| Command | What it does |
| --- | --- |
| `uv run fastapi dev` | Serve the API with auto-reload at http://127.0.0.1:8000 (try `/health` or `/docs`) |
| `uv run ruff check` | Lint |
| `uv run ruff format` | Format (add `--check` to only verify) |
| `uv run mypy` | Type check with `--strict` |
| `uv run pytest` | Run the tests (needs Docker running) |
| `uv run alembic upgrade head` | Apply every migration to the database in `AGENT_FLOW_API_DATABASE_URL` |

`fastapi dev` finds the app through `[tool.fastapi] entrypoint` in `pyproject.toml`. It reads that file from the current folder, so run the command from `apps/api`. Tool settings live in `pyproject.toml`, except the ruff rules shared with the engine, which live in the root `pyproject.toml`.
